import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { SimpleOrganization } from "@cdp/lib/types";

import Main from "@/components/layout/Main";
import HomeView from "@/components/pages/home/HomeView";
import { t } from "@/lib/i18n";

export default async function HomePage({
  simpleOrganizations,
}: {
  simpleOrganizations: SimpleOrganization[];
}) {
  const dictionary = await t(dictionaries);

  return (
    <Main className="relative grid grid-cols-1 grid-rows-[50dvh_max-content] gap-4 overflow-y-auto landscape:grid-cols-[2fr_1fr] landscape:grid-rows-1">
      <h1 className="sr-only">{dictionary.home_h1}</h1>
      <HomeView organizations={simpleOrganizations} />
    </Main>
  );
}
