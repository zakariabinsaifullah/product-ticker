import { authenticate } from "../shopify.server";

// Shopify GDPR: customer requests a copy of their data.
// This app stores no customer data — only Shopify session tokens.
// Nothing to export; respond 200 to acknowledge receipt.
export const action = async ({ request }) => {
  const { topic, shop } = await authenticate.webhook(request);
  console.log(`Received ${topic} webhook for ${shop}`);
  return new Response();
};
