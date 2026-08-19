import "@shopify/shopify-app-react-router/adapters/node";
import {
  ApiVersion,
  AppDistribution,
  BillingInterval,
  shopifyApp,
} from "@shopify/shopify-app-react-router/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import prisma from "./db.server";
import { PRO_ANNUAL_PRICE_USD, PRO_MONTHLY_PRICE_USD } from "./plan";

export const PRO_MONTHLY_PLAN = "Pro Monthly";
export const PRO_ANNUAL_PLAN = "Pro Annual";

// Either subscription unlocks Pro. billing.check matches on these names, so
// renaming one would orphan every existing subscription on it.
export const PRO_PLANS = [PRO_MONTHLY_PLAN, PRO_ANNUAL_PLAN];

// Test charges are never actually billed. Dev stores can only take test charges,
// and the live Railway deployment must only take real ones.
// eslint-disable-next-line no-undef
export const isTestBilling = process.env.NODE_ENV !== "production";

const shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "",
  apiVersion: ApiVersion.April26,
  scopes: process.env.SCOPES?.split(","),
  appUrl: process.env.SHOPIFY_APP_URL || "",
  authPathPrefix: "/auth",
  sessionStorage: new PrismaSessionStorage(prisma),
  distribution: AppDistribution.AppStore,
  billing: {
    [PRO_MONTHLY_PLAN]: {
      lineItems: [
        {
          amount: PRO_MONTHLY_PRICE_USD,
          currencyCode: "USD",
          interval: BillingInterval.Every30Days,
        },
      ],
    },
    [PRO_ANNUAL_PLAN]: {
      lineItems: [
        {
          amount: PRO_ANNUAL_PRICE_USD,
          currencyCode: "USD",
          interval: BillingInterval.Annual,
        },
      ],
    },
  },
  future: {
    expiringOfflineAccessTokens: true,
  },
  ...(process.env.SHOP_CUSTOM_DOMAIN
    ? { customShopDomains: [process.env.SHOP_CUSTOM_DOMAIN] }
    : {}),
});

export default shopify;
export const apiVersion = ApiVersion.April26;
export const addDocumentResponseHeaders = shopify.addDocumentResponseHeaders;
export const authenticate = shopify.authenticate;
export const unauthenticated = shopify.unauthenticated;
export const login = shopify.login;
export const registerWebhooks = shopify.registerWebhooks;
export const sessionStorage = shopify.sessionStorage;
