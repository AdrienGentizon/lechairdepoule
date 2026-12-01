import type { Metadata } from "next";

import wwwCgu from "@cdp/lib/legal/www/cgu";
import MarkdownRenderer from "@cdp/ui/MarkdownRenderer";

export const metadata: Metadata = {
  title: "Mentions légales et conditions générales d'utilisation",
  description:
    "Mentions légales, protection des données personnelles et conditions générales d'utilisation du forum du Chair de poule.",
  alternates: { canonical: "/legal" },
};

export default function LegalPage() {
  return (
    <div>
      <MarkdownRenderer content={wwwCgu} className="p-2" />
    </div>
  );
}
