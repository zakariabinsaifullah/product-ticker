import { authenticate } from "../shopify.server";
import db from "../db.server";

// Shopify GDPR: shop requests deletion of all their data (fired 48 days after uninstall).
// Delete any remaining session records for this shop.
export const action = async ({ request }) => {
  const { topic, shop } = await authenticate.webhook(request);
  console.log(`Received ${topic} webhook for ${shop}`);

  await db.session.deleteMany({ where: { shop } });

  return new Response();
};
