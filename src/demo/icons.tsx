import type { CSSProperties } from "react";

// One 24px grid keeps navigation and in-content symbols optically consistent.
const paths = {
  moon: "M20.5 14.4A9 9 0 0 1 9.6 3.5a9.1 9.1 0 1 0 10.9 10.9Z",
  home: "m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9",
  business: "M3 21h18V9l-6 4V8l-6 4V4H3v17ZM7 17h1m4 0h1m4 0h1",
  world: "m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16",
  catalog: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  profile:
    "M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM3.5 21a8.5 8.5 0 0 1 17 0",
  briefcase:
    "M4 7h16a1 1 0 0 1 1 1v12H3V8a1 1 0 0 1 1-1ZM8 7V3h8v4M3 12c6 4 12 4 18 0m-9 0v4",
  market:
    "M3 9h18l-2-6H5L3 9Zm0 0v3a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9M5 15v6h14v-6m-9 6v-5h4v5",
  box: "m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5M3 7l9 5v10M7.5 4.5l9 5",
  contract: "M8 3H4v19h16V3h-4M8 2h8v4H8zM8 11h8m-8 4h8m-8 4h4",
  truck:
    "M2 5h12v13H2V5Zm12 5h4l4 4v4h-8V10ZM8 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  people:
    "M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21a8 8 0 0 1 16 0M18 3a4 4 0 0 1 0 8m1 4a6 6 0 0 1 3 6",
  chat: "M21 11a9 9 0 0 1-9 9H8l-6 3 2-6a9 9 0 1 1 17-6Z",
  settings:
    "m9 2-1 3-3 1-3 3 2 3-1 3 2 3 3 1 1 3h6l1-3 3-1 2-3-1-3 2-3-3-3-3-1-1-3H9Zm7 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  calendar:
    "M3 5h18v16H3V5Zm4-3v6m10-6v6M3 11h18m-14 4h1m3 0h1m3 0h1m-10 3h1m3 0h1",
  back: "m14 5-7 7 7 7",
  chevron: "m9 5 7 7-7 7",
  down: "m6 9 6 6 6-6",
  plus: "M12 5v14M5 12h14",
  close: "m6 6 12 12M6 18 18 6",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  filter: "M3 6h18M3 12h18M3 18h18M7 3v6m10 0v6M9 15v6",
  check: "m5 12 4 4L19 6",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-1v6m0-11v1",
  bell: "M5 17h14l-2-4V9a5 5 0 0 0-10 0v4l-2 4Zm5 3a2 2 0 0 0 4 0M12 2v2",
  chart: "M4 20V10m8 10V4m8 16V8",
  wallet: "M3 6h17v15H3V6Zm0 0V4l14-2v4m-1 6h6v5h-6v-5Z",
  pin: "M19 9c0 6-7 13-7 13S5 15 5 9a7 7 0 0 1 14 0Zm-4 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-6v6l4 3",
  lock: "M5 10h14v12H5V10Zm3 0V6a4 4 0 0 1 8 0v4m-4 5v3",
  research: "M8 2h8m-6 0v8L3 22h18l-7-12V2M7 15h10",
  cap: "m2 8 10-5 10 5-10 5L2 8Zm4 2v7c4 3 8 3 12 0v-7m4-2v9",
  medal:
    "m7 3 5 5 5-5M5 2h4l3 4 3-4h4l-4 7H9L5 2Zm13 13a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z",
  edit: "m4 16 12-12 4 4L8 20H4v-4Zm10-10 4 4",
  shield: "m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Zm-5 10 3 3 7-7",
  send: "m2 3 20 9-20 9 4-9-4-9Zm4 9h16",
  wrench:
    "M14 3a6 6 0 0 0-6 8L2 17a3 3 0 0 0 5 5l6-7a6 6 0 0 0 8-7l-4 4-4-4 4-4-3-1Z",
  energy: "m14 2-11 12h8l-1 8L21 9h-8l1-7Z",
  more: "M4 11h1v2H4zM11 11h1v2h-1zM18 11h1v2h-1z",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm-4-11v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
} as const;

export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 22,
  className = "",
  style,
}: {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      className={"icon " + className}
      style={style}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
