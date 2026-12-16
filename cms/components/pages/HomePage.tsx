import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { SimpleOrganization } from "@cdp/lib/types";

import Main from "@/components/layout/Main";
import OrganizationsList from "@/components/organization/OrganizationsList";
import OrganizationsMap from "@/components/organization/OrganizationsMap";
import { t } from "@/lib/i18n";

const PARIS: [number, number] = [2.3522, 48.8566];

export default async function HomePage({
  simpleOrganizations,
  variant,
}: {
  simpleOrganizations: SimpleOrganization[];
  variant?: "public";
}) {
  const dictionary = await t(dictionaries);

  return (
    <Main className="relative grid grid-cols-1 grid-rows-[60dvh_max-content] gap-4 overflow-y-auto landscape:grid-cols-[2fr_1fr] landscape:grid-rows-1">
      <h1 className="sr-only">{dictionary.home_h1}</h1>
      <OrganizationsMap
        className="h-full w-full landscape:min-h-96"
        center={PARIS}
        zoom={11}
        organizations={simpleOrganizations}
      />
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
