import { PRO_PLANS, isTestBilling } from "./shopify.server";
import { FREE_PLAN, PRO } from "./plan";
import { readAppData, writeAppMetafield } from "./appdata.server";

const PLAN_KEY = "plan";

/**
 * Ask Shopify whether this shop is on Pro. Shopify is the source of truth —
 * the metafield is only a cache so Liquid can read the plan at render time.
 */
export async function getPlanFromBilling(billing) {
  try {
    const { hasActivePayment } = await billing.check({
      plans: PRO_PLANS,
      isTest: isTestBilling,
    });

    return hasActivePayment ? PRO : FREE_PLAN;
  } catch (error) {
    // Never lock a merchant out of the admin because a billing call failed.
    console.error("Product Ticker: billing check failed, assuming free", error);
    return FREE_PLAN;
  }
}

/**
 * Mirror the plan into the storefront-readable metafields, but only when it
 * actually changed. Returns an error string instead of throwing so a failed
 * write degrades to "the gate didn't update" rather than "the admin is broken".
 */
export async function writePlanMetafield(admin, plan) {
  try {
    const owners = await readAppData(admin);

    // writeAppMetafield no-ops per owner when the value already matches.
    return await writeAppMetafield(admin, owners, {
      key: PLAN_KEY,
      type: "single_line_text_field",
      value: plan,
    });
  } catch (error) {
    console.error("Product Ticker: plan metafield sync failed", error);
    return error?.message || "Unknown error writing the plan metafield.";
  }
}

/**
 * Resolve the plan and make sure the storefront metafields agree with it.
 */
export async function syncPlan({ admin, billing }) {
  const plan = await getPlanFromBilling(billing);
  const syncError = await writePlanMetafield(admin, plan);

  return { plan, syncError };
}
