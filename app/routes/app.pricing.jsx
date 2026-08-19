import { boundary } from "@shopify/shopify-app-react-router/server";
import { Form, redirect, useLoaderData, useNavigation } from "react-router";
import {
  authenticate,
  isTestBilling,
  PRO_ANNUAL_PLAN,
  PRO_MONTHLY_PLAN,
  PRO_PLANS,
} from "../shopify.server";
import { writePlanMetafield } from "../plan.server";
import {
  FREE_PLAN,
  FREE_PRODUCT_LIMIT,
  FREE_STORY_LIMIT,
  PRO,
  PRO_ANNUAL_PRICE_USD,
  PRO_ANNUAL_SAVING_USD,
  PRO_MONTHLY_PRICE_USD,
  PRO_PRODUCT_LIMIT,
  PRO_STORY_LIMIT,
} from "../plan";

export const loader = async ({ request }) => {
  const { billing } = await authenticate.admin(request);

  try {
    const { hasActivePayment, appSubscriptions } = await billing.check({
      plans: PRO_PLANS,
      isTest: isTestBilling,
    });
    const subscription = appSubscriptions?.[0] ?? null;

    // Shopify never repricing an approved subscription, so a merchant who
    // subscribed before a price change keeps paying the old amount until they
    // resubscribe. Surface that instead of silently overcharging them.
    const chargedAmount =
      subscription?.lineItems?.[0]?.plan?.pricingDetails?.price?.amount ?? null;
    const expectedAmount =
      subscription?.name === PRO_ANNUAL_PLAN
        ? PRO_ANNUAL_PRICE_USD
        : PRO_MONTHLY_PRICE_USD;

    return {
      plan: hasActivePayment ? PRO : FREE_PLAN,
      subscriptionId: subscription?.id ?? null,
      subscriptionName: subscription?.name ?? null,
      chargedAmount: chargedAmount === null ? null : Number(chargedAmount),
      expectedAmount,
      isAnnual: subscription?.name === PRO_ANNUAL_PLAN,
      currentPeriodEnd: subscription?.currentPeriodEnd ?? null,
      billingError: null,
      isTest: isTestBilling,
    };
  } catch (error) {
    console.error("Product Ticker: could not load billing state", error);

    return {
      plan: FREE_PLAN,
      subscriptionId: null,
      subscriptionName: null,
      chargedAmount: null,
      expectedAmount: null,
      isAnnual: false,
      currentPeriodEnd: null,
      billingError: "We could not reach Shopify's billing service. Try again shortly.",
      isTest: isTestBilling,
    };
  }
};

export const action = async ({ request }) => {
  const { admin, billing } = await authenticate.admin(request);
  const formData = await request.formData();

  if (formData.get("intent") === "cancel") {
    const subscriptionId = formData.get("subscriptionId");

    if (subscriptionId) {
      await billing.cancel({
        subscriptionId,
        isTest: isTestBilling,
        prorate: true,
      });
      await writePlanMetafield(admin, FREE_PLAN);
    }

    return redirect("/app/pricing");
  }

  // Swapping between monthly and annual replaces the existing subscription.
  const plan =
    formData.get("interval") === "annual" ? PRO_ANNUAL_PLAN : PRO_MONTHLY_PLAN;

  // Throws a redirect out of the embedded app to Shopify's confirmation page.
  // Omitting returnUrl lets the SDK build the correct embedded return URL, so
  // the merchant lands back on /app and the layout loader syncs the metafield.
  await billing.request({ plan, isTest: isTestBilling });

  return null;
};

const FREE_FEATURES = [
  `Up to ${FREE_STORY_LIMIT} story circles`,
  `Up to ${FREE_PRODUCT_LIMIT} products in the ticker`,
  "Any collection as the product source",
  "Scroll speed, direction, and spacing controls",
  "Pause on hover, fully responsive",
];

const PRO_FEATURES = [
  `Up to ${PRO_STORY_LIMIT} story circles`,
  `Up to ${PRO_PRODUCT_LIMIT} products in the ticker`,
  "Everything in Free",
  "Priority support",
];

export default function Pricing() {
  const {
    plan,
    subscriptionId,
    subscriptionName,
    chargedAmount,
    expectedAmount,
    isAnnual,
    currentPeriodEnd,
    billingError,
    isTest,
  } = useLoaderData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";
  const isPro = plan === PRO;
  // Tolerate float noise rather than nagging over a rounding difference.
  const onOldPrice =
    isPro &&
    chargedAmount !== null &&
    expectedAmount !== null &&
    Math.abs(chargedAmount - expectedAmount) > 0.005;

  const renewalDate = currentPeriodEnd
    ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
        new Date(currentPeriodEnd),
      )
    : null;

  return (
    <s-page heading="Pricing" inlineSize="large">
      <style>{`
        .pdt-plans {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 16px;
        }
        .pdt-plan {
          border: 1px solid #e1e3e5;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .pdt-plan--current { border-color: #008060; background: #f2faf7; }
        .pdt-plan__name { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #6d7175; }
        .pdt-plan__price { margin: 0; font-size: 28px; font-weight: 700; color: #1a1a1a; line-height: 1.2; }
        .pdt-plan__price span { font-size: 14px; font-weight: 400; color: #6d7175; }
        .pdt-plan__list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; }
        .pdt-plan__list li { font-size: 13px; color: #4a4a4a; line-height: 1.5; }
        .pdt-plan__spacer { flex: 1; }
        .pdt-plan__save {
          display: inline-block;
          align-self: flex-start;
          padding: 2px 8px;
          border-radius: 999px;
          background: #e6f4ee;
          color: #006b4f;
          font-size: 12px;
          font-weight: 600;
        }
      `}</style>

      {billingError && (
        <s-banner tone="critical" heading="Billing unavailable">
          <s-paragraph>{billingError}</s-paragraph>
        </s-banner>
      )}

      {onOldPrice && (
        <s-banner tone="warning" heading="You are on an older price">
          <s-paragraph>
            Your subscription still charges ${chargedAmount} because Shopify keeps an
            approved subscription at the price it was created with. The current price
            is ${expectedAmount}. Re-subscribe below to move to it — Shopify prorates
            the change.
          </s-paragraph>
          <Form method="post">
            <input type="hidden" name="intent" value="upgrade" />
            <input type="hidden" name="interval" value={isAnnual ? "annual" : "monthly"} />
            <s-button type="submit" variant="primary" disabled={isSubmitting}>
              Move to ${expectedAmount}
            </s-button>
          </Form>
        </s-banner>
      )}

      {isTest && (
        <s-banner tone="info" heading="Test billing is on">
          <s-paragraph>
            This build runs outside production, so subscriptions are created as test
            charges and no money changes hands.
          </s-paragraph>
        </s-banner>
      )}

      <s-section heading="Choose your plan">
        <s-paragraph>
          Free covers {FREE_STORY_LIMIT} story circles and {FREE_PRODUCT_LIMIT} ticker
          products. Pro raises those to {PRO_STORY_LIMIT} and {PRO_PRODUCT_LIMIT}.
        </s-paragraph>

        <div className="pdt-plans">
          <div className={`pdt-plan${isPro ? "" : " pdt-plan--current"}`}>
            <p className="pdt-plan__name">Free{isPro ? "" : " · current plan"}</p>
            <p className="pdt-plan__price">
              $0 <span>/ month</span>
            </p>
            <ul className="pdt-plan__list">
              {FREE_FEATURES.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <div className="pdt-plan__spacer" />
            {isPro && subscriptionId && (
              <Form method="post">
                <input type="hidden" name="intent" value="cancel" />
                <input type="hidden" name="subscriptionId" value={subscriptionId} />
                <s-button type="submit" disabled={isSubmitting}>
                  Downgrade to Free
                </s-button>
              </Form>
            )}
          </div>

          <div
            className={`pdt-plan${
              isPro && subscriptionName === "Pro Monthly" ? " pdt-plan--current" : ""
            }`}
          >
            <p className="pdt-plan__name">
              Pro monthly
              {isPro && subscriptionName === "Pro Monthly" ? " · current plan" : ""}
            </p>
            <p className="pdt-plan__price">
              ${PRO_MONTHLY_PRICE_USD} <span>/ month</span>
            </p>
            <ul className="pdt-plan__list">
              {PRO_FEATURES.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <div className="pdt-plan__spacer" />
            {isPro && subscriptionName === "Pro Monthly" ? (
              <s-paragraph>
                {renewalDate
                  ? `Renews on ${renewalDate}.`
                  : "Your subscription is active."}
              </s-paragraph>
            ) : (
              <Form method="post">
                <input type="hidden" name="intent" value="upgrade" />
                <input type="hidden" name="interval" value="monthly" />
                <s-button type="submit" variant="primary" disabled={isSubmitting}>
                  {isPro ? "Switch to monthly" : "Choose monthly"}
                </s-button>
              </Form>
            )}
          </div>

          <div
            className={`pdt-plan${
              isPro && subscriptionName === "Pro Annual" ? " pdt-plan--current" : ""
            }`}
          >
            <p className="pdt-plan__name">
              Pro yearly
              {isPro && subscriptionName === "Pro Annual" ? " · current plan" : ""}
            </p>
            <p className="pdt-plan__price">
              ${PRO_ANNUAL_PRICE_USD} <span>/ year</span>
            </p>
            <span className="pdt-plan__save">Save ${PRO_ANNUAL_SAVING_USD} a year</span>
            <ul className="pdt-plan__list">
              {PRO_FEATURES.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <div className="pdt-plan__spacer" />
            {isPro && subscriptionName === "Pro Annual" ? (
              <s-paragraph>
                {renewalDate
                  ? `Renews on ${renewalDate}.`
                  : "Your subscription is active."}
              </s-paragraph>
            ) : (
              <Form method="post">
                <input type="hidden" name="intent" value="upgrade" />
                <input type="hidden" name="interval" value="annual" />
                <s-button type="submit" variant="primary" disabled={isSubmitting}>
                  {isPro ? "Switch to yearly" : "Choose yearly"}
                </s-button>
              </Form>
            )}
          </div>
        </div>
      </s-section>

      <s-section slot="aside" heading="How the limit works">
        <s-paragraph>
          Free shows your first {FREE_STORY_LIMIT} story circles and the first{" "}
          {FREE_PRODUCT_LIMIT} products in the ticker. Going over is not an error —
          the extras simply stay hidden until you upgrade.
        </s-paragraph>
        <s-paragraph>
          Switching between monthly and yearly replaces your current subscription;
          Shopify prorates the change for you.
        </s-paragraph>
        <s-paragraph>
          Changing plans takes effect immediately. You do not need to touch the Theme
          Editor afterwards.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
