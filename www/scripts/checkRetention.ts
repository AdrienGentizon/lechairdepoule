import {
  BANNED_USER_RETENTION_IN_YEARS,
  INACTIVE_ACCOUNT_RETENTION_IN_YEARS,
} from "@cdp/lib/legal/forum/cgu";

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
  const inactiveUsers = await sql<{ id: string; date: string }[]>`
    WITH user_activity AS (
      SELECT
        u.id,
        GREATEST(
          u.created_at,
          (SELECT MAX(s."updatedAt") FROM auth_sessions s WHERE s."userId" = u.auth_id),
          (SELECT MAX(m.created_at) FROM messages m WHERE m.user_id = u.id),
          (SELECT MAX(c.created_at) FROM conversations c WHERE c.created_by = u.id)
        ) AS last_activity_at
      FROM users u
      WHERE u.deleted_at IS NULL AND u.banned_at IS NULL
    )
    SELECT id::text, last_activity_at::text AS date
    FROM user_activity
    WHERE last_activity_at < NOW() - make_interval(years => ${INACTIVE_ACCOUNT_RETENTION_IN_YEARS})
    ORDER BY last_activity_at;`;

  const expiredBannedUsers = await sql<{ id: string; date: string }[]>`
    SELECT id::text, banned_at::text AS date
    FROM users
    WHERE
      deleted_at IS NULL
      AND banned_at < NOW() - make_interval(years => ${BANNED_USER_RETENTION_IN_YEARS})
    ORDER BY banned_at;`;

  report(
    `users inactive for more than ${INACTIVE_ACCOUNT_RETENTION_IN_YEARS} year(s)`,
    inactiveUsers,
  );
  report(
    `users banned for more than ${BANNED_USER_RETENTION_IN_YEARS} year(s)`,
    expiredBannedUsers,
  );

  await sql.end();
}

main();
