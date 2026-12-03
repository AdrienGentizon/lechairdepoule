import { ElementType } from "react";

const DELAY_PER_CHAR_SECONDS = 0.05;

export default function RainbowText({
  text,
  as: Comp = "span",
  className,
}: {
  text: string;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Comp className={className}>
      <span aria-hidden>
        {[...text].map((char, index) => (
          <span
            key={index}
            className="animate-rainbow motion-reduce:animate-none"
            style={{ animationDelay: `${-index * DELAY_PER_CHAR_SECONDS}s` }}
          >
            {char === " " ? " " : char}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </Comp>
  );
}
