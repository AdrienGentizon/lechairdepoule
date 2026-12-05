import imagesStorage from "@cdp/lib/image/imagesStorage";

import sql from "../db";
import { isConversationType } from "../types";
import { deletedUserPseudo } from "../wordings";

export default async function selectConversationFromId(conversationId: string) {
  return (
    await sql<
      {
        id: string;
        title: string;
        description: string | null;
        type: string;
        coverKey: string | null;
        coverWidth: string | null;
        coverHeight: string | null;
        isPinned: boolean;
        createdAt: string;
        updatedAt: string;
        deletedAt: string | null;
        reportedAt: string | null;
        userId: string;
        userPseudo: string | null;
        userBannedAt: string | null;
        userDeletedAt: string | null;
      }[]
    >`SELECT
        c.id::text,
        c.title,
        c.description,
        c.type,
        c.image_key AS "coverKey",
        c.image_width as "coverWidth",
        c.image_height as "coverHeight",
        c.is_pinned AS "isPinned",
        c.created_at::text AS "createdAt",
        c.updated_at::text AS "updatedAt",
        c.deleted_at::text AS "deletedAt",
        c.reported_at::text AS "reportedAt",
        u.id::text AS "userId",
        u.pseudo AS "userPseudo",
        u.banned_at::text AS "userBannedAt",
        u.deleted_at::text AS "userDeletedAt"
      FROM
        public.conversations c
        JOIN public.users u ON c.created_by = u.id
      WHERE
        c.id = ${conversationId}
        AND c.deleted_at IS NULL;`
  )
    .map(
      ({
        type,
        userId,
        userPseudo,
        userBannedAt,
        userDeletedAt,
        coverKey,
        coverWidth,
        coverHeight,
        ...conversation
      }) => ({
        ...conversation,
        type: isConversationType(type) ? type : "TOPIC",
        coverUrl: coverKey ? imagesStorage.toPublicUrl(coverKey) : null,
        coverWidth: coverWidth ? parseInt(coverWidth) : null,
        coverHeight: coverHeight ? parseInt(coverHeight) : null,
        createdBy: {
          id: userId,
          pseudo: userDeletedAt ? deletedUserPseudo : (userPseudo ?? ""),
          bannedAt: userBannedAt,
        },
      }),
    )
    .at(0);
}
