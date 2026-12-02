import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import AgendaPNG from "@/public/agenda.png";
import ContactPNG from "@/public/contact.png";
import ForumPNG from "@/public/forum.png";
import HorsLesMursPNG from "@/public/hors-les-murs.png";
import MJCPNG from "@/public/mjc.png";
import PochetteDeLaSemainePNG from "@/public/pochette-de-la-semaine.png";

import LogoSite from "../png/LogoSite";
import HeaderClientLogic from "./HeaderClientLogic";

function Title() {
  return (
    <Link href={`/`}>
      <LogoSite aria-hidden />
      <span className="sr-only">Accueil</span>
    </Link>
  );
}

const navItems = [
  { href: "/", src: AgendaPNG, alt: "Agenda", "data-nav-link-overlay": "/" },
  {
    href: "/contact",
    src: ContactPNG,
    alt: "Contact",
    "data-nav-link-overlay": "/contact",
  },
  {
    href: "/forum",
    src: ForumPNG,
    alt: "Forum",
    "data-nav-link-overlay": "/forum",
  },
  {
    href: "/agenda",
    src: HorsLesMursPNG,
    alt: "Hors les murs",
    "data-nav-link-overlay": "/agenda",
  },
  {
    href: "/mjc",
    src: MJCPNG,
    alt: "La M.J.C.",
    "data-nav-link-overlay": "/mjc",
  },
  {
    href: "/album-covers",
    src: PochetteDeLaSemainePNG,
    alt: "La pochette de la semaine",
    "data-nav-link-overlay": "/album-covers",
  },
];

export default function Header({ variant }: { variant?: "relative" }) {
  return (
    <header
      className={cn(
        "max-w-dvw z-20 w-full bg-black sm:max-w-2xl",
        variant === "relative" && "relative",
      )}
    >
      <Link href={`/`} className="block">
        <LogoSite aria-hidden />
        <span className="sr-only">Accueil</span>
      </Link>
      <HeaderClientLogic />
      <nav
        aria-labelledby="nav-main-label"
        className="relative overflow-x-auto py-4"
      >
        <span id="nav-main-label" className="sr-only">
          Navigation principale
        </span>
        <ul className="mx-auto grid w-fit auto-cols-max grid-flow-col items-center gap-4 px-4 text-sm font-light uppercase">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block">
                <div className="relative">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    className="h-8 w-auto object-contain"
                    aria-hidden
                  />
                  <div
                    data-nav-link-overlay={item["data-nav-link-overlay"]}
                    className="absolute inset-0 hidden bg-purple-300 mix-blend-multiply"
                  />
                </div>
                <span className="sr-only">{item.alt}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

Header.Title = Title;
