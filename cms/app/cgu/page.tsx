import type { Metadata } from "next";

import cmsCgu from "@cdp/lib/legal/cms/cgu";
import MarkdownRenderer from "@cdp/ui/MarkdownRenderer";

import Main from "@/components/layout/Main";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation",
  description: "Conditions générales d'utilisation de l'Agenda.",
};

export default function CguPage() {
  return (
    <Main lang="fr" className="relative max-w-3xl overflow-y-auto">
      <MarkdownRenderer content={cmsCgu} />
    </Main>
  );
}
