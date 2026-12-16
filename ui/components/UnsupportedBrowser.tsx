import { SmileyXEyesIcon, XIcon } from "@phosphor-icons/react/dist/ssr";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import type { Locale } from "@cdp/lib/types";

import InlineScript from "./InlineScript";

const SHOW_IF_UNSUPPORTED_SCRIPT = `var warning = document.getElementById("unsupported-browser");
document.getElementById("unsupported-browser-dismiss").onclick = function () {
  warning.hidden = true;
};
try {
  new Function("class A { static {} }");
} catch (error) {
  warning.hidden = false;
}`;

export default function UnsupportedBrowser({ locale }: { locale: Locale }) {
  const dictionary = dictionaries[locale];

  return (
    <>
      <noscript className="flex items-center justify-center text-center align-middle text-sm font-medium text-purple-300">
        {dictionary.noscript_message}
      </noscript>
      <div
        id="unsupported-browser"
        role="alert"
        hidden
        className="font-courier relative flex flex-col items-center justify-center gap-4 rounded border border-neutral-700 bg-neutral-950 px-16 py-8 text-center text-sm font-medium"
      >
        <button
          id="unsupported-browser-dismiss"
          type="button"
          aria-label={dictionary.unsupported_browser_dismiss}
          className="absolute right-2 top-2 cursor-pointer p-2"
        >
          <XIcon size={20} aria-hidden />
        </button>
        <SmileyXEyesIcon
          size={64}
          className="animate-rainbow shrink-0 motion-reduce:animate-none"
          aria-hidden
        />
        <p className="wrap-break-word text-balance">
          {dictionary.unsupported_browser_message}
        </p>
      </div>
      <InlineScript html={SHOW_IF_UNSUPPORTED_SCRIPT} />
    </>
  );
}
