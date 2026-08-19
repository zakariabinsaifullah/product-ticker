import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";
import { syncPlan } from "../plan.server";

export const loader = async ({ request }) => {
  const { admin, billing } = await authenticate.admin(request);

  // Reconcile on every admin page view. This is what seeds the metafield with
  // "free" on a fresh install, and what recovers if a webhook was ever missed.
  // Child routes read the result via useRouteLoaderData("routes/app") rather
  // than checking billing again.
  const { plan, syncError } = await syncPlan({ admin, billing });

  // eslint-disable-next-line no-undef
  return { apiKey: process.env.SHOPIFY_API_KEY || "", plan, syncError };
};

export default function App() {
  const { apiKey } = useLoaderData();

  return (
    <AppProvider embedded apiKey={apiKey}>
      <s-app-nav>
        <s-link href="/app">Home</s-link>
        <s-link href="/app/stories">Story Slider</s-link>
        <s-link href="/app/pricing">Pricing</s-link>
        <s-link href="/app/additional">Documentation</s-link>
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
