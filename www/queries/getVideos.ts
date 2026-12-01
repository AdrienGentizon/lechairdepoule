import { fetchCollectionGraphQL } from "@/lib/contentful";

export type Video = {
  sys: { id: string };
  title: string;
  description: string | null;
  youtubeUrl: string;
};

const PAGE_SIZE = 100;

async function fetchVideosPage(skip: number) {
  const collection = (
    await fetchCollectionGraphQL<Video>(
      "videoCollection",
      `query {
      videoCollection(skip: ${skip}, limit: ${PAGE_SIZE}, order: [sys_firstPublishedAt_DESC, sys_id_ASC]) {
        total
        items {
          sys {
            id
          }
          title
          description
          youtubeUrl
        }
      }
    }`,
    )
  )?.data?.videoCollection;

  return {
    items: collection?.items ?? [],
    total: collection?.total ?? 0,
  };
}

function getRemainingSkips(total: number) {
  const remainingPageCount = Math.max(Math.ceil(total / PAGE_SIZE) - 1, 0);
  return Array.from(
    { length: remainingPageCount },
    (_, index) => (index + 1) * PAGE_SIZE,
  );
}

export default async function getVideos() {
  const firstPage = await fetchVideosPage(0);
  const remainingPages = await Promise.all(
    getRemainingSkips(firstPage.total).map(fetchVideosPage),
  );
  return [firstPage, ...remainingPages].flatMap((page) => page.items);
}
