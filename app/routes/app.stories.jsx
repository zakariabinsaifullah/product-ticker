import { boundary } from "@shopify/shopify-app-react-router/server";
import { useCallback, useState } from "react";
import { useLoaderData, useRevalidator, useRouteLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import { loadLibraryVideos, loadStoryProducts, readStories } from "../stories.server";
import { FREE_STORY_LIMIT, PRO, PRO_STORY_LIMIT } from "../plan";

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const { stories } = await readStories(admin);
  const [products, library] = await Promise.all([
    loadStoryProducts(admin, stories),
    loadLibraryVideos(admin),
  ]);

  return { stories, products, library, shop: session.shop };
};

export default function Stories() {
  const { stories, products, library, shop } = useLoaderData();
  const { plan } = useRouteLoaderData("routes/app") ?? {};
  const revalidator = useRevalidator();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const isPro = plan === PRO;
  const limit = isPro ? PRO_STORY_LIMIT : FREE_STORY_LIMIT;
  const atLimit = stories.length >= limit;
  const readyCount = stories.filter((story) => story.video).length;

  const post = useCallback(async (fields) => {
    const body = new FormData();
    Object.entries(fields).forEach(([key, value]) => body.append(key, value));

    const response = await fetch("/api/stories", { method: "POST", body });
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      setMessage({
        tone: "critical",
        text: `The server replied with ${response.status} instead of data. Reload and try again.`,
      });
      return {};
    }

    const data = await response.json();

    if (data.error) {
      setMessage({ tone: "critical", text: data.error });
    }

    return data;
  }, []);

  const mutate = useCallback(
    async (fields) => {
      setBusy(true);
      setMessage(null);
      await post(fields);
      revalidator.revalidate();
      setBusy(false);
    },
    [post, revalidator],
  );

  // App Bridge has no file picker, so shopify.picker renders the same native
  // modal shell with our own rows: every video in the shop's Files, newest
  // first, with the product's own videos pulled to the top.
  const pickVideo = useCallback(
    async (story, productVideoIds) => {
      setMessage(null);

      const ordered = [
        ...library.filter((video) => productVideoIds.has(video.id)),
        ...library.filter((video) => !productVideoIds.has(video.id)),
      ];

      if (!ordered.length) {
        setMessage({
          tone: "critical",
          text: "No videos found in Shopify yet. Add one to a product or to Content → Files first.",
        });
        return;
      }

      // Options cross the App Bridge boundary as structured data, so omit keys
      // entirely rather than sending undefined.
      const items = ordered.map((video) => {
        const item = {
          id: video.id,
          heading: video.label,
          // DataPoint is a plain string, not an object — an object here makes
          // the admin fail to render the picker.
          data: [productVideoIds.has(video.id) ? "On this product" : "Files"],
          disabled: !video.ready,
          selected: story.videoId === video.id,
        };

        if (video.thumbnail) {
          item.thumbnail = { url: video.thumbnail };
        }

        if (!video.ready) {
          item.badges = [{ content: "Processing", tone: "warning" }];
        }

        return item;
      });

      const picker = await shopify.picker({
        heading: "Select a video",
        multiple: false,
        headers: [{ content: "Video" }, { content: "Where" }],
        items,
      });

      const selected = await picker.selected;
      if (!selected?.length) return;

      await mutate({ intent: "set-video", storyId: story.id, videoId: selected[0] });
    },
    [library, mutate],
  );

  const addProducts = useCallback(async () => {
    setMessage(null);

    const selection = await shopify.resourcePicker({
      type: "product",
      multiple: Math.max(1, limit - stories.length),
      action: "select",
      selectionIds: stories.map((story) => ({ id: story.productId })),
    });

    if (!selection?.length) return;

    await mutate({
      intent: "add",
      products: JSON.stringify(
        selection.map((product) => ({ id: product.id, handle: product.handle })),
      ),
    });
  }, [limit, mutate, stories]);

  return (
    <s-page heading="Story Slider" inlineSize="large">
      <style>{`
        .pdt-story-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px;
          border: 1px solid #e1e3e5;
          border-radius: 10px;
          margin-bottom: 10px;
          flex-wrap: wrap;
        }
        .pdt-story-thumb {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          object-fit: cover;
          background: #f1f1f1;
          flex-shrink: 0;
          border: 2px solid #e1e3e5;
        }
        .pdt-story-thumb--ready { border-color: #008060; }
        .pdt-story-main { flex: 1; min-width: 200px; display: flex; flex-direction: column; gap: 3px; }
        .pdt-story-title { font-size: 14px; font-weight: 600; color: #1a1a1a; }
        .pdt-story-status { font-size: 12px; color: #6d7175; }
        .pdt-story-status--ready { color: #008060; }
        .pdt-story-hint {
          font-size: 12px;
          line-height: 1.45;
          color: #6d7175;
          background: #f6f6f7;
          border: 1px solid #e1e3e5;
          border-radius: 6px;
          padding: 6px 8px;
          margin-top: 4px;
        }
        .pdt-story-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .pdt-story-empty {
          border: 1px dashed #c9cccf;
          border-radius: 10px;
          padding: 28px 20px;
          text-align: center;
          color: #6d7175;
          font-size: 13px;
        }
      `}</style>

      {message && (
        <s-banner tone={message.tone} heading="Story Slider">
          <s-paragraph>{message.text}</s-paragraph>
        </s-banner>
      )}

      <s-section heading={`Stories (${stories.length} of ${limit})`}>
        <s-paragraph>
          Add a product, then pick one of the videos attached to that product in
          Shopify. Stories without a video stay hidden from shoppers.
        </s-paragraph>
        <s-paragraph>
          To add a video to a product, open it in Shopify and upload the video under
          Media — it becomes selectable here once Shopify finishes processing it.
        </s-paragraph>

        {atLimit && !isPro && (
          <s-banner tone="info" heading={`Free plan fits ${FREE_STORY_LIMIT} stories`}>
            <s-paragraph>Upgrade to Pro for up to {PRO_STORY_LIMIT} stories.</s-paragraph>
            <s-button href="/app/pricing">See Pro pricing</s-button>
          </s-banner>
        )}

        {stories.length === 0 ? (
          <div className="pdt-story-empty">
            No stories yet. Add a product to get started.
          </div>
        ) : (
          stories.map((story, index) => {
            const product = products[story.productId];
            const productVideoIds = new Set((product?.videos ?? []).map((video) => video.id));
            const productUrl = product?.adminId
              ? `https://${shop}/admin/products/${product.adminId}`
              : null;

            return (
              <div className="pdt-story-row" key={story.id}>
                <img
                  className={`pdt-story-thumb${story.video ? " pdt-story-thumb--ready" : ""}`}
                  src={product?.image || story.poster || ""}
                  alt=""
                />
                <div className="pdt-story-main">
                  <span className="pdt-story-title">
                    {product?.title || "Product no longer available"}
                  </span>
                  <span
                    className={`pdt-story-status${story.video ? " pdt-story-status--ready" : ""}`}
                  >
                    {story.video
                      ? "Ready — live on your storefront"
                      : "No video picked — hidden on your storefront"}
                  </span>
                  {!story.video && productUrl && (
                    <span className="pdt-story-hint">
                      Need a new clip?{" "}
                      <a href={productUrl} target="_blank" rel="noreferrer">
                        Upload it to this product in Shopify →
                      </a>{" "}
                      then use <strong>Refresh videos</strong> here.
                    </span>
                  )}
                </div>
                <div className="pdt-story-actions">
                  <s-button
                    variant={story.video ? "auto" : "primary"}
                    disabled={busy}
                    onClick={() => pickVideo(story, productVideoIds)}
                  >
                    {story.video ? "Change video" : "Add video"}
                  </s-button>
                  {story.video && (
                    <s-button
                      disabled={busy}
                      onClick={() => mutate({ intent: "clear-video", storyId: story.id })}
                    >
                      Clear
                    </s-button>
                  )}
                  <s-button
                    disabled={busy || index === 0}
                    onClick={() => mutate({ intent: "move", storyId: story.id, direction: "up" })}
                    accessibilityLabel="Move up"
                  >
                    ↑
                  </s-button>
                  <s-button
                    disabled={busy || index === stories.length - 1}
                    onClick={() => mutate({ intent: "move", storyId: story.id, direction: "down" })}
                    accessibilityLabel="Move down"
                  >
                    ↓
                  </s-button>
                  <s-button
                    tone="critical"
                    disabled={busy}
                    onClick={() => mutate({ intent: "remove", storyId: story.id })}
                  >
                    Remove
                  </s-button>
                </div>
              </div>
            );
          })
        )}

        <s-button variant="primary" disabled={busy || atLimit} onClick={addProducts}>
          Add product
        </s-button>
        <s-button disabled={busy} onClick={() => revalidator.revalidate()}>
          Refresh videos
        </s-button>
      </s-section>

      <s-section slot="aside" heading="Show it on your store">
        <s-paragraph>
          {readyCount > 0
            ? `${readyCount} of your ${stories.length} stories will show on the storefront.`
            : "No stories will show yet — pick a video for at least one."}
        </s-paragraph>
        <s-ordered-list>
          <s-list-item>Go to <strong>Online Store → Themes → Customize</strong></s-list-item>
          <s-list-item>Click <strong>Add block</strong> and pick <strong>Story Slider</strong></s-list-item>
          <s-list-item>Save</s-list-item>
        </s-ordered-list>
      </s-section>

      <s-section slot="aside" heading="Video tips">
        <s-paragraph>
          Vertical 9:16 clips under 15 seconds work best. Add them to the product in
          Shopify under Media, then pick them here.
        </s-paragraph>
        <s-paragraph>
          Just added a video in Shopify? Use <strong>Refresh videos</strong> once it
          finishes processing.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
