import imagesStorage from "@cdp/lib/image/imagesStorage";
import { BANNED_USER_RETENTION_IN_YEARS } from "@cdp/lib/legal/www/cgu";

import sql from "@/lib/db";

const userId = process.argv[2];
const isConfirmed = process.argv.includes("--confirm");

async function selectUser(id: string) {
  return (
    await sql<
      {
        id: string;
        email: string;
        authId: string;
        bannedAt: string | null;
        deletedAt: string | null;
        isBanExpired: boolean;
      }[]
    >`
    SELECT
      id::text,
      email,
      auth_id,
      banned_at::text,
      deleted_at::text,
      COALESCE(banned_at < NOW() - make_interval(years => ${BANNED_USER_RETENTION_IN_YEARS}), false) AS is_ban_expired
    FROM users
    WHERE id = ${id};`
  ).at(0);
}

async function selectOwnedOrganizations(id: string) {
  return sql<{ id: string; name: string; memberCount: number }[]>`
    SELECT
      o.id::text,
      o.name,
      (
        SELECT COUNT(*)::int FROM organization_members m
        WHERE m.organization_id = o.id AND m.deleted_at IS NULL
      ) AS member_count
    FROM organizations o
    WHERE o.managed_by = ${id} AND o.deleted_at IS NULL;`;
}

async function selectCounts(user: {
  id: string;
  email: string;
  authId: string;
}) {
  return (
    await sql<{ sessions: number; otps: number; memberships: number }[]>`
    SELECT
      (SELECT COUNT(*)::int FROM auth_sessions WHERE "userId" = ${user.authId}) AS sessions,
      (
        SELECT COUNT(*)::int FROM auth_verifications
        WHERE right(identifier, length(${user.email}) + 5) = '-otp-' || ${user.email}
      ) AS otps,
      (
        SELECT COUNT(*)::int FROM organization_members
        WHERE user_id = ${user.id} AND deleted_at IS NULL
      ) AS memberships;`
  ).at(0);
}

async function anonymizeUser(user: {
  id: string;
  email: string;
  authId: string;
}) {
  const profile = await sql.begin(async (tx) => {
    const deletedProfile = (
      await tx<{ imageStorageKey: string | null }[]>`
      DELETE FROM user_profiles
      WHERE user_id = ${user.id}
      RETURNING image_storage_key;`
    ).at(0);

    await tx`
      UPDATE users
      SET
        email = ${`deleted-${user.id}@deleted.invalid`},
        auth_id = ${`deleted-${user.id}`},
        pseudo = NULL,
        slug = NULL,
        deleted_at = NOW()
      WHERE id = ${user.id};`;

    await tx`
      DELETE FROM auth_verifications
      WHERE right(identifier, length(${user.email}) + 5) = '-otp-' || ${user.email};`;

    await tx`DELETE FROM auth_users WHERE id = ${user.authId};`;

    await tx`
      UPDATE organization_members
      SET deleted_at = NOW(), updated_at = NOW()
      WHERE user_id = ${user.id} AND deleted_at IS NULL;`;

    return deletedProfile;
  });

  if (profile?.imageStorageKey) {
    await imagesStorage.deleteObject({ key: profile.imageStorageKey });
  }
}

async function main() {
  if (!userId) {
    console.log("usage: scripts/anonymizeUser.ts <userId> [--confirm]");
    return;
  }

  const user = await selectUser(userId);
  if (!user) {
    console.log(`✗ user #${userId} not found`);
    return;
  }
  if (user.deletedAt) {
    console.log(`✗ user #${userId} already anonymized on ${user.deletedAt}`);
    return;
  }
  if (user.bannedAt && !user.isBanExpired) {
    console.log(
      `✗ user #${userId} banned on ${user.bannedAt}, must be kept ${BANNED_USER_RETENTION_IN_YEARS} year(s)`,
    );
    return;
  }

  const ownedOrganizations = await selectOwnedOrganizations(userId);
  if (ownedOrganizations.length > 0) {
    console.log(
      `✗ user #${userId} still manages organizations, transfer or delete them first:`,
    );
    for (const organization of ownedOrganizations) {
      console.log(
        `  - #${organization.id} ${organization.name} (${organization.memberCount} member(s))`,
      );
    }
    return;
  }

  const counts = await selectCounts(user);
  console.log(`user #${userId} will be anonymized:`);
  console.log(`  - email, pseudo and auth id replaced`);
  console.log(`  - profile page and its image deleted`);
  console.log(`  - ${counts?.sessions ?? 0} session(s) deleted`);
  console.log(`  - ${counts?.otps ?? 0} pending OTP(s) deleted`);
  console.log(`  - ${counts?.memberships ?? 0} membership(s) removed`);
  console.log(
    `  - messages and conversations kept as « utilisateur supprimé »`,
  );

  if (!isConfirmed) {
    console.log("dry run, add --confirm to apply");
    return;
  }

  await anonymizeUser(user);
  console.log(`✓ user #${userId} anonymized`);
}

main().finally(() => sql.end());
