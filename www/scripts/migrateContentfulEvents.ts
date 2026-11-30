import { fetchCollectionGraphQL } from "@/lib/contentful";
import sql from "@/lib/db";
import insertContentfulEvent from "@/lib/events/insertContentfulEvent";
import selectMigratedContentfulIds from "@/lib/events/selectMigratedContentfulIds";

const PAGE_SIZE = 100;
const PAUSE_BETWEEN_INSERTS_IN_MS = 500;
const LIMIT = process.argv[2] ? Number(process.argv[2]) : Infinity;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchContentfulEventsPage(skip: number) {
  const response = await fetchCollectionGraphQL<{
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
      eventCollection(skip: ${skip}, limit: ${PAGE_SIZE}, order: date_ASC) {
        total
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
  );
  const page = response?.data?.eventCollection;
  if (!page) throw new Error(`contentful fetch failed at skip ${skip}`);
  return page;
}

async function main() {
  const contentfulEvents = [];
  let total = Infinity;
  while (contentfulEvents.length < total) {
    const page = await fetchContentfulEventsPage(contentfulEvents.length);
    total = page.total;
    contentfulEvents.push(...page.items);
    if (page.items.length === 0) break;
  }

  const migratedIds = await selectMigratedContentfulIds(
    contentfulEvents.map(({ sys }) => sys.id),
  );
  const eventsToMigrate = contentfulEvents
    .filter(({ sys }) => !migratedIds.includes(sys.id))
    .slice(0, LIMIT);

  console.log(
    `${contentfulEvents.length} contentful events, ${eventsToMigrate.length} to migrate`,
  );

  let failedCount = 0;

  for (const contentfulEvent of eventsToMigrate) {
    const result = await insertContentfulEvent(contentfulEvent);
    if (result.success) {
      console.log(`ok     ${contentfulEvent.sys.id} -> ${result.data.id}`);
    } else {
      failedCount++;
      console.error(`failed ${contentfulEvent.sys.id} ${result.error}`);
    }
    await wait(PAUSE_BETWEEN_INSERTS_IN_MS);
  }

  console.log(
    `done: ${eventsToMigrate.length - failedCount} migrated, ${failedCount} failed`,
  );

  await sql.end();
}

main();
