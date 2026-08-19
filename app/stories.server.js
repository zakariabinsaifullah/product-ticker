// Story Slider data layer.
//
// Videos are never uploaded through this app. The merchant attaches a video to a
// product in Shopify, and a story just points at one of that product's videos.
// That removes staged uploads, transcode polling, and file deletion entirely —
// and means the app only ever needs read_products.
//
// A story stores the product handle rather than a cached title or image, so the
// storefront always renders live product data via all_products[handle].

import { readAppData, writeAppMetafield } from "./appdata.server";

const STORIES_KEY = "stories";

async function gql(admin, query, variables) {
  const response = await admin.graphql(query, variables ? { variables } : undefined);
  const body = await response.json();

  if (body.errors?.length) {
    throw new Error(body.errors.map((error) => error.message).join(" "));
  }

  return body.data;
}

/**
 * Read the story list. Returns [] when nothing has been saved yet.
 */
export async function readStories(admin) {
  const owners = await readAppData(admin);
  const raw = owners.values[STORIES_KEY];

  if (!raw) {
    return { owners, stories: [] };
  }

  try {
    const parsed = JSON.parse(raw);
    return { owners, stories: Array.isArray(parsed) ? parsed : [] };
  } catch {
    // A corrupt value should not brick the page — start over rather than throw.
    console.error("Product Ticker: stories metafield was not valid JSON, resetting");
    return { owners, stories: [] };
  }
}

export async function writeStories(admin, owners, stories) {
  return writeAppMetafield(admin, owners, {
    key: STORIES_KEY,
    type: "json",
    value: JSON.stringify(stories),
  });
}

const PRODUCTS_BY_ID_QUERY = `#graphql
  query TickerStoryProducts($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product {
        id
        handle
        title
        featuredMedia {
          preview {
            image {
              url
            }
          }
        }
        media(first: 25) {
          nodes {
            ... on Video {
              id
              alt
              filename
              fileStatus
              sources {
                url
              }
            }
          }
        }
      }
    }
  }
`;

/**
 * Load each story's product along with the videos attached to it in Shopify.
 * Videos Shopify is still transcoding are included but flagged, so a merchant
 * who just added one can see it is coming rather than wonder why it is missing.
 */
export async function loadStoryProducts(admin, stories) {
  const ids = stories.map((story) => story.productId).filter(Boolean);

  if (!ids.length) {
    return {};
  }

  const data = await gql(admin, PRODUCTS_BY_ID_QUERY, { ids });
  const byId = {};

  for (const node of data?.nodes ?? []) {
    if (!node?.id) continue;

    // Non-video media come back as empty objects from the inline fragment.
    const videos = (node.media?.nodes ?? [])
      .filter((media) => media?.id)
      .map((media, index) => ({
        id: media.id,
        label: media.filename || media.alt || `Video ${index + 1}`,
        ready: media.fileStatus === "READY" && Boolean(media.sources?.length),
      }));

    byId[node.id] = {
      handle: node.handle,
      title: node.title,
      image: node.featuredMedia?.preview?.image?.url || null,
      // Numeric id drives the deep link into the product's media editor.
      adminId: node.id.split("/").pop(),
      videos,
    };
  }

  return byId;
}

const VIDEO_BY_ID_QUERY = `#graphql
  query TickerProductVideo($id: ID!) {
    node(id: $id) {
      ... on Video {
        id
        fileStatus
        sources {
          url
        }
        preview {
          image {
            url
          }
        }
      }
    }
  }
`;

/**
 * Resolve the playable URL for a product video. Read back from Shopify rather
 * than trusted from the browser.
 */
export async function resolveProductVideo(admin, videoId) {
  const data = await gql(admin, VIDEO_BY_ID_QUERY, { id: videoId });
  const node = data?.node;

  if (!node?.id) {
    throw new Error("That video could not be found.");
  }

  const url = node.sources?.[0]?.url;

  if (node.fileStatus !== "READY" || !url) {
    throw new Error("Shopify is still processing that video. Try again in a moment.");
  }

  return { url, poster: node.preview?.image?.url || null };
}

const LIBRARY_QUERY = `#graphql
  query TickerVideoLibrary($query: String) {
    files(first: 100, sortKey: CREATED_AT, reverse: true, query: $query) {
      nodes {
        ... on Video {
          id
          alt
          filename
          fileStatus
          sources {
            url
          }
          preview {
            image {
              url
            }
          }
        }
      }
    }
  }
`;

/**
 * Every video in the shop's Files, newest first, for the "Add video" picker.
 * Videos Shopify is still processing are returned too, flagged not-ready, so a
 * just-uploaded clip shows up greyed out rather than seeming to have vanished.
 * Falls back to an unfiltered fetch if the media_type filter is rejected.
 */
export async function loadLibraryVideos(admin) {
  async function fetchWith(query) {
    const data = await gql(admin, LIBRARY_QUERY, { query });
    return (data?.files?.nodes ?? [])
      .filter((node) => node?.id)
      .map((node) => ({
        id: node.id,
        label: node.filename || node.alt || "Untitled video",
        thumbnail: node.preview?.image?.url || null,
        ready: node.fileStatus === "READY" && Boolean(node.sources?.length),
      }));
  }

  try {
    return await fetchWith("media_type:VIDEO");
  } catch {
    try {
      return await fetchWith(null);
    } catch (error) {
      console.error("Product Ticker: could not read the Files library", error);
      return [];
    }
  }
}
