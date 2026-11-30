import type { Metadata } from "next";

import forumCgu from "@cdp/lib/legal/forum/cgu";

import MarkdownRenderer from "@/components/MarkDownRenderer/MarkDownRenderer";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation",
  description: "Conditions générales d'utilisation du forum du Chair de poule.",
  alternates: { canonical: "/forum/cgu" },
};

export default function TermsOfServicePage() {
  return (
    <div>
      <MarkdownRenderer content={forumCgu} className="p-2" />
    </div>
  );
}
