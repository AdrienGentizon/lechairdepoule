import { SmileyXEyesIcon } from "@phosphor-icons/react/dist/ssr";

import Link from "next/link";

export default function NotFound({
  dictionary,
}: {
  dictionary: {
    not_found_h1: string;
    not_found_message: string;
    not_found_back_home: string;
  };
}) {
  return (
    <>
      <SmileyXEyesIcon
        size={64}
        className="animate-rainbow -mt-32 motion-reduce:animate-none"
        aria-hidden
      />
      <h1 className="text-2xl font-thin uppercase">
        {dictionary.not_found_h1}
      </h1>
      <p className="font-light">{dictionary.not_found_message}</p>
      <Link href="/" className="animate-rainbow">
        {dictionary.not_found_back_home}
      </Link>
    </>
  );
}
