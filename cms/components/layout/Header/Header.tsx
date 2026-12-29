import { Suspense } from "react";

import Image from "next/image";
import Link from "next/link";

import UnsupportedBrowser from "@cdp/ui/UnsupportedBrowser";

import UserButton from "@/components/layout/Header/UserButton";
import AppSearch, { SearchTrigger } from "@/components/search/AppSearch";
import { getLocale } from "@/lib/i18n";
import AgendaPNG from "@/public/agenda.png";

export default async function Header() {
  const locale = await getLocale();

  return (
    <header className="relative flex w-full flex-col items-center justify-center p-2 landscape:py-4">
      <Link href={`/`}>
        <Image
          src={AgendaPNG}
          alt=""
          className="h-12 w-min object-contain"
          aria-hidden
        />
        <span className="sr-only">Agenda</span>
      </Link>
      <nav>
        <ul></ul>
      </nav>
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <Suspense fallback={<SearchTrigger />}>
          <AppSearch />
        </Suspense>
        <UserButton locale={locale} />
      </div>
      <UnsupportedBrowser locale={locale} />
    </header>
  );
}
