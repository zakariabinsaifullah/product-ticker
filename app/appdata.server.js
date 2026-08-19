// Shared writer for the app's own config metafields (plan flag, story list).
//
// Which Liquid accessor actually resolves app metafields is not spelled out in
// Shopify's docs — `app.metafields.<ns>.<key>` (app-data, owned by the app
// installation) and `shop.metafields["$app"].<key>` (app-owned, on the shop) are
// both plausible. Rather than bet on one, every value is written to BOTH owners
// and the Liquid templates read whichever resolves. Once the storefront proves
// which one works, the loser can be dropped from here and from the templates.

export const APP_NAMESPACE = "product_ticker";

const OWNERS_QUERY = `#graphql
  query TickerMetafieldOwners($namespace: String!) {
    currentAppInstallation {
      id
      metafields(namespace: $namespace, first: 10) {
        nodes {
          key
          value
        }
      }
    }
    shop {
      id
      metafields(namespace: "$app", first: 10) {
        nodes {
          key
          value
        }
      }
    }
  }
`;

const SET_MUTATION = `#graphql
  mutation TickerSetAppMetafield($metafields: [MetafieldsSetInput!]!) {
    metafieldsSet(metafields: $metafields) {
      userErrors {
        field
        message
      }
    }
  }
`;

/**
 * Fetch both owner IDs plus everything currently stored on the installation.
 */
export async function readAppData(admin) {
  const response = await admin.graphql(OWNERS_QUERY, {
    variables: { namespace: APP_NAMESPACE },
  });
  const body = await response.json();

  if (body.errors?.length) {
    throw new Error(body.errors.map((error) => error.message).join(" "));
  }

  const values = {};
  for (const node of body.data?.currentAppInstallation?.metafields?.nodes ?? []) {
    values[node.key] = node.value;
  }

  const shopValues = {};
  for (const node of body.data?.shop?.metafields?.nodes ?? []) {
    shopValues[node.key] = node.value;
  }

  return {
    installationId: body.data?.currentAppInstallation?.id ?? null,
    shopId: body.data?.shop?.id ?? null,
    values,
    shopValues,
  };
}

/**
 * Write one key to both the app installation and the shop's $app namespace.
 * Returns an error string only when BOTH writes fail — one succeeding is enough
 * for the storefront to read the value.
 */
export async function writeAppMetafield(admin, owners, { key, type, value }) {
  // Compare per owner so a value already stored on one still gets backfilled to
  // the other. A single shared check would skip the owner that is missing it.
  const targets = [
    owners.installationId && owners.values?.[key] !== value
      ? { ownerId: owners.installationId, namespace: APP_NAMESPACE, key, type, value }
      : null,
    // App-owned metafield on the shop. Needs no extra access scope because the
    // $app namespace belongs to this app.
    owners.shopId && owners.shopValues?.[key] !== value
      ? { ownerId: owners.shopId, namespace: "$app", key, type, value }
      : null,
  ].filter(Boolean);

  if (!targets.length) {
    // Both owners already hold this exact value.
    return null;
  }

  const results = await Promise.all(
    targets.map(async (metafield) => {
      try {
        const response = await admin.graphql(SET_MUTATION, {
          variables: { metafields: [metafield] },
        });
        const body = await response.json();

        if (body.errors?.length) {
          return body.errors.map((error) => error.message).join(" ");
        }

        const userErrors = body.data?.metafieldsSet?.userErrors ?? [];
        return userErrors.length
          ? userErrors.map((error) => error.message).join(" ")
          : null;
      } catch (error) {
        return error?.message || "Unknown metafield write error.";
      }
    }),
  );

  const failures = results.filter(Boolean);

  if (failures.length === results.length) {
    console.error(`Product Ticker: both ${key} metafield writes failed`, failures);
    return failures[0];
  }

  if (failures.length) {
    // One owner rejected it. Not fatal, but worth seeing in the logs.
    console.warn(`Product Ticker: partial ${key} metafield write`, failures);
  }

  return null;
}
