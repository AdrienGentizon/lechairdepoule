import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { SimpleOrganization } from "@cdp/lib/types";

import HomeCalendar from "@/components/event/HomeCalendar";
import Main from "@/components/layout/Main";
import OrganizationsList from "@/components/organization/OrganizationsList";
import { t } from "@/lib/i18n";

export default async function HomePage({
  simpleOrganizations,
  variant,
}: {
  simpleOrganizations: SimpleOrganization[];
  variant?: "public";
}) {
  const dictionary = await t(dictionaries);

  return (
    <Main className="relative grid grid-cols-1 grid-rows-[50dvh_max-content] gap-4 overflow-y-auto landscape:grid-cols-[2fr_1fr] landscape:grid-rows-1">
      <h1 className="sr-only">{dictionary.home_h1}</h1>
      <HomeCalendar className="h-full w-full landscape:min-h-96" />
      <section
        aria-labelledby="home-organizations-heading"
        className="flex min-h-0 flex-col landscape:relative landscape:overflow-y-auto"
      >
        <h2 id="home-organizations-heading" className="sr-only">
          {dictionary.home_organizations_heading}
        </h2>
        <OrganizationsList
          organizations={simpleOrganizations}
          searchLabel={dictionary.home_organizations_search}
          emptyMessage={dictionary.empty_array_message}
          createLabel={
            variant === "public"
              ? dictionary.home_organization_create_log_in
              : dictionary.home_organization_create
          }
        />
      </section>
    </Main>
  );
}
