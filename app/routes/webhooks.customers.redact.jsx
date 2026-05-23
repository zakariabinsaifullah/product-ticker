import { authenticate } from "../shopify.server";

// Shopify GDPR: customer requests deletion of their data.
// This app stores no customer-identifiable data — only shop session tokens.
// Nothing to delete; respond 200 to acknowledge receipt.
export const action = async ({ request }) => {
  const { topic, shop } = await authenticate.webhook(request);
  console.log(`Received ${topic} webhook for ${shop}`);
  return new Response();
};
