import { authenticate, PRO_PLANS } from "../shopify.server";
import { writePlanMetafield } from "../plan.server";
import { FREE_PLAN, PRO } from "../plan";

export const action = async ({ request }) => {
  const { admin, payload, topic, shop } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // Without an admin context there is no session left to write with — the app
  // was most likely uninstalled, and its metafields go with it.
  if (!admin) {
    return new Response();
  }

  const subscription = payload?.app_subscription;
  const isPro =
    PRO_PLANS.includes(subscription?.name) && subscription?.status === "ACTIVE";

  await writePlanMetafield(admin, isPro ? PRO : FREE_PLAN);

  return new Response();
};
