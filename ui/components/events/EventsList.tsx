import { ComponentPropsWithoutRef } from "react";

import cn from "../../lib/cn";
import DetailsScrollIntoViewOnOpen from "../DetailsScrollIntoViewOnOpen";

export default function EventsList({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"ul">) {
  return (
    <ul
      role="list"
      className={cn(
        "mask-fade-y flex min-h-0 scroll-pb-16 flex-col overflow-y-auto rounded-sm pb-4 pt-6",
        className,
      )}
      {...props}
    >
      {children}
      <DetailsScrollIntoViewOnOpen name="events" />
    </ul>
  );
}
