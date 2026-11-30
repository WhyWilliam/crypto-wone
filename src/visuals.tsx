import { Component, type ReactNode } from "react";
import { lazy, memo, Suspense, useEffect, useId, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { animate } from "motion";
import { money } from "./catalog";
import { quote } from "./engine";
import type { ChartProps } from "./chart";
import "./chart.css";

const TradingChart = lazy(() => import("./chart"));

export function Mark({ size = 33 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size * 0.74}
      viewBox="0 0 46 34"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0 5h8l5 16L21 5h7l4 16 6-16h8L35 31h-8l-4-15-8 15H8z" />
    </svg>
  );
}
export const TokenArt = memo(function TokenArt() {
  const id = useId().replace(/:/g, "");
  const paint = (n: string) => "url(#" + id + n + ")";
  return (
    <svg className="tokenArt" viewBox="0 0 470 230" aria-hidden="true">
      <defs>
        <linearGradient
          id={id + "rim"}
          x1=".05"
          y1="0"
          x2=".95"
          y2=".4"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#333" />
          <stop offset=".19" stopColor="#aaa" />
          <stop offset=".28" stopColor="#424242" />
          <stop offset=".55" stopColor="#181818" />
          <stop offset=".79" stopColor="#d2d2d2" />
          <stop offset=".9" stopColor="#777" />
          <stop offset="1" stopColor="#252525" />
        </linearGradient>
        <linearGradient id={id + "face"} x1="0" y1="0" x2=".75" y2="1">
          <stop stopColor="#bababa" />
          <stop offset=".28" stopColor="#5d5d5d" />
          <stop offset=".63" stopColor="#202020" />
          <stop offset="1" stopColor="#747474" />
        </linearGradient>
        <pattern
          id={id + "grid"}
          width="19"
          height="19"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".8" fill="#555" />
        </pattern>
      </defs>
      <rect width="470" height="230" fill={paint("grid")} opacity=".42" />
      <g transform="translate(250 127) rotate(-16) skewX(14) scale(1 .65)">
        {Array.from({ length: 5 }, (_, i) => {
          const y = 44 - i * 12;
          return (
            <g key={i}>
              <path
                d={`M-102 ${y}a102 59 0 0 1 204 0v11a102 59 0 0 1-204 0z`}
                fill={paint("rim")}
                stroke="#151515"
              />
              {Array.from({ length: 55 }, (_, j) => {
                const a = (j * Math.PI) / 54;
                return (
                  <path
                    key={j}
                    d={`M${102 * Math.cos(a)} ${y + 59 * Math.sin(a) + 1}v9`}
                    stroke="#111"
                    opacity=".66"
                    strokeWidth="1.4"
                  />
                );
              })}
              <ellipse
                cy={y}
                rx="102"
                ry="59"
                fill={paint("face")}
                stroke="#aaa"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
        <g transform="translate(-3 -11) rotate(-5)">
          <ellipse rx="96" ry="53" fill="none" stroke="#dedede" />
          <ellipse
            rx="87"
            ry="46"
            fill="none"
            stroke="#777"
            strokeDasharray="1 4"
          />
          <ellipse rx="80" ry="42" fill="none" stroke="#292929" />
          <g transform="translate(-49 -24) scale(2.18 1.3)">
            <path
              d="M0 5h8l5 16L21 5h7l4 16 6-16h8L35 31h-8l-4-15-8 15H8z"
              fill="#101010"
              stroke="#191919"
              strokeWidth="4"
            />
            <path
              d="M0 2h8l5 16L21 2h7l4 16 6-16h8L35 28h-8l-4-15-8 15H8z"
              fill="#ccc"
              stroke="#fafafa"
              strokeWidth=".6"
            />
          </g>
        </g>
      </g>
    </svg>
  );
});
export function AnimatedMoney({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const initial = useRef(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    const write = (n: number) => {
      shown.current = n;
      if (ref.current) ref.current.textContent = money(n);
    };
    if (reduced || value === shown.current) {
      write(value);
      return;
    }
    const animation = animate(shown.current, value, {
      duration: 0.32,
      onUpdate: write,
    });
    return () => animation.stop();
  }, [value, reduced]);
  return <span ref={ref}>{money(initial.current)}</span>;
}
export const Spark = memo(function Spark({
  i,
  step,
}: {
  i: number;
  step: number;
}) {
  const data = Array.from({ length: 36 }, (_, j) => quote(i, step - 35 + j));
  const lo = Math.min(...data),
    hi = Math.max(...data);
  const points = data
    .map((v, j) => j * 2 + "," + (25 - (22 * (v - lo)) / (hi - lo || 1)))
    .join(" ");
  return (
    <svg
      className={"spark " + (data[data.length - 1] >= data[0] ? "pos" : "neg")}
      viewBox="0 0 70 28"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
});

function seriesUnchanged(previous: ChartProps, next: ChartProps) {
  if (
    previous.kind !== next.kind ||
    previous.i !== next.i ||
    previous.interval !== next.interval ||
    previous.volume !== next.volume ||
    previous.compare !== next.compare
  )
    return false;
  if (next.kind !== "equity") {
    return Math.floor(previous.g.min / 5) === Math.floor(next.g.min / 5);
  }
  const prior = previous.g.equity[previous.g.equity.length - 1];
  const current = next.g.equity[next.g.equity.length - 1];
  return (
    previous.g.equity.length === next.g.equity.length &&
    prior?.t === current?.t &&
    prior?.v === current?.v &&
    Math.floor(previous.g.min / 5) === Math.floor(next.g.min / 5)
  );
}

class ChartBoundary extends Component<
  { children: ReactNode },
  { unavailable: boolean }
> {
  state = { unavailable: false };
  static getDerivedStateFromError() {
    return { unavailable: true };
  }
  render() {
    return this.state.unavailable ? (
      <p role="status">
        График недоступен. Его можно обновить, перезагрузив игру.
      </p>
    ) : (
      this.props.children
    );
  }
}

export const Chart = memo(function Chart(props: ChartProps) {
  return (
    <ChartBoundary>
      <Suspense
        fallback={
          <div
            className="graph chart-skeleton"
            role="status"
            aria-label="Загрузка графика"
          />
        }
      >
        <TradingChart {...props} />
      </Suspense>
    </ChartBoundary>
  );
}, seriesUnchanged);
