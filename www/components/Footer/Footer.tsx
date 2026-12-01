import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto h-min w-full bg-black py-1 text-center sm:max-w-2xl">
      <p className="text-xs font-light">
        fabriqué par Brian
        <strong className="font-medium">&</strong>
        Nono
        <span className="px-2">{"|"}</span>
        <Link href="/legal" className="underline hover:text-purple-300">
          mentions légales
        </Link>
      </p>
    </footer>
  );
}
