import { fetchCollectionGraphQL } from "@/lib/contentful";

export default async function getContentfulEvent(id: string) {
  return (
    await fetchCollectionGraphQL<{
      sys: { id: string; firstPublishedAt: string; publishedAt: string };
      title: string;
      shortDescription: string | null;
      message: string;
      date: string;
      invitationOnly: boolean | null;
      soldOut: boolean | null;
      atPeinePerdue: boolean | null;
      picture: { url: string; width: number; height: number } | null;
    }>(
      "eventCollection",
      `query {
        eventCollection(where: { sys: { id: "${id}" } }, limit: 1) {
          items {
            sys { id firstPublishedAt publishedAt }
            title
            shortDescription
            message
            date
            invitationOnly
            soldOut
            atPeinePerdue
            picture { url width height }
          }
        }
      }`,
    )
  )?.data?.eventCollection.items.at(0);
}
