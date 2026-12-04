import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import NotFound from "@cdp/ui/NotFound";

import Main from "@/components/layout/Main";
import { t } from "@/lib/i18n";

export default async function NotFoundPage() {
  const dictionary = await t(dictionaries);

  return (
    <Main className="items-center justify-center">
      <NotFound dictionary={dictionary} />
    </Main>
  );
}
