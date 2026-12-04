import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  createChart,
  LineSeries,
  type CandlestickData,
  type LineData,
  type Time,
  type UTCTimestamp,
  type WhitespaceData,
} from "lightweight-charts";
import {
  instrumentBarMinutes,
  type InstrumentSession,
} from "@/features/market-data/types/instrument-detail";
import type { PricePoint } from "@/features/market-data/types/market-data";

export type DetailChartData = { session: InstrumentSession["session"] } & (
  | { mode: "candles"; candles: InstrumentSession["candles"] }
  | { mode: "line"; points: readonly PricePoint[] }
);

const intradayTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
});
const tradingDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  year: "numeric",
});

function unixTime(timestamp: string): UTCTimestamp {
  return Math.floor(Date.parse(timestamp) / 1000) as UTCTimestamp;
}

function chartPoints<T extends { time: UTCTimestamp }>(
  points: T[],
  session: DetailChartData["session"],
): (T | WhitespaceData<UTCTimestamp>)[] {
  const timeline = new Map<UTCTimestamp, T | WhitespaceData<UTCTimestamp>>();
  if (session) {
    const close = unixTime(session.closesAt);
    for (
      let seconds = Number(unixTime(session.opensAt));
      seconds <= close;
      seconds += instrumentBarMinutes * 60
    ) {
      const time = seconds as UTCTimestamp;
      timeline.set(time, { time });
    }
    // Include the close even when it falls between bar starts.
    timeline.set(close, { time: close });
  }
  for (const point of points) timeline.set(point.time, point);
  return [...timeline.values()].sort((a, b) => a.time - b.time);
}

export default function DetailPriceChart({
  data,
  intraday,
  label,
}: {
  data: DetailChartData;
  intraday: boolean;
  label: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const update = useRef<((data: DetailChartData) => void) | null>(null);
  const mode = data.mode;
  const usesSession = data.session !== null;

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const formatter = intraday ? intradayTime : tradingDate;
    const chart = createChart(element, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        attributionLogo: true,
      },
      timeScale: {
        timeVisible: intraday,
        // The session has a fixed timeline, so new prices fill its empty slots.
        shiftVisibleRangeOnNewBar: !usesSession,
        lockVisibleTimeRangeOnResize: usesSession,
        tickMarkFormatter: (time: Time) =>
          typeof time === "number" ? formatter.format(time * 1000) : null,
      },
      localization: {
        timeFormatter: (time: Time) =>
          typeof time === "number"
            ? formatter.format(time * 1000)
            : String(time),
      },
    });
    const candles =
      mode === "candles"
        ? chart.addSeries(CandlestickSeries, { borderVisible: false })
        : null;
    const line =
      mode === "line" ? chart.addSeries(LineSeries, { lineWidth: 2 }) : null;

    function applyTheme() {
      if (!element) return;
      const style = getComputedStyle(element);
      const text = style.getPropertyValue("--muted-foreground").trim();
      const border = style.getPropertyValue("--border").trim();
      const positive = style.getPropertyValue("--positive-chart").trim();
      const negative = style.getPropertyValue("--negative-chart").trim();
      chart.applyOptions({
        layout: { textColor: text },
        grid: { vertLines: { visible: false }, horzLines: { color: border } },
        rightPriceScale: { borderColor: border },
        timeScale: { borderColor: border },
      });
      candles?.applyOptions({
        upColor: positive,
        downColor: negative,
        wickUpColor: positive,
        wickDownColor: negative,
      });
      line?.applyOptions({ color: style.getPropertyValue("--primary").trim() });
    }

    applyTheme();
    const observer = new MutationObserver(applyTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    let hasFit = false;
    update.current = (next) => {
      let pointCount: number;
      if (next.mode === "candles" && candles) {
        const values: CandlestickData<UTCTimestamp>[] = next.candles.map(
          ({ timestamp, open, high, low, close }) => ({
            time: unixTime(timestamp),
            open,
            high,
            low,
            close,
          }),
        );
        const points = chartPoints(values, next.session);
        candles.setData(points);
        pointCount = points.length;
      } else if (next.mode === "line" && line) {
        const values: LineData<UTCTimestamp>[] = next.points.map(
          ({ timestamp, price }) => ({
            time: unixTime(timestamp),
            value: price,
          }),
        );
        const points = chartPoints(values, next.session);
        line.setData(points);
        pointCount = points.length;
      } else return;

      if (!hasFit) {
        const scale = chart.timeScale();
        if (next.session) {
          // Include the full session and leave room for the centered labels
          // at both ends of the time axis.
          const width = Math.max(scale.width(), 1);
          const labelMargin = Math.min(32, width / 5);
          const padding =
            (pointCount * labelMargin) / (width - 2 * labelMargin);
          scale.setVisibleLogicalRange({
            from: -padding,
            to: pointCount - 1 + padding,
          });
        } else {
          scale.fitContent();
        }
        hasFit = true;
      }
    };
    return () => {
      update.current = null;
      observer.disconnect();
      chart.remove();
    };
  }, [mode, intraday, usesSession]);

  useEffect(() => {
    update.current?.(data);
  }, [data, intraday, usesSession]);

  return (
    <div
      ref={container}
      role="img"
      aria-label={label}
      className="h-80 min-w-0 sm:h-104"
    />
  );
}
