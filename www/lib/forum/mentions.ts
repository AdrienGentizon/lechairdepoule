const wordCharacter = "[\\p{L}\\p{N}_]";
const wordCharacterDotOrDash = "[\\p{L}\\p{N}_.-]";
const name = `${wordCharacterDotOrDash}*${wordCharacter}`;
const mentionPattern = new RegExp(`@(${name})`, "gu");

export function getMentionedPseudos(body: string) {
  return Array.from(body.matchAll(mentionPattern)).reduce(
    (acc: string[], curr) => {
      const maybeMention = curr.at(0);
      if (!maybeMention) return acc;
      return [
        ...acc.filter((mention) => mention !== maybeMention),
        maybeMention,
      ];
    },
    [],
  );
}

const isUserId = (maybeId: string) => /^\d{1,9}$/.test(maybeId);

export function getMaybeMentionedUserIds(bodies: string[]) {
  return getMentionedPseudos(bodies.join(" "))
    .map((mention) => mention.replace("@", ""))
    .filter(isUserId);
}

export function replaceMessageBodyMentionWIthUserId({
  mentionedUsers,
  body,
}: {
  mentionedUsers: { id: string; pseudo: string | null }[];
  body: string;
}) {
  return body.replace(mentionPattern, (raw, pseudo) => {
    const user = mentionedUsers.find((user) => user.pseudo === pseudo);
    return user ? `@${user.id}` : raw;
  });
}

export function replaceMessageBodyMentionWIthUserName({
  mentionedUsers,
  body,
}: {
  mentionedUsers: { id: string; pseudo: string | null }[];
  body: string;
}) {
  return body.replace(mentionPattern, (raw, id) => {
    const user = mentionedUsers.find((user) => user.id === id);
    return user?.pseudo ? `@${user.pseudo}` : raw;
  });
}
