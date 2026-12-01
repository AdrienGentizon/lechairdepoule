import Markdown from "react-markdown";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import RainbowText from "@/components/RainbowText/RainbowText";
import YoutubeIframe from "@/components/YoutubeIframe/YoutubeIframe";
import getMJCPage from "@/queries/getMJCPage";
import getVideos from "@/queries/getVideos";

export const revalidate = 86400;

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
  const videos = await getVideos();

  return (
    <div>
      <div className="font-courier text-balance p-4 pb-8 text-center landscape:pb-16">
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
            <YoutubeIframe
              youtubeId={getYoutubeId(video.youtubeUrl)}
              title={video.title}
            />
            <h2 className="text-right text-xs text-purple-300">
              {video.title}
            </h2>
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
