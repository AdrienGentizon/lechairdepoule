import { FilmStripIcon } from "@phosphor-icons/react/ssr";

import Markdown from "react-markdown";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import RainbowText from "@/components/RainbowText/RainbowText";
import YoutubeIframe from "@/components/YoutubeIframe/YoutubeIframe";
import getMJCPage from "@/queries/getMJCPage";

export const revalidate = 86400;

const FILM_FRAME_COUNT = 40;

export const metadata: Metadata = {
  title: "La M.J.C.",
  alternates: { canonical: "/mjc" },
};

function getYoutubeId(youtubeUrl: string) {
  const url = new URL(youtubeUrl);
  return url.searchParams.get("v") ?? url.pathname.split("/").pop() ?? "";
}

export default async function MJCPage() {
  const mjcPage = await getMJCPage();
  if (!mjcPage) return notFound();
  const videos = mjcPage.videosCollection.items.filter(
    (video) => video !== null,
  );

  return (
    <div>
      <div className="font-courier text-balance p-4 pt-10 text-center">
        <RainbowText
          as="h1"
          text={mjcPage.welcomeTitle}
          className="pb-4 text-center text-xl font-semibold uppercase landscape:leading-loose"
        />
        <Markdown>{mjcPage.welcomeMessage}</Markdown>
      </div>
      <ul className="flex flex-col gap-32 p-4 pb-16">
        {videos.map((video) => (
          <li key={video.sys.id} className="flex w-full flex-col gap-2">
            <div className="relative flex min-h-16 items-center justify-center overflow-hidden">
              <div className="animate-travel absolute left-0 hidden w-max motion-reduce:animate-none landscape:flex">
                {Array.from({ length: FILM_FRAME_COUNT }, (_, index) => (
                  <FilmStripIcon
                    key={index}
                    size={32}
                    weight="thin"
                    className="-mx-1 shrink-0 text-neutral-600"
                    aria-hidden
                  />
                ))}
              </div>
              <span className="relative bg-black text-center text-lg font-medium uppercase text-pink-500 shadow-[0_0_4px_1px_black] landscape:px-3 landscape:text-xl">
                <h2 className="animate-rainbow text-pretty motion-reduce:animate-none">
                  {video.title}
                </h2>
              </span>
            </div>
            <YoutubeIframe
              youtubeId={getYoutubeId(video.youtubeUrl)}
              title={video.title}
            />
            {video.description && (
              <p className="font-courier whitespace-pre-line text-sm text-neutral-200">
                {video.description}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
