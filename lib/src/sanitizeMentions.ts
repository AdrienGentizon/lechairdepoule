export default function sanitizeMentions(mentions: string[]) {
  return mentions
    .filter((mention) => /^@\d{1,9}$/.test(mention))
    .map((mention) => mention.replace("@", ""));
}
