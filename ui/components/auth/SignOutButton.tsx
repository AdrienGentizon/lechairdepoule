import { ReactNode } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/auth";
import { Locale } from "@cdp/lib/types";

import Button from "../Button";

export default function SignOutButton({
  locale,
  signOut,
  className,
  icon,
}: {
  locale: Locale;
  signOut: () => Promise<void>;
  className?: string;
  icon?: ReactNode;
}) {
  const dictionary = dictionaries[locale];

  return (
    <form action={signOut}>
      <Button type="submit" variant="danger" className={className}>
        {icon}
        {dictionary.sign_out}
      </Button>
    </form>
  );
}
