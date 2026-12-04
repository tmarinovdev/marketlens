import { lazy, Suspense, useState } from "react";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { CandlestickChart, ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";
import { marketHistoryBundleQueryOptions } from "@/features/market-data/queries/market-data";
import {
  instrumentBarMinutes,
  type InstrumentSession,
} from "@/features/market-data/types/instrument-detail";
import {
  chartRanges,
  type ChartRange,
} from "@/features/market-data/types/market-data";
import {
  formatMarketTime,
  formatPrice,
  formatSessionHours,
} from "@/features/market-data/utils/format-market-data";
import type { DetailChartData } from "./detail-price-chart";
import { InstrumentPriceChartSkeleton } from "./instrument-detail-skeleton";

const PriceChart = lazy(() => import("./detail-price-chart"));
const switchStyle =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-primary aria-pressed:shadow-sm";

export function InstrumentPriceHistory({
  symbol,
  currency,
  marketOpen,
  session,
}: {
  symbol: string;
  currency: string;
  marketOpen: boolean;
  session: Pick<
    UseQueryResult<InstrumentSession>,
    "data" | "isPending" | "isError" | "refetch"
  >;
}) {
  const [mode, setMode] = useState<"candles" | "line">("candles");
  const [range, setRange] = useState<ChartRange>("1D");
  const [loadHistory, setLoadHistory] = useState(false);
  const history = useQuery({
    ...marketHistoryBundleQueryOptions([symbol], marketOpen),
    enabled: loadHistory,
  });

  const isSession = mode === "candles" || range === "1D";
  const sessionHours = isSession ? (session.data?.session ?? null) : null;
  const activeQuery = isSession ? session : history;
  const candles = session.data?.candles ?? [];
  const points = isSession
    ? candles.map(({ timestamp, close }) => ({ timestamp, price: close }))
    : (history.data?.histories.find((item) => item.range === range)?.points ??
      []);
  const data: DetailChartData =
    mode === "candles"
      ? { mode, candles, session: sessionHours }
      : { mode, points, session: sessionHours };
  const lastCandle = candles.at(-1);
  const hasData = mode === "candles" ? candles.length > 0 : points.length > 0;
  const label = `${symbol} ${mode === "candles" ? `${instrumentBarMinutes}-minute candlestick` : `${range} line`} chart`;

  return (
    <section
      aria-labelledby="price-chart-title"
      className="min-w-0 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="price-chart-title"
            className="text-xl font-semibold tracking-tight"
          >
            Price history
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {isSession
              ? `${instrumentBarMinutes}-minute bars · ${sessionHours ? formatSessionHours(sessionHours) : "Eastern time"}`
              : `${range} · Closing prices`}
          </p>
        </div>
        <div
          role="group"
          aria-label="Chart type"
          className="flex w-fit gap-1 rounded-xl bg-muted p-1"
        >
          <button
            type="button"
            className={switchStyle}
            aria-pressed={mode === "candles"}
            onClick={() => setMode("candles")}
          >
            <CandlestickChart className="size-4" aria-hidden="true" /> Candles
          </button>
          <button
            type="button"
            className={switchStyle}
            aria-pressed={mode === "line"}
            onClick={() => {
              setMode("line");
              setLoadHistory(true);
            }}
          >
            <ChartNoAxesCombined className="size-4" aria-hidden="true" /> Line
          </button>
        </div>
      </div>
      {mode === "line" && (
        <div
          role="group"
          aria-label="Chart range"
          className="mb-4 flex flex-wrap gap-1"
        >
          {chartRanges.map((value) => (
            <button
              type="button"
              key={value}
              className={switchStyle}
              aria-pressed={range === value}
              onClick={() => setRange(value)}
            >
              {value}
            </button>
          ))}
        </div>
      )}
      {activeQuery.isPending ? (
        <InstrumentPriceChartSkeleton />
      ) : hasData ? (
        <Suspense fallback={<InstrumentPriceChartSkeleton />}>
          <PriceChart
            key={sessionHours?.date ?? range}
            data={data}
            label={label}
            intraday={isSession || range === "1W"}
          />
        </Suspense>
      ) : (
        <div className="grid h-80 place-content-center gap-3 text-center text-sm text-muted-foreground">
          {activeQuery.isError
            ? "Price history is temporarily unavailable."
            : "No prices are available for this period."}
        </div>
      )}
      {activeQuery.isError && (
        <p className="mt-2 text-sm text-muted-foreground" role="status">
          {hasData && "Showing the last available chart. "}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void activeQuery.refetch()}
          >
            Retry chart
          </Button>
        </p>
      )}
      {mode === "candles" && lastCandle && (
        <p className="mt-3 text-xs text-muted-foreground">
          Latest candle at {formatMarketTime(lastCandle.timestamp)} · Open{" "}
          {formatPrice(lastCandle.open, currency)} · High{" "}
          {formatPrice(lastCandle.high, currency)} · Low{" "}
          {formatPrice(lastCandle.low, currency)} · Close{" "}
          {formatPrice(lastCandle.close, currency)}
        </p>
      )}
    </section>
  );
}
