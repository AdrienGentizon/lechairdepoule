import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import SignInForm from "@cdp/ui/auth/SignInForm";

import sendOTPToEmail from "@/actions/auth/sendOTPToEmail";
import signInWithOTP from "@/actions/auth/signInWithOTP";
import { getLocale, t } from "@/lib/i18n";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { returnTo } = await searchParams;
  const locale = await getLocale();
  const dictionary = await t(dictionaries);

  return (
    <main
      id="main"
      className="grid w-full grid-cols-1 grid-rows-[auto_1fr] place-items-center"
    >
      <h1 className="py-4 text-2xl font-thin uppercase">
        {dictionary.log_in_h1}
      </h1>
      <SignInForm
        locale={locale}
        sendOTPToEmail={sendOTPToEmail}
        signInWithOTP={async (inputs) => {
          "use server";
          return signInWithOTP(inputs, { returnTo });
        }}
        className="h-full w-full max-w-sm justify-center"
      />
    </main>
  );
}
