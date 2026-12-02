import Image, { ImageProps } from "next/image";

import LogoPNG from "@/public/logo.png";

export default function LogoSite({
  ...props
}: Omit<ImageProps, "src" | "alt">) {
  return (
    <Image
      src={LogoPNG}
      alt=""
      priority
      className="mx-auto w-1/2 pb-2 pt-4"
      sizes="(max-width: 640px) 50dvw, 320px"
      {...props}
    />
  );
}
