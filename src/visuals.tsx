import { useEffect, useId, useRef, useState } from "react";
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  createChart,
  LineStyle,
  type UTCTimestamp,
} from "lightweight-charts";
import { animate } from "motion";
import { money } from "./catalog";
import { capital, quote, type Game } from "./engine";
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
export function TokenArt() {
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
}
export function AnimatedMoney({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null),
    last = useRef(value);
  useEffect(() => {
    const from = last.current;
    last.current = value;
    const a = animate(from, value, {
      duration: 0.32,
      onUpdate: (n) => {
        if (ref.current) ref.current.textContent = money(n);
      },
    });
    return () => a.stop();
  }, [value]);
  return <span ref={ref}>{money(value)}</span>;
}
export function Spark({ i, step }: { i: number; step: number }) {
  const data = Array.from({ length: 36 }, (_, j) => quote(i, step - 35 + j));
  const lo = Math.min(...data),
    hi = Math.max(...data);
  const points = data
    .map((v, j) => j * 2 + "," + (25 - (22 * (v - lo)) / (hi - lo || 1)))
    .join(" ");
  return (
    <svg
      className={"spark " + (data.at(-1)! >= data[0] ? "pos" : "neg")}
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
}
const epoch = Date.UTC(2026, 0, 1) / 1000;
export function Chart({
  g,
  kind,
  i = 0,
  interval = 1,
}: {
  g: Game;
  kind: "coin" | "equity" | "index";
  i?: number;
  interval?: number;
}) {
  const el = useRef<HTMLDivElement>(null),
    series = useRef<ReturnType<
      ReturnType<typeof createChart>["addSeries"]
    > | null>(null),
    fit = useRef<() => void>(() => {}),
    latest = useRef(""),
    [hover, setHover] = useState("");
  useEffect(() => {
    const host = el.current!;
    const chart = createChart(host, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "#090909" },
        textColor: "#8e8e8e",
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: "#252525", style: LineStyle.Dashed },
      },
      rightPriceScale: {
        borderVisible: false,
        minimumWidth: 58,
        scaleMargins: { top: 0.16, bottom: 0.13 },
      },
      timeScale: {
        borderVisible: false,
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 1,
        fixLeftEdge: true,
      },
      localization: { locale: "ru-RU" },
      crosshair: { vertLine: { color: "#777" }, horzLine: { color: "#777" } },
    });
    const s =
      kind === "coin"
        ? chart.addSeries(CandlestickSeries, {
            upColor: "#65cf9c",
            downColor: "#f17f83",
            wickUpColor: "#65cf9c",
            wickDownColor: "#f17f83",
            borderVisible: false,
            priceLineVisible: false,
          })
        : chart.addSeries(AreaSeries, {
            lineColor: kind === "index" ? "#9bd9b5" : "#ddd",
            lineWidth: 2,
            topColor:
              kind === "index"
                ? "rgba(135,192,150,.13)"
                : "rgba(200,200,200,.12)",
            bottomColor: "transparent",
            priceLineVisible: false,
          });
    series.current = s as typeof series.current;
    fit.current = () => chart.timeScale().fitContent();
    latest.current = "";
    setHover("");
    chart.subscribeCrosshairMove((p) => {
      const d = p.seriesData.get(s);
      setHover(
        d && "value" in d
          ? money(d.value, 2)
          : d && "close" in d
            ? money(d.close, 2)
            : "",
      );
    });
    return () => {
      chart.remove();
      series.current = null;
    };
  }, [kind, i]);
  useEffect(() => {
    const s = series.current;
    if (!s) return;
    const step = Math.floor(g.min / 5),
      t = (m: number) => (epoch + m * 60) as UTCTimestamp;
    if (kind === "coin") {
      const end = Math.floor(step / interval);
      s.setData(
        Array.from({ length: 56 }, (_, j) => {
          const first = (end - 55 + j) * interval,
            last = Math.min(step, first + interval - 1),
            open = quote(i, first - 1),
            vals = [
              open,
              ...Array.from({ length: last - first + 1 }, (_, k) =>
                quote(i, first + k),
              ),
            ];
          return {
            time: t(first * 5),
            open,
            close: vals.at(-1)!,
            high: Math.max(...vals),
            low: Math.min(...vals),
          };
        }),
      );
    } else if (kind === "equity") {
      let data = g.equity
        .filter((p) => p.t >= g.min - interval)
        .map((p) => ({ time: t(p.t), value: p.v }));
      if (data.at(-1)?.time !== t(g.min))
        data.push({ time: t(g.min), value: capital(g) });
      if (data.length === 1)
        data = [{ time: t(g.min - 1), value: data[0].value }, ...data];
      s.setData(data);
    } else {
      s.setData(
        Array.from({ length: 64 }, (_, j) => {
          const n = step - (63 - j) * interval;
          return {
            time: t(n * 5),
            value: +(
              Array.from(
                { length: 8 },
                (_, k) => (100 * quote(k, n)) / quote(k, -288),
              ).reduce((a, b) => a + b, 0) / 8
            ).toFixed(2),
          };
        }),
      );
    }
    const key = kind + "-" + i + "-" + interval;
    if (latest.current !== key) {
      fit.current();
      latest.current = key;
    }
  }, [g.min, g.equity, g.count, kind, i, interval]);
  return (
    <div className="graph">
      <div className="canvas" ref={el} />
      {hover && <output>{hover}</output>}
    </div>
  );
}
