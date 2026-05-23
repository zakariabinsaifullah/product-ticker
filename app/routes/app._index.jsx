import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

const DEMO_PRODUCTS = [
  { name: "Classic Tee", price: "$24.99", color: "#b7e4c7" },
  { name: "Summer Hat", price: "$18.00", color: "#ffd6cc" },
  { name: "Denim Jacket", price: "$89.99", color: "#cce5ff" },
  { name: "Leather Bag", price: "$120.00", color: "#fff3cd" },
  { name: "Canvas Shoes", price: "$55.00", color: "#e2ccff" },
  { name: "Silk Scarf", price: "$39.00", color: "#fce4ec" },
];

export default function Index() {
  const allCards = [...DEMO_PRODUCTS, ...DEMO_PRODUCTS];

  return (
    <s-page heading="Product Ticker">
      <style>{`
        @keyframes pdtDemoScroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .pdt-demo-outer {
          overflow: hidden;
          border-radius: 14px;
          border: 1px solid #e1e3e5;
          background: #f6f6f7;
          padding: 24px 0;
          margin: 8px 0 4px;
          cursor: default;
          position: relative;
        }
        .pdt-demo-outer::before,
        .pdt-demo-outer::after {
          content: '';
          position: absolute;
          top: 0; bottom: 0;
          width: 60px;
          z-index: 1;
          pointer-events: none;
        }
        .pdt-demo-outer::before {
          left: 0;
          background: linear-gradient(to right, #f6f6f7, transparent);
        }
        .pdt-demo-outer::after {
          right: 0;
          background: linear-gradient(to left, #f6f6f7, transparent);
        }
        .pdt-demo-track {
          display: flex;
          gap: 14px;
          width: max-content;
          animation: pdtDemoScroll 18s linear infinite;
          padding: 0 24px;
        }
        .pdt-demo-outer:hover .pdt-demo-track {
          animation-play-state: paused;
        }
        .pdt-demo-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 14px 16px;
          background: #ffffff;
          border-radius: 12px;
          border: 1px solid #e1e3e5;
          min-width: 140px;
          box-shadow: 0 1px 3px rgba(0,0,0,.06);
        }
        .pdt-demo-img {
          width: 80px;
          height: 80px;
          border-radius: 8px;
          flex-shrink: 0;
        }
        .pdt-demo-name {
          font-size: 12px;
          font-weight: 600;
          color: #202223;
          text-align: center;
          line-height: 1.3;
        }
        .pdt-demo-price {
          font-size: 13px;
          color: #008060;
          font-weight: 700;
        }
        .pdt-highlight-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 14px;
          margin-top: 4px;
        }
        .pdt-highlight-card {
          padding: 20px;
          border-radius: 12px;
          border-width: 1px;
          border-style: solid;
        }
        .pdt-highlight-title {
          margin: 0 0 6px;
          font-weight: 700;
          font-size: 14px;
        }
        .pdt-highlight-desc {
          margin: 0;
          font-size: 13px;
          color: #6d7175;
          line-height: 1.55;
        }
      `}</style>

      {/* ── Status Banner ── */}
      <s-banner tone="success" heading="Product Ticker is Active">
        <s-paragraph>
          Your extension is installed and ready. Open the Theme Editor to add the ticker to any
          page of your store.
        </s-paragraph>
      </s-banner>

      {/* ── Live Preview ── */}
      <s-section heading="Live Preview">
        <s-paragraph>
          This is exactly how your Product Ticker will look on the storefront. Hover over it to
          pause the animation.
        </s-paragraph>

        <div className="pdt-demo-outer">
          <div className="pdt-demo-track">
            {allCards.map((p, i) => (
              <div key={i} className="pdt-demo-card">
                <div className="pdt-demo-img" style={{ background: p.color }} />
                <span className="pdt-demo-name">{p.name}</span>
                <span className="pdt-demo-price">{p.price}</span>
              </div>
            ))}
          </div>
        </div>

        <s-paragraph>
          In your actual store, real product images, titles, and prices from your chosen collection
          will appear here.
        </s-paragraph>
      </s-section>

      {/* ── Highlight Cards ── */}
      <s-section heading="Why Product Ticker?">
        <div className="pdt-highlight-grid">
          <div
            className="pdt-highlight-card"
            style={{ background: "#e6f4ee", borderColor: "#a8d5be" }}
          >
            <p className="pdt-highlight-title" style={{ color: "#006b4f" }}>
              Zero Code Setup
            </p>
            <p className="pdt-highlight-desc">
              Add, configure, and remove the ticker entirely from the Shopify Theme Editor. No
              development work needed.
            </p>
          </div>

          <div
            className="pdt-highlight-card"
            style={{ background: "#f3f0ff", borderColor: "#c3b8f0" }}
          >
            <p className="pdt-highlight-title" style={{ color: "#4b35b8" }}>
              10+ Style Controls
            </p>
            <p className="pdt-highlight-desc">
              Adjust speed, direction, image size, card padding, radius, background color, and
              border — all from the sidebar.
            </p>
          </div>

          <div
            className="pdt-highlight-card"
            style={{ background: "#fff4e6", borderColor: "#f4c78a" }}
          >
            <p className="pdt-highlight-title" style={{ color: "#b35309" }}>
              Works on Any Theme
            </p>
            <p className="pdt-highlight-desc">
              Fully compatible with any Shopify Online Store 2.0 theme. Inherits your theme&apos;s
              fonts and colors automatically.
            </p>
          </div>

          <div
            className="pdt-highlight-card"
            style={{ background: "#fce4ec", borderColor: "#f4a7b9" }}
          >
            <p className="pdt-highlight-title" style={{ color: "#ad1457" }}>
              Pause on Hover
            </p>
            <p className="pdt-highlight-desc">
              The ticker pauses when a customer hovers over it, giving them time to read product
              names and prices comfortably.
            </p>
          </div>
        </div>
      </s-section>

      {/* ── Aside: Quick Steps ── */}
      <s-section slot="aside" heading="Add to Your Store">
        <s-ordered-list>
          <s-list-item>
            Go to <strong>Online Store → Themes → Customize</strong>
          </s-list-item>
          <s-list-item>
            Click <strong>Add block</strong> and select <strong>Product Ticker</strong>
          </s-list-item>
          <s-list-item>
            Pick a collection and click <strong>Save</strong>
          </s-list-item>
        </s-ordered-list>
      </s-section>

      {/* ── Aside: Docs Link ── */}
      <s-section slot="aside" heading="Need Help?">
        <s-paragraph>
          Full settings guide, FAQ, and customization tips are all in the documentation.
        </s-paragraph>
        <s-link href="/app/additional">Read the Documentation →</s-link>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
