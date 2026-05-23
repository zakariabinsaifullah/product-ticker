export default function DocumentationPage() {
  return (
    <s-page heading="Documentation — Product Ticker">

      {/* ── Overview ── */}
      <s-section heading="What is Product Ticker?">
        <s-paragraph>
          Product Ticker is a Shopify <strong>Theme App Extension</strong> that adds a smooth,
          auto-scrolling product showcase to your storefront. It continuously scrolls through
          products from a collection you choose — displaying each product&apos;s image, title, and
          price in a card format.
        </s-paragraph>
        <s-paragraph>
          Because it is a Theme App Extension, it integrates directly into your Shopify theme.
          There is no code to maintain, no extra configuration needed, and it works with any
          Shopify Online Store 2.0 compatible theme.
        </s-paragraph>
      </s-section>

      {/* ── Installation ── */}
      <s-section heading="Installation">
        <s-paragraph>
          Product Ticker is installed automatically when you install the app from the Shopify App
          Store. The extension becomes available in your Theme Editor immediately — no additional
          installation steps are required.
        </s-paragraph>
        <s-paragraph>
          If you do not see the Product Ticker block in the Theme Editor, try the following:
        </s-paragraph>
        <s-ordered-list>
          <s-list-item>Refresh the Theme Editor page</s-list-item>
          <s-list-item>Make sure the app is installed and active in your Shopify Admin</s-list-item>
          <s-list-item>
            Confirm your theme is an Online Store 2.0 theme (e.g. Dawn, Sense, Craft, or any modern
            Shopify theme)
          </s-list-item>
        </s-ordered-list>
      </s-section>

      {/* ── Adding to Theme ── */}
      <s-section heading="Adding the Ticker to Your Store">
        <s-paragraph>
          The fastest way to add Product Ticker is to use the button on the{" "}
          <s-link href="/app">Dashboard page</s-link> — it opens your Theme Editor with the block
          ready to insert in one click.
        </s-paragraph>
        <s-paragraph>To add it manually:</s-paragraph>
        <s-ordered-list>
          <s-list-item>
            In your Shopify Admin, go to <strong>Online Store</strong> → <strong>Themes</strong>
          </s-list-item>
          <s-list-item>
            Click <strong>Customize</strong> on your active theme
          </s-list-item>
          <s-list-item>
            In the Theme Editor, navigate to the page where you want the ticker (Home, Product page,
            Collection page, etc.)
          </s-list-item>
          <s-list-item>
            In the left sidebar, click <strong>Add section</strong> or open an existing section and
            click <strong>Add block</strong>
          </s-list-item>
          <s-list-item>
            Under the <strong>Apps</strong> category, select <strong>Product Ticker</strong>
          </s-list-item>
          <s-list-item>
            The block appears in your layout — select a collection and configure settings
          </s-list-item>
          <s-list-item>
            Click <strong>Save</strong> when you are done
          </s-list-item>
        </s-ordered-list>
      </s-section>

      {/* ── Ticker Settings ── */}
      <s-section heading="Ticker Settings">
        <s-paragraph>
          These settings control what the ticker shows and how it behaves. You will find them in the
          block panel inside the Theme Editor.
        </s-paragraph>

        <s-paragraph>
          <strong>Collection</strong>
        </s-paragraph>
        <s-paragraph>
          Select the Shopify collection whose products you want to display. Products are loaded
          automatically — any product you add to the collection will appear in the ticker. If no
          collection is selected, the ticker shows a placeholder message.
        </s-paragraph>

        <s-paragraph>
          <strong>Scroll Direction</strong>
        </s-paragraph>
        <s-paragraph>
          Controls the direction the ticker scrolls.
        </s-paragraph>
        <s-unordered-list>
          <s-list-item>
            <strong>Left</strong> — products scroll from right to left (default)
          </s-list-item>
          <s-list-item>
            <strong>Right</strong> — products scroll from left to right
          </s-list-item>
        </s-unordered-list>

        <s-paragraph>
          <strong>Scroll Speed</strong>
        </s-paragraph>
        <s-paragraph>
          Sets the animation duration. Range: <strong>10 to 60 seconds</strong>, default{" "}
          <strong>35 seconds</strong>. A lower number means faster scrolling; a higher number means
          slower scrolling.
        </s-paragraph>

        <s-paragraph>
          <strong>Products Visible at Once</strong>
        </s-paragraph>
        <s-paragraph>
          Controls how many product cards are visible across the ticker width. Range:{" "}
          <strong>1 to 8 products</strong>, default <strong>3 products</strong>.
        </s-paragraph>

        <s-paragraph>
          <strong>Show Price</strong>
        </s-paragraph>
        <s-paragraph>
          Toggle whether the product price is shown below the product title. Enabled by default.
          Turn this off for a cleaner look without pricing information.
        </s-paragraph>
      </s-section>

      {/* ── Card Style Settings ── */}
      <s-section heading="Card Style Settings">
        <s-paragraph>
          These settings let you customize the visual appearance of each product card inside the
          ticker.
        </s-paragraph>

        <s-paragraph>
          <strong>Image Radius</strong>
        </s-paragraph>
        <s-paragraph>
          Rounds the corners of each product image. Range: <strong>0 to 32px</strong>, default{" "}
          <strong>8px</strong>.
        </s-paragraph>

        <s-paragraph>
          <strong>Card Padding</strong>
        </s-paragraph>
        <s-paragraph>
          Adds internal spacing inside each card. Range: <strong>0 to 32px</strong>, default{" "}
          <strong>0px</strong>. Increase this for a more spacious, padded card look.
        </s-paragraph>

        <s-paragraph>
          <strong>Button Settings</strong>
        </s-paragraph>
        <s-paragraph>
          Choose whether to show the Shop Now button, edit its label, set an optional button link,
          and customize its spacing, font size, colors, and radius.
        </s-paragraph>

        <s-paragraph>
          <strong>Enable Background Color</strong>
        </s-paragraph>
        <s-paragraph>
          Toggle to enable a solid background fill for each card. Disabled by default (transparent).
          Turn this on to activate the Background Color picker below.
        </s-paragraph>

        <s-paragraph>
          <strong>Background Color</strong>
        </s-paragraph>
        <s-paragraph>
          The fill color for each card background. Only applies when Enable Background Color is
          turned on. Use a color that complements your theme design.
        </s-paragraph>

        <s-paragraph>
          <strong>Border Width</strong>
        </s-paragraph>
        <s-paragraph>
          Sets the thickness of the outline around each card. Range: <strong>0 to 4px</strong>,
          default <strong>0px</strong>. Set to 1px for a subtle outline or higher for a bold border.
        </s-paragraph>

        <s-paragraph>
          <strong>Border Color</strong>
        </s-paragraph>
        <s-paragraph>
          The color of the card border. Only visible when Border Width is greater than 0. Pick a
          color that complements your card background and theme palette.
        </s-paragraph>
      </s-section>

      {/* ── Hover Behavior ── */}
      <s-section heading="Hover Behavior">
        <s-paragraph>
          The ticker automatically <strong>pauses when a customer hovers</strong> their cursor over
          it. This allows customers to comfortably read product names and prices without the content
          moving. The ticker resumes scrolling as soon as the cursor leaves.
        </s-paragraph>
      </s-section>

      {/* ── Accessibility ── */}
      <s-section heading="Accessibility">
        <s-paragraph>Product Ticker is built with accessibility in mind:</s-paragraph>
        <s-unordered-list>
          <s-list-item>
            <strong>prefers-reduced-motion</strong> — if a visitor has enabled the reduced-motion
            setting on their device, the scrolling animation is disabled. Products are displayed
            statically instead so the experience remains comfortable for all users.
          </s-list-item>
          <s-list-item>
            <strong>ARIA attributes</strong> — the ticker element uses{" "}
            <strong>role=&quot;marquee&quot;</strong> and{" "}
            <strong>aria-label=&quot;Product Ticker&quot;</strong> so screen readers can correctly
            identify the component.
          </s-list-item>
        </s-unordered-list>
      </s-section>

      {/* ── FAQ ── */}
      <s-section heading="Frequently Asked Questions">
        <s-paragraph>
          <strong>How many products are shown?</strong>
        </s-paragraph>
        <s-paragraph>
          All products from the selected collection are loaded and displayed. The number of visible
          cards at any time depends on the Image Width setting and the width of the screen.
        </s-paragraph>

        <s-paragraph>
          <strong>Can I add multiple tickers to the same page?</strong>
        </s-paragraph>
        <s-paragraph>
          Yes. You can add multiple Product Ticker blocks to a single page, each pointing to a
          different collection and with its own settings.
        </s-paragraph>

        <s-paragraph>
          <strong>Will it work with my theme?</strong>
        </s-paragraph>
        <s-paragraph>
          Product Ticker is compatible with any Shopify Online Store 2.0 (OS 2.0) theme, including
          Dawn, Sense, Craft, and any custom theme built on the OS 2.0 architecture.
        </s-paragraph>

        <s-paragraph>
          <strong>Does it slow down my store?</strong>
        </s-paragraph>
        <s-paragraph>
          No. The extension loads its JavaScript with a <strong>defer</strong> attribute, so it
          never blocks page rendering. Products are fetched asynchronously in the background after
          the page has loaded.
        </s-paragraph>

        <s-paragraph>
          <strong>What happens if a product has no image?</strong>
        </s-paragraph>
        <s-paragraph>
          Products without images are shown with a blank placeholder. For the best visual result, we
          recommend ensuring all products in your selected collection have a product image.
        </s-paragraph>

        <s-paragraph>
          <strong>Can I change the font or text size inside the ticker?</strong>
        </s-paragraph>
        <s-paragraph>
          The ticker inherits the font styles from your active theme automatically. To change the
          font or text size, update your theme&apos;s typography settings in the Theme Editor.
        </s-paragraph>
      </s-section>

      {/* ── Aside: Quick Reference ── */}
      <s-section slot="aside" heading="Settings Quick Reference">
        <s-unordered-list>
          <s-list-item>
            <strong>Collection</strong> — which products to show
          </s-list-item>
          <s-list-item>
            <strong>Scroll Direction</strong> — Left or Right
          </s-list-item>
          <s-list-item>
            <strong>Scroll Speed</strong> — 10s (fast) to 60s (slow), default 35s
          </s-list-item>
          <s-list-item>
            <strong>Show Price</strong> — toggle on / off
          </s-list-item>
          <s-list-item>
            <strong>Max Product Width</strong> — 120px to 500px, default 260px
          </s-list-item>
          <s-list-item>
            <strong>Padding Top / Bottom</strong> — 0 to 80px, default 0px
          </s-list-item>
          <s-list-item>
            <strong>Card Padding</strong> — 0 to 32px, default 0px
          </s-list-item>
          <s-list-item>
            <strong>Image Radius</strong> — 0 to 32px, default 8px
          </s-list-item>
          <s-list-item>
            <strong>Background Color</strong> — enable toggle + color picker
          </s-list-item>
          <s-list-item>
            <strong>Border Width</strong> — 0 to 4px, default 0px
          </s-list-item>
          <s-list-item>
            <strong>Border Color</strong> — color picker
          </s-list-item>
        </s-unordered-list>
      </s-section>

      {/* ── Aside: Back to Home ── */}
      <s-section slot="aside" heading="Navigation">
        <s-link href="/app">← Back to Dashboard</s-link>
      </s-section>

    </s-page>
  );
}
