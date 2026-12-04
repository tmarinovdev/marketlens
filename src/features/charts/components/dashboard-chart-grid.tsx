import type { InstrumentSearchResult } from "@/features/instruments/api/search-instruments";
import type {
  ChartRange,
  MarketHistory,
  MarketSnapshot,
} from "@/features/market-data/types/market-data";
import { getWatchlistInstrumentId } from "@/features/watchlist/store/watchlist-store";
import { InstrumentChartCard } from "./instrument-chart-card";

interface ChartGridProps {
  readonly instruments: readonly InstrumentSearchResult[];
  readonly snapshots: readonly MarketSnapshot[];
  readonly histories?: readonly MarketHistory[];
  readonly selectedRanges: Readonly<Record<string, ChartRange>>;
  readonly snapshotPending?: boolean;
  readonly marketOpen?: boolean;
  readonly snapshotError?: boolean;
  readonly historyPending?: boolean;
  readonly historyError?: boolean;
  readonly onRangeChange: (instrumentId: string, range: ChartRange) => void;
  readonly onRetry?: () => void;
  readonly longRangeStatus?: "pending" | "error";
  readonly onLongRangeRetry?: () => void;
}

export function DashboardChartGrid({
  instruments,
  snapshots,
  histories = [],
  selectedRanges,
  snapshotPending = false,
  marketOpen,
  snapshotError = false,
  historyPending = false,
  historyError = false,
  onRangeChange,
  onRetry,
  longRangeStatus,
  onLongRangeRetry,
}: ChartGridProps) {
  const snapshotsBySymbol = new Map(
    snapshots.map((snapshot) => [snapshot.symbol, snapshot]),
  );
  const historiesBySymbolAndRange = new Map(
    histories.map((history) => [`${history.symbol}:${history.range}`, history]),
  );

  return (
    <section aria-labelledby="market-charts-heading" className="mt-4">
      <h2 id="market-charts-heading" className="sr-only">
        Market charts
      </h2>
      {onRetry ? (
        <div
          role="alert"
          className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3 py-2 text-sm text-muted-foreground"
        >
          <span>Market data is temporarily unavailable.</span>
          <button
            type="button"
            className="shrink-0 rounded-lg px-2.5 py-1 font-medium text-primary outline-none hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-ring/50"
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      ) : null}
      <div
        aria-busy={snapshotPending || historyPending}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {instruments.map((instrument) => {
          const instrumentId = getWatchlistInstrumentId(instrument);
          const range = selectedRanges[instrumentId] ?? "1D";
          const usesLongRange = range !== "1D";

          return (
            <InstrumentChartCard
              key={instrumentId}
              instrument={instrument}
              snapshot={snapshotsBySymbol.get(instrument.symbol)}
              history={historiesBySymbolAndRange.get(
                `${instrument.symbol}:${range}`,
              )}
              range={range}
              snapshotPending={snapshotPending}
              marketOpen={marketOpen}
              snapshotError={snapshotError}
              historyPending={
                historyPending ||
                (usesLongRange && longRangeStatus === "pending")
              }
              historyError={
                historyError || (usesLongRange && longRangeStatus === "error")
              }
              onHistoryRetry={usesLongRange ? onLongRangeRetry : undefined}
              onRangeChange={(nextRange) =>
                onRangeChange(instrumentId, nextRange)
              }
            />
          );
        })}
      </div>
    </section>
  );
}
