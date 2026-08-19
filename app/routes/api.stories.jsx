// Resource route for every Story Slider mutation.
//
// This deliberately has NO default export. A UI route responds to a plain
// fetch() POST with the rendered HTML document, so the client could never read
// the JSON it needs. A resource route returns exactly what the action returns.

import { authenticate } from "../shopify.server";
import { getPlanFromBilling } from "../plan.server";
import { readStories, resolveProductVideo, writeStories } from "../stories.server";
import { storyLimitFor } from "../plan";

export const action = async ({ request }) => {
  const { admin, billing } = await authenticate.admin(request);
  const formData = await request.formData();
  const intent = formData.get("intent");

  const { owners, stories } = await readStories(admin);

  if (!owners.installationId && !owners.shopId) {
    return Response.json({ error: "Could not read the app installation." }, { status: 500 });
  }

  let next = stories;

  switch (intent) {
    case "add": {
      const plan = await getPlanFromBilling(billing);
      const limit = storyLimitFor(plan);
      const selected = JSON.parse(formData.get("products") || "[]");
      const existing = new Set(stories.map((story) => story.productId));
      const additions = selected
        .filter((product) => product.id && !existing.has(product.id))
        .map((product) => ({
          id: crypto.randomUUID(),
          productId: product.id,
          handle: product.handle || null,
          videoId: null,
          video: null,
          poster: null,
        }));

      if (!additions.length) {
        return Response.json({ ok: true });
      }

      const room = limit - stories.length;
      if (room <= 0) {
        return Response.json(
          { error: `Your plan allows ${limit} stories. Remove one first.` },
          { status: 422 },
        );
      }

      next = [...stories, ...additions.slice(0, room)];

      if (additions.length > room) {
        await writeStories(admin, owners, next);
        return Response.json({
          error: `Only ${room} more ${room === 1 ? "story fits" : "stories fit"} on your plan. The rest were skipped.`,
        });
      }
      break;
    }

    case "set-video": {
      const storyId = formData.get("storyId");
      const videoId = formData.get("videoId");

      try {
        const { url, poster } = await resolveProductVideo(admin, videoId);

        next = stories.map((story) =>
          story.id === storyId ? { ...story, videoId, video: url, poster } : story,
        );
      } catch (error) {
        return Response.json({ error: error.message }, { status: 422 });
      }
      break;
    }

    case "clear-video": {
      const storyId = formData.get("storyId");
      next = stories.map((story) =>
        story.id === storyId ? { ...story, videoId: null, video: null, poster: null } : story,
      );
      break;
    }

    case "remove": {
      // Nothing to clean up in Shopify — the video belongs to the product, not
      // to this app, so removing a story must never touch the file.
      const storyId = formData.get("storyId");
      next = stories.filter((story) => story.id !== storyId);
      break;
    }

    case "move": {
      const storyId = formData.get("storyId");
      const direction = formData.get("direction") === "up" ? -1 : 1;
      const index = stories.findIndex((story) => story.id === storyId);
      const target = index + direction;

      if (index === -1 || target < 0 || target >= stories.length) {
        return Response.json({ ok: true });
      }

      next = [...stories];
      [next[index], next[target]] = [next[target], next[index]];
      break;
    }

    default:
      return Response.json({ error: "Unknown action." }, { status: 400 });
  }

  const writeError = await writeStories(admin, owners, next);
  if (writeError) {
    return Response.json({ error: writeError }, { status: 500 });
  }

  return Response.json({ ok: true });
};
