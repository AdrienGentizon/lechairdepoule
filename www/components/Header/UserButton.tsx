"use client";

import Link from "next/link";

import SharedUserButton, { UserIcon } from "@cdp/ui/auth/UserButton";
import UserNotifications from "@cdp/ui/auth/UserNotifications";

import useMe from "@/lib/auth/useMe";
import useUserNotifications from "@/lib/forum/useUserNotifications";

export default function UserButton() {
  const { me, isFetching, error } = useMe();
  const { unread } = useUserNotifications();

  return (
    <SharedUserButton
      locale="fr"
      me={me}
      isFetching={isFetching}
      error={error}
      renderProfile={({ className, label, children }) => (
        <Link href="/profile" className={className}>
          {children}
          <span className="sr-only">{label}</span>
        </Link>
      )}
    >
      <UserNotifications locale="fr" unread={unread}>
        <UserIcon />
      </UserNotifications>
    </SharedUserButton>
  );
}
