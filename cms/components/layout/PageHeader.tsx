import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";

import { ReactNode } from "react";

import Link from "next/link";

import cn from "@cdp/ui/cn";

export default function PageHeader({
  heading,
  subHeading,
  className,
  children,
  navBack,
}: {
  heading: ReactNode;
  subHeading?: ReactNode;
  className?: string;
  children?: ReactNode;
  navBack?: { href: string; navAriaLabel: string; linkAriaLabel: string };
}) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center",
        className,
      )}
    >
      <div className="mr-auto flex items-center gap-4">
        {navBack && (
          <nav aria-label={navBack.linkAriaLabel}>
            <Link href={navBack.href}>
              <ArrowLeftIcon size={24} aria-hidden />
              <span className="sr-only">{navBack.navAriaLabel}</span>
            </Link>
          </nav>
        )}
        <div>
          <h1 className="text-2xl font-thin uppercase">{heading}</h1>
          {subHeading}
        </div>
      </div>
      {children}
    </header>
  );
}
