import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";

import { ReactNode } from "react";

import Link from "next/link";

export default function PageHeader({
  heading,
  subHeading,
  children,
  navBack,
}: {
  heading: ReactNode;
  subHeading?: ReactNode;
  children?: ReactNode;
  navBack?: { href: string; label: string; landmarkLabel: string };
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="mr-auto flex items-center gap-4">
        {navBack && (
          <nav aria-label={navBack.landmarkLabel}>
            <Link href={navBack.href}>
              <ArrowLeftIcon size={24} aria-hidden />
              <span className="sr-only">{navBack.label}</span>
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
