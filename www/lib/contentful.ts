import { ContentfulClientApi, createClient } from "contentful";

import env from "./env";
import { CacheKey } from "./types";

let client: undefined | ContentfulClientApi<undefined> = undefined;

export default function contentful() {
  if (!client) {
    client = createClient({
      space: env().CONTENTFUL_SPACE_ID,
      environment: env().CONTENTFUL_ENVIRONMENT,
      accessToken: env().CONTENTFUL_DELIVERY_API_KEY,
    });
  }
  return client;
}

type EntryTag = "contact" | "randomBackground" | "mjc";
type CollectionTag =
  | "eventCollection"
  | "itemCollection"
  | "albumCoverCollection"
  | "videoCollection";

type CollectionData<K extends CollectionTag, T = unknown> = {
  data?: Record<
    K,
    {
      items: T[];
      total: number;
    }
  >;
};

type EntryData<K extends EntryTag, T = unknown> = {
  data?: Record<K, T>;
};

export async function fetchCollectionGraphQL<T>(
  tag: CollectionTag,
  query: string,
  revalidate?: number,
) {
  try {
    const response = await fetch(
      `https://graphql.contentful.com/content/v1/spaces/${process.env.CONTENTFUL_SPACE_ID}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${env().CONTENTFUL_DELIVERY_API_KEY}`,
        },
        body: JSON.stringify({ query }),
        next: { tags: ["contentful" satisfies CacheKey], revalidate },
      },
    );
    return response.json() as Promise<CollectionData<typeof tag, T>>;
  } catch (error) {
    console.error(
      "[ERROR:CONTENTFUL]",
      (error as Error)?.message ?? "unknown error",
    );
    return undefined;
  }
}

export async function fetchEntryGraphQL<T>(tag: EntryTag, query: string) {
  try {
    const response = await fetch(
      `https://graphql.contentful.com/content/v1/spaces/${process.env.CONTENTFUL_SPACE_ID}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${env().CONTENTFUL_DELIVERY_API_KEY}`,
        },
        body: JSON.stringify({ query }),
        next: { tags: ["contentful" satisfies CacheKey] },
      },
    );
    return response.json() as Promise<EntryData<typeof tag, T>>;
  } catch (error) {
    console.error(
      "[ERROR:CONTENTFUL]",
      (error as Error)?.message ?? "unknown error",
    );
    return undefined;
  }
}
