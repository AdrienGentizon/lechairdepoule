"use client";

import { ElementType, useId } from "react";

const DEFAULT_COLORS = [
  "#ff0000",
  "#ff8800",
  "#ffff00",
  "#00ff00",
  "#00ffff",
  "#0088ff",
  "#ff00ff",
];
const DURATION_SECONDS = 7;
const DELAY_PER_CHAR_SECONDS = 0.05;

export default function RainbowText({
  text,
  colors = DEFAULT_COLORS,
  as: Comp = "span",
  className,
}: {
  text: string;
  colors?: string[];
  as?: ElementType;
  className?: string;
}) {
  const animationName = `rainbow-text-${useId().replace(/:/g, "")}`;
  const steps = [...colors, colors[0]]
    .map((color, index) => {
      const percent = (index / colors.length) * 100;
      return `${percent}% { color: ${color}; }`;
    })
    .join(" ");

  return (
    <Comp className={className}>
      <style>{`@keyframes ${animationName} { ${steps} }`}</style>
      <span aria-hidden>
        {[...text].map((char, index) => (
          <span
            key={index}
            className="motion-reduce:animate-none!"
            style={{
              animation: `${animationName} ${DURATION_SECONDS}s linear infinite`,
              animationDelay: `${-index * DELAY_PER_CHAR_SECONDS}s`,
            }}
          >
            {char === " " ? " " : char}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </Comp>
  );
}
