// Plan constants shared by server loaders and browser components.
// Keep this module free of server-only imports — app/plan.server.js holds those.

export const FREE_PLAN = "free";
export const PRO = "pro";

// The storefront ticker renders at most this many products per plan.
// 50 is Liquid's ceiling for an unpaginated collection.products loop.
export const FREE_PRODUCT_LIMIT = 10;
export const PRO_PRODUCT_LIMIT = 50;

export const PRO_MONTHLY_PRICE_USD = 1.99;
export const PRO_ANNUAL_PRICE_USD = 14.99;

// Whole dollars saved by paying yearly, for the pricing page badge.
export const PRO_ANNUAL_SAVING_USD = Math.round(
  PRO_MONTHLY_PRICE_USD * 12 - PRO_ANNUAL_PRICE_USD,
);

export function productLimitFor(plan) {
  return plan === PRO ? PRO_PRODUCT_LIMIT : FREE_PRODUCT_LIMIT;
}

// Story Slider: how many stories each plan may publish.
// The Pro cap is 20 because Liquid's all_products object resolves at most 20
// unique handles per page — beyond that the storefront would silently drop them.
export const FREE_STORY_LIMIT = 2;
export const PRO_STORY_LIMIT = 20;

export function storyLimitFor(plan) {
  return plan === PRO ? PRO_STORY_LIMIT : FREE_STORY_LIMIT;
}
