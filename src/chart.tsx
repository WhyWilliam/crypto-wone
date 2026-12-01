import { useEffect, useRef } from "react";
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
  LineStyle,
  type UTCTimestamp,
} from "lightweight-charts";
import { coins, money } from "./catalog";
import { quote, type Game } from "./engine";

export type ChartProps = {
  g: Game;
  kind: "coin" | "line" | "equity" | "index";
  i?: number;
  interval?: number;
  compare?: number;
  volume?: boolean;
};

const epoch = Date.UTC(2026, 0, 1) / 1000;
const timeAt = (minute: number) => (epoch + minute * 60) as UTCTimestamp;
const basePrices = coins.map((_, i) => quote(i, -288));

function marketIndex(step: number) {
  return (
    basePrices.reduce(
      (sum, base, i) => sum + (100 * quote(i, step)) / base,
      0,
    ) / coins.length
  );
}

function tradeBar(
  i: number,
  bucket: number,
  interval: number,
  step: number,
  showVolume: boolean,
) {
  const first = bucket * interval;
  const end = Math.min(first + interval - 1, step);
  const open = quote(i, first - 1);
  let high = open,
    low = open,
    close = open,
    volume = 0;
  for (let n = first; n <= end; n++) {
    const next = quote(i, n);
    if (showVolume) {
      // Synthetic five-minute turnover, in units of this game's asset.
      const activity = Math.abs(Math.sin(n * 0.71 + i));
      const movement = Math.abs(next / close - 1);
      volume += Math.round(34 + activity * (70 + i * 7) + movement * 4200);
    }
    close = next;
    high = Math.max(high, close);
    low = Math.min(low, close);
  }
  return { time: timeAt(first * 5), open, high, low, close, volume };
}

export default function TradingChart({
  g,
  kind,
  i = 0,
  interval = 1,
  compare,
  volume = false,
}: ChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const tooltip = useRef<HTMLOutputElement>(null);
  const update = useRef<((game: Game) => void) | null>(null);
  const trading = kind === "coin" || kind === "line";
  const comparison =
    trading &&
    compare !== i &&
    compare !== undefined &&
    Number.isInteger(compare) &&
    coins[compare]
      ? compare
      : undefined;
  const withVolume = trading && volume;

  useEffect(() => {
    if (!host.current) return;
    const theme = getComputedStyle(document.documentElement);
    const color = (token: string) => theme.getPropertyValue(token).trim();
    const chart = createChart(host.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: color("--bg") },
        textColor: color("--text-secondary"),
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: color("--surface"), style: LineStyle.Dashed },
      },
      rightPriceScale: {
        borderVisible: false,
        minimumWidth: 45,
        scaleMargins: { top: 0.13, bottom: withVolume ? 0.3 : 0.12 },
      },
      leftPriceScale: {
        visible: comparison !== undefined,
        borderVisible: false,
        scaleMargins: { top: 0.13, bottom: withVolume ? 0.3 : 0.12 },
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
    const candle =
      kind === "coin"
        ? chart.addSeries(CandlestickSeries, {
            upColor: color("--success"),
            downColor: color("--danger"),
            wickUpColor: color("--success"),
            wickDownColor: color("--danger"),
            borderVisible: false,
            priceLineVisible: false,
          })
        : undefined;
    const area = !candle
      ? chart.addSeries(AreaSeries, {
          lineColor: kind === "index" ? "#9bd9b5" : color("--accent"),
          lineWidth: 2,
          topColor:
            kind === "index" ? "rgba(135,192,150,.13)" : "rgba(200,200,200,.1)",
          bottomColor: "transparent",
          priceLineVisible: false,
        })
      : undefined;
    const other =
      comparison !== undefined
        ? chart.addSeries(LineSeries, {
            priceScaleId: "left",
            color: "#a5a5a5",
            lineStyle: LineStyle.Dashed,
            lineWidth: 2,
            priceLineVisible: false,
          })
        : undefined;
    const histogram = withVolume
      ? chart.addSeries(HistogramSeries, {
          priceScaleId: "turnover",
          priceFormat: { type: "volume" },
          color: "#626262",
          lastValueVisible: false,
          priceLineVisible: false,
        })
      : undefined;
    histogram
      ?.priceScale()
      .applyOptions({ scaleMargins: { top: 0.81, bottom: 0 } });
    const primary = candle ?? area!;
    chart.subscribeCrosshairMove((event) => {
      const output = tooltip.current;
      if (!output) return;
      const point = event.seriesData.get(primary);
      if (!point || !event.point || !("value" in point || "close" in point)) {
        output.hidden = true;
        return;
      }
      const text = [
        money("close" in point ? point.close : point.value, 2) +
          (kind === "index" ? " п." : " W"),
      ];
      const second = other && event.seriesData.get(other);
      const traded = histogram && event.seriesData.get(histogram);
      if (second && "value" in second)
        text.push(coins[comparison!][0] + " " + money(second.value, 2) + " W");
      if (traded && "value" in traded)
        text.push(money(traded.value) + " " + coins[i][0] + " об.");
      output.textContent = text.join(" · ");
      output.hidden = false;
    });

    let priorStep: number | undefined;
    let windowStart = 0;
    update.current = (game) => {
      const step = Math.floor(game.min / 5);
      const initial = priorStep === undefined || step < priorStep;
      if (kind === "equity") {
        const last = game.equity[game.equity.length - 1];
        const start = Math.max(0, last.t - interval);
        const values = game.equity
          .filter((p) => p.t >= start)
          .map((p) => ({ time: timeAt(p.t), value: p.v }));
        // A second equal point gives a newly created portfolio a visible baseline.
        if (values.length === 1)
          values.unshift({ time: timeAt(last.t - 1), value: last.v });
        area!.setData(values);
        if (initial) chart.timeScale().fitContent();
        priorStep = step;
        return;
      }
      if (step === priorStep) return;
      const bucket = Math.floor(step / interval);
      // Batch only on first paint, resets and periodic trimming. Between them,
      // replace the current unfinished candle or append just the new buckets.
      const rebuild = initial || bucket - windowStart > 150;
      const first = rebuild
        ? bucket - (kind === "index" ? 63 : 55)
        : Math.floor(priorStep! / interval);
      if (rebuild) windowStart = first;
      if (kind === "index") {
        const values = Array.from({ length: bucket - first + 1 }, (_, j) => {
          const n = (first + j) * interval;
          return {
            time: timeAt(n * 5),
            value: marketIndex(Math.min(step, n + interval - 1)),
          };
        });
        if (rebuild) area!.setData(values);
        else values.forEach((p) => area!.update(p));
      } else {
        const bars = Array.from({ length: bucket - first + 1 }, (_, j) =>
          tradeBar(i, first + j, interval, step, withVolume),
        );
        const secondaryPrice = (j: number) =>
          quote(comparison!, Math.min(step, (first + j + 1) * interval - 1));
        if (rebuild) {
          candle?.setData(bars);
          area?.setData(bars.map((b) => ({ time: b.time, value: b.close })));
          other?.setData(
            bars.map((b, j) => ({ time: b.time, value: secondaryPrice(j) })),
          );
          histogram?.setData(
            bars.map((b) => ({ time: b.time, value: b.volume })),
          );
        } else {
          bars.forEach((b, j) => {
            candle?.update(b);
            area?.update({ time: b.time, value: b.close });
            other?.update({ time: b.time, value: secondaryPrice(j) });
            histogram?.update({ time: b.time, value: b.volume });
          });
        }
      }
      priorStep = step;
      if (initial) chart.timeScale().fitContent();
    };
    if (tooltip.current) tooltip.current.hidden = true;
    return () => {
      update.current = null;
      chart.remove();
    };
  }, [kind, i, interval, comparison, withVolume]);

  useEffect(() => {
    update.current?.(g);
  }, [g, kind, i, interval, comparison, withVolume]);

  const assetLabel = trading
    ? coins[i][1]
    : kind === "index"
      ? "Индекс рынка"
      : "Капитал";
  return (
    <div
      className="wone-chart"
      role="group"
      aria-label={assetLabel + " · интерактивный график"}
    >
      <div className="graph">
        <div className="canvas" ref={host} />
        <output ref={tooltip} aria-live="off" hidden />
      </div>
      {(withVolume || comparison !== undefined) && (
        <div className="wone-chart-legend">
          {comparison !== undefined && (
            <>
              <span className="wone-line-key">
                {coins[i][0]} · правая шкала
              </span>
              <span className="wone-line-key dashed">
                {coins[comparison][0]} · левая шкала
              </span>
            </>
          )}
          {withVolume && (
            <span className="wone-volume-key">
              Игровой объём, {coins[i][0]}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
