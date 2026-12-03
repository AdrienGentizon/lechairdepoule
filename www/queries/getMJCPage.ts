import { fetchEntryGraphQL } from "@/lib/contentful";

export type MJCPage = {
  sys: { id: string };
  welcomeTitle: string;
  welcomeMessage: string;
  videosCollection: {
    items: ({
      sys: { id: string };
      title: string;
      description: string | null;
      youtubeUrl: string;
    } | null)[];
  };
};

const ID = "4W8hE0Oc1N0lZB4DbTm7d4";

export default async function getMJCPage() {
  return (
    await fetchEntryGraphQL<MJCPage>(
      "mjc",
      `query {
      mjc(id: "${ID}") {
      sys {
        id
        }
      welcomeTitle
      welcomeMessage
      videosCollection(limit: 100) {
        items {
          sys {
            id
          }
          title
          description
          youtubeUrl
        }
      }
      }
    }`,
    )
  )?.data?.mjc;
}
