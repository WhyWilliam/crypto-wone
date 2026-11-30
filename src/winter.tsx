import { memo, type CSSProperties } from "react";

const flakes = Array.from(
  { length: 72 },
  (_, index) =>
    ({
      left: ((index * 47 + 11) % 101) + "%",
      "--flake-size": 2 + (index % 4) * 0.8 + "px",
      "--desktop-flake-size": (index % 9 === 0 ? 12 : 3 + (index % 4) * 1.2) + "px",
      "--flake-rest": ((index * 31 + 16) % 96) + "%",
      animationDuration: 10 + ((index * 7) % 13) + "s",
      animationDelay: -((index * 11) % 29) + "s",
      "--snow-drift": ((index % 5) - 2) * 22 + "px",
      "--flake-opacity": 0.47 + (index % 4) * 0.11,
    }) as CSSProperties,
);

export const Snowfall = memo(function Snowfall() {
  return (
    <div className="winter-snow" aria-hidden="true">
      {flakes.map((style, index) => (
        <i key={index} style={style} className={index % 9 === 0 ? "snow-crystal" : undefined}>
          {index % 9 === 0 && <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35">
            <path d="M8 1v14M2 4.5l12 7m0-7-12 7M5.5 2.8 8 5l2.5-2.2m-5 10.4L8 11l2.5 2.2"/>
          </svg>}
        </i>
      ))}
    </div>
  );
});
