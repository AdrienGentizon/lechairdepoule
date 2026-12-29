"use client";

import { ComponentProps } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const pathname = usePathname();
  const [hrefPathname] = href.split("?");
  const active =
    pathname === hrefPathname || pathname.startsWith(`${hrefPathname}/`);

  return (
    <Link {...props} href={href} aria-current={active ? "page" : undefined} />
  );
}
