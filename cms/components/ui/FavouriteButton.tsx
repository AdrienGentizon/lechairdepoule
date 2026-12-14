import { HeartIcon } from "@phosphor-icons/react";

import { ComponentProps } from "react";

import cn from "@cdp/ui/cn";

export default function FavouriteButton({
  className,
  ...props
}: ComponentProps<"input">) {
  return (
    <div className={cn("group", className)}>
      <label className="relative block">
        <HeartIcon
          size={18}
          weight="fill"
          strokeWidth={16}
          className={cn(
            "fill-pink-100 stroke-pink-400 group-hover:scale-125 group-hover:fill-pink-300 group-hover:stroke-pink-400",
            "group-has-checked:fill-pink-500 group-has-checked:stroke-pink-600",
            "group-has-active:fill-pink-600 group-has-active:stroke-pink-600 group-has-active:scale-150",
            "transition-[colors_scale]",
          )}
          aria-hidden
        />

        <input
          type="checkbox"
          className="absolute inset-0 cursor-pointer opacity-0"
          {...props}
        />
      </label>
    </div>
  );
}
