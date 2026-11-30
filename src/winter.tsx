import { memo, type CSSProperties } from "react";

const flakes = Array.from(
  { length: 48 },
  (_, index) =>
    ({
      left: ((index * 47 + 11) % 101) + "%",
      "--flake-size": 1 + (index % 4) * 0.65 + "px",
      "--flake-rest": ((index * 31 + 16) % 96) + "%",
      animationDuration: 10 + ((index * 7) % 13) + "s",
      animationDelay: -((index * 11) % 29) + "s",
      "--snow-drift": ((index % 5) - 2) * 22 + "px",
      "--flake-opacity": 0.19 + (index % 4) * 0.095,
    }) as CSSProperties,
);

export const Snowfall = memo(function Snowfall() {
  return (
    <div className="winter-snow" aria-hidden="true">
      {flakes.map((style, index) => (
        <i key={index} style={style} />
      ))}
    </div>
  );
});
