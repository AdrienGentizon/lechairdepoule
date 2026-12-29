import { Analytics } from "@vercel/analytics/next";

import type { Metadata } from "next";
import { Courier_Prime, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import FloatingButtons from "@cdp/ui/FloatingButtons";

import OnboardingDialog from "@/components/auth/OnboardingDialog";
import ReactQueryProvider from "@/components/contexts/ReactQueryProvider";
import LocaleProvider from "@/components/i18n/LocaleProvider";
import Header from "@/components/layout/Header/Header";
import Main from "@/components/layout/Main";
import UserReportButton from "@/components/userReport/UserReportButton";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import { getLocale, t } from "@/lib/i18n";
import selectUserOrganizations from "@/lib/organization/selectUserOrganizations";

import "./globals.css";

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-family-body",
});

const courier = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-family-courier",
});

const snug = localFont({
  src: "./fonts/snug.woff2",
  weight: "400",
  variable: "--font-family-snug",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lechairdepoule.fr"),
  title: "Orgas - Le Chair de poule",
  description: "Créez et partagez vos événements avec les fins connaisseurs.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const dictionary = await t(dictionaries);
  const user = await getAuthenticatedUser();
  const organizations = user
    ? await selectUserOrganizations({ userId: user.id })
    : [];

  return (
    <html lang={locale}>
      <body
        className={`${body.variable} ${courier.variable} ${snug.variable} dark overflow-x-hidden antialiased`}
      >
        <div className="relative isolate grid h-dvh grid-cols-1 grid-rows-[auto_1fr] justify-items-center portrait:w-dvw">
          <NuqsAdapter>
            <LocaleProvider locale={locale}>
              <ReactQueryProvider key={user?.id ?? "anonymous"}>
                <a
                  href={`#${Main.ID}`}
                  className="bg-foreground text-background sr-only absolute left-2 top-2 focus:not-sr-only focus:absolute focus:px-2"
                >
                  {dictionary.root_skip_content}
                </a>
                <Header user={user ? { ...user, organizations } : undefined} />
                {children}
                <FloatingButtons secondary={<UserReportButton />} />
                <OnboardingDialog />
              </ReactQueryProvider>
            </LocaleProvider>
          </NuqsAdapter>
        </div>
      </body>
      <Analytics />
    </html>
  );
}
