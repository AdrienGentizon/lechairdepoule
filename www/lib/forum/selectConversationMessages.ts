import sql from "../db";
import { deletedUserPseudo, reportedMessageBodyReplacement } from "../wordings";

export default async function selectConversationMessages(
  conversationId: string,
  offset = 0,
  limit = 100,
) {
  return (
    await sql<
      {
        id: string;
        body: string;
        createdAt: string;
        updatedAt: string | null;
        reportedAt: string | null;
        userId: string;
        conversationId: string | null;
        parentMessageId: string | null;
        userPseudo: string | null;
        userBannedAt: string | null;
        userDeletedAt: string | null;
      }[]
    >`
    SELECT
      m.id::text,
      m.body,
      m.created_at::text as "createdAt",
      m.updated_at::text as "updatedAt",
      m.reported_at::text as "reportedAt",
      m.reported_by::text as "reportedBy",
      m.user_id::text as "userId",
      m.conversation_id::text as "conversationId",
      m.parent_message_id::text as "parentMessageId",
      u.pseudo as "userPseudo",
      u.banned_at::text as "userBannedAt",
      u.deleted_at::text as "userDeletedAt"
    FROM
      public.messages m,
      public.users u
    WHERE
      conversation_id = ${conversationId}
      AND m.user_id = u.id
    ORDER BY
      m.created_at DESC
    OFFSET ${offset}
    LIMIT ${limit};`
  ).map(({ userBannedAt, userDeletedAt, userPseudo, userId, ...message }) => {
    const pseudo = userDeletedAt ? deletedUserPseudo : (userPseudo ?? "");
    if (message.reportedAt || userBannedAt) {
      return {
        ...message,
        body: reportedMessageBodyReplacement,
        user: { id: userId, pseudo, bannedAt: userBannedAt },
      };
    }
    return {
      ...message,
      user: { id: userId, pseudo, bannedAt: userBannedAt },
    };
  });
}
