import sql from "@/lib/db";

function report(label: string, rows: { id: string; date: string }[]) {
  if (rows.length === 0) {
    console.log(`✓ ${label}: nothing to do`);
    return;
  }
  console.log(`⚠ ${label}: ${rows.length}`);
  for (const row of rows) console.log(`  - #${row.id} (${row.date})`);
}

async function main() {
  const reportedMessages = await sql<{ id: string; date: string }[]>`
    SELECT id::text, reported_at::text AS date
    FROM messages
    WHERE reported_at IS NOT NULL AND deleted_at IS NULL
    ORDER BY reported_at;`;

  const reportedConversations = await sql<{ id: string; date: string }[]>`
    SELECT id::text, reported_at::text AS date
    FROM conversations
    WHERE reported_at IS NOT NULL AND deleted_at IS NULL
    ORDER BY reported_at;`;

  const pendingBanAppeals = await sql<{ id: string; date: string }[]>`
    SELECT id::text, created_at::text AS date
    FROM ban_appeals
    WHERE reviewed_at IS NULL
    ORDER BY created_at;`;

  const pendingUserReports = await sql<{ id: string; date: string }[]>`
    SELECT id::text, created_at::text AS date
    FROM user_reports
    WHERE reviewed_at IS NULL
    ORDER BY created_at;`;

  report("reported messages", reportedMessages);
  report("reported conversations", reportedConversations);
  report("pending ban appeals", pendingBanAppeals);
  report("pending user reports", pendingUserReports);

  await sql.end();
}

main();
