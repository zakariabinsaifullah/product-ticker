import { boundary } from "@shopify/shopify-app-react-router/server";
import { useLoaderData, useRouteLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import {
  FREE_PRODUCT_LIMIT,
  PRO,
  PRO_MONTHLY_PRICE_USD,
  PRO_PRODUCT_LIMIT,
  PRO_STORY_LIMIT,
} from "../plan";

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  try {
    const response = await admin.graphql(`
      #graphql
      query ProductTickerPreviewProducts {
        products(first: 8, sortKey: UPDATED_AT, reverse: true) {
          nodes {
            title
            handle
            onlineStoreUrl
            featuredMedia {
              preview {
                image {
                  url
                  altText
                }
              }
            }
            priceRangeV2 {
              minVariantPrice {
                amount
                currencyCode
              }
            }
            compareAtPriceRange {
              minVariantCompareAtPrice {
                amount
                currencyCode
              }
            }
          }
        }
      }
    `);
    const { data, errors } = await response.json();

    return {
      products: data?.products?.nodes || [],
      previewError: errors?.length ? "Products could not be loaded for this preview." : null,
      shop: session.shop,
      // eslint-disable-next-line no-undef
      apiKey: process.env.SHOPIFY_API_KEY || "",
    };
  } catch {
    return {
      products: [],
      previewError: "Products could not be loaded for this preview.",
      shop: session.shop,
      // eslint-disable-next-line no-undef
      apiKey: process.env.SHOPIFY_API_KEY || "",
    };
  }
};

const DEMO_PRODUCTS = [
  { title: "Casual Shoe", compareAtPrice: "$45.00", price: "$35.00", color: "#e8e0d8" },
  { title: "Complete Suit", compareAtPrice: "$20.00", price: "$18.00", color: "#d4dce8" },
  { title: "Backpack", compareAtPrice: null, price: "$15.00", color: "#d0d0d0" },
  { title: "Classic Tee", compareAtPrice: "$32.00", price: "$24.99", color: "#b7e4c7" },
  { title: "Summer Hat", compareAtPrice: null, price: "$18.00", color: "#ffd6cc" },
  { title: "Denim Jacket", compareAtPrice: "$110.00", price: "$89.99", color: "#cce5ff" },
];

function formatMoney(money) {
  if (!money?.amount || !money?.currencyCode) return null;
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: money.currencyCode,
  }).format(Number(money.amount));
}

export default function Index() {
  const { products, previewError, shop, apiKey } = useLoaderData();
  // The layout route already resolved the plan, so don't check billing twice.
  const { plan, syncError } = useRouteLoaderData("routes/app") ?? {};
  const deepLink = `https://${shop}/admin/themes/current/editor?template=index&addAppBlockId=${apiKey}/product-ticker`;
  const isPro = plan === PRO;
  const realProducts = products.map((product, index) => {
    const price = product.priceRangeV2?.minVariantPrice;
    const compareAt = product.compareAtPriceRange?.minVariantCompareAtPrice;
    const image = product.featuredMedia?.preview?.image;

    return {
      title: product.title,
      url: product.onlineStoreUrl || `/products/${product.handle}`,
      imageUrl: image?.url,
      imageAlt: image?.altText || product.title,
      price: formatMoney(price),
      compareAtPrice:
        compareAt && Number(compareAt.amount) > Number(price?.amount)
          ? formatMoney(compareAt)
          : null,
      color: DEMO_PRODUCTS[index % DEMO_PRODUCTS.length].color,
    };
  });
  const previewProducts = realProducts.length ? realProducts : DEMO_PRODUCTS;
  const allCards = [...previewProducts, ...previewProducts];
  const hasRealProducts = realProducts.length > 0;

  return (
    <s-page heading="Product Ticker" inlineSize="large">
      <style>{`
        @keyframes pdtScroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }

        .pdt-outer {
          overflow: hidden;
          border-radius: 8px;
          border: 1px solid #e1e3e5;
          background: #ffffff;
          padding: 16px 0;
          margin: 12px 0;
          position: relative;
          min-height: 232px;
        }
        .pdt-outer::before,
        .pdt-outer::after {
          content: '';
          position: absolute;
          top: 0; bottom: 0;
          width: 60px;
          z-index: 1;
          pointer-events: none;
        }
        .pdt-outer::before { left: 0; background: linear-gradient(to right, #ffffff, transparent); }
        .pdt-outer::after  { right: 0; background: linear-gradient(to left, #ffffff, transparent); }

        .pdt-track {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          width: max-content;
          padding: 0 20px;
          animation: pdtScroll 26s linear infinite;
        }
        .pdt-outer:hover .pdt-track { animation-play-state: paused; }

        /* ── Card ── */
        .pdt-card {
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex-shrink: 0;
          width: 180px;
        }

        .pdt-img {
          border-radius: 8px;
          overflow: hidden;
          flex-shrink: 0;
          width: 180px;
          height: 180px;
          background: #f1f1f1;
          object-fit: cover;
          display: block;
        }

        /* ── Body: LEFT col (title+price) | RIGHT (button) ── */
        .pdt-body {
          display: flex;
          flex-direction: row;
          align-items: stretch;
          justify-content: space-between;
          gap: 10px;
        }
        .pdt-left {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          min-width: 0;
        }
        .pdt-name {
          font-size: 13px;
          font-weight: 400;
          color: #1a1a1a;
          line-height: 1.4;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }
        .pdt-prices {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .pdt-compare {
          font-size: 12px;
          color: #9ca3af;
          text-decoration: line-through;
        }
        .pdt-sale {
          font-size: 13px;
          font-weight: 700;
          color: #1a1a1a;
        }

        /* ── Button — vertically centered on right ── */
        .pdt-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          align-self: center;
          flex-shrink: 0;
          padding: 7px 14px;
          font-size: 11px;
          font-weight: 600;
          background: #1a1a1a;
          color: #fff;
          border-radius: 6px;
          white-space: nowrap;
        }


        /* ── Highlight grid ── */
        .pdt-highlight-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 14px;
          margin-top: 4px;
        }
        .pdt-highlight-card { padding: 16px; border-radius: 8px; border-width: 1px; border-style: solid; }
        .pdt-highlight-title { margin: 0 0 6px; font-weight: 700; font-size: 14px; }
        .pdt-highlight-desc  { margin: 0; font-size: 13px; color: #6d7175; line-height: 1.55; }
      `}</style>

      <s-banner tone="success" heading="Product Ticker is Active">
        <s-paragraph>
          Your theme extension is ready. Add Product Ticker from the Theme Editor and select a
          collection to show products on the storefront.
        </s-paragraph>
      </s-banner>

      <s-section heading={hasRealProducts ? "Store Product Preview" : "Sample Preview"}>
        <s-paragraph>
          {hasRealProducts
            ? "These are products from your store. The storefront block will use the collection you select in the Theme Editor."
            : "No store products were found yet, so this sample shows the ticker layout."}
        </s-paragraph>

        <div className="pdt-outer">
          <div className="pdt-track">
            {allCards.map((p, i) => (
              <div key={`${p.title}-${i}`} className="pdt-card">
                {p.imageUrl ? (
                  <img className="pdt-img" src={p.imageUrl} alt={p.imageAlt} />
                ) : (
                  <div className="pdt-img" style={{ background: p.color }} />
                )}
                <div className="pdt-body">
                  <div className="pdt-left">
                    <span className="pdt-name">{p.title}</span>
                    <span className="pdt-prices">
                      {p.compareAtPrice && <s className="pdt-compare">{p.compareAtPrice}</s>}
                      <span className="pdt-sale">{p.price}</span>
                    </span>
                  </div>
                  <span className="pdt-btn">Shop Now</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {!hasRealProducts && (
          <s-banner tone="warning" heading="No products found">
            <s-paragraph>
              {previewError ||
                "Add products in Shopify Admin and make sure they are active. The storefront ticker also needs a collection selected in the Theme Editor."}
            </s-paragraph>
          </s-banner>
        )}
      </s-section>

      {/* ── Highlight Cards ── */}
      <s-section heading="Why Product Ticker?">
        <div className="pdt-highlight-grid">
          <div className="pdt-highlight-card" style={{ background: "#e6f4ee", borderColor: "#a8d5be" }}>
            <p className="pdt-highlight-title" style={{ color: "#006b4f" }}>Zero Code Setup</p>
            <p className="pdt-highlight-desc">Add, configure, and remove the ticker entirely from the Shopify Theme Editor. No development work needed.</p>
          </div>
          <div className="pdt-highlight-card" style={{ background: "#f3f0ff", borderColor: "#c3b8f0" }}>
            <p className="pdt-highlight-title" style={{ color: "#4b35b8" }}>10+ Style Controls</p>
            <p className="pdt-highlight-desc">Adjust speed, direction, image size, card padding, radius, background color, and border — all from the sidebar.</p>
          </div>
          <div className="pdt-highlight-card" style={{ background: "#fff4e6", borderColor: "#f4c78a" }}>
            <p className="pdt-highlight-title" style={{ color: "#b35309" }}>Works on Any Theme</p>
            <p className="pdt-highlight-desc">Fully compatible with any Shopify Online Store 2.0 theme. Inherits your theme&apos;s fonts and colors automatically.</p>
          </div>
          <div className="pdt-highlight-card" style={{ background: "#fce4ec", borderColor: "#f4a7b9" }}>
            <p className="pdt-highlight-title" style={{ color: "#ad1457" }}>Pause on Hover</p>
            <p className="pdt-highlight-desc">The ticker pauses when a customer hovers over it, giving them time to read product names and prices comfortably.</p>
          </div>
        </div>
      </s-section>

      {/* ── Aside: Plan ── */}
      <s-section slot="aside" heading={isPro ? "Pro plan" : "Free plan"}>
        {syncError && (
          <s-banner tone="warning" heading="Plan not synced to your storefront">
            <s-paragraph>
              The ticker may still be using the old limit. {syncError}
            </s-paragraph>
          </s-banner>
        )}
        <s-paragraph>
          {isPro
            ? `Your ticker shows up to ${PRO_PRODUCT_LIMIT} products — the maximum this app supports.`
            : `Your ticker shows up to ${FREE_PRODUCT_LIMIT} products. Pro raises that to ${PRO_PRODUCT_LIMIT}, plus ${PRO_STORY_LIMIT} story circles, from $${PRO_MONTHLY_PRICE_USD} a month.`}
        </s-paragraph>
        <s-link href="/app/pricing">
          {isPro ? "Manage subscription →" : "See Pro pricing →"}
        </s-link>
      </s-section>

      {/* ── Aside: Quick Steps ── */}
      <s-section slot="aside" heading="Add to Your Store">
        <s-paragraph>Click the button below to open your Theme Editor with Product Ticker ready to add — no manual navigation needed.</s-paragraph>
        <s-button href={deepLink} variant="primary" target="_blank">Open Theme Editor →</s-button>
        <s-paragraph>Or do it manually:</s-paragraph>
        <s-ordered-list>
          <s-list-item>Go to <strong>Online Store → Themes → Customize</strong></s-list-item>
          <s-list-item>Click <strong>Add block</strong> and select <strong>Product Ticker</strong></s-list-item>
          <s-list-item>Pick a collection and click <strong>Save</strong></s-list-item>
        </s-ordered-list>
      </s-section>

      {/* ── Aside: Docs Link ── */}
      <s-section slot="aside" heading="Need Help?">
        <s-paragraph>Full settings guide, FAQ, and customization tips are all in the documentation.</s-paragraph>
        <s-link href="/app/additional">Read the Documentation →</s-link>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
