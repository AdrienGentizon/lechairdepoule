import { User } from "./types";

type LoggableUser = Partial<User & { reportedBy: string | null }>;

const RGPD_COMPLIANT_KEYS = [
  "id",
  "role",
  "bannedAt",
  "reportedBy",
] satisfies (keyof LoggableUser)[];

export default function getLoggableUser(user?: LoggableUser) {
  if (!user) return { user: null };

  return RGPD_COMPLIANT_KEYS.reduce((acc: LoggableUser, key) => {
    if (!(key in user)) return acc;
    return { ...acc, [key]: user[key] };
  }, {});
}
