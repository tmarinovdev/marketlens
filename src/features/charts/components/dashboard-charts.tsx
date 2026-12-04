import {
  QueryErrorResetBoundary,
  useQuery,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { CatchBoundary } from "@tanstack/react-router";
import { Suspense, useState } from "react";
import type { InstrumentSearchResult } from "@/features/instruments/api/search-instruments";
import type {
  ChartRange,
  MarketSnapshot,
} from "@/features/market-data/types/market-data";
import {
  marketHistoryBundleQueryOptions,
  marketIntradayHistoryQueryOptions,
  marketSnapshotsQueryOptions,
} from "@/features/market-data/queries/market-data";
import { getWatchlistInstrumentId } from "@/features/watchlist/store/watchlist-store";
import { useWatchlist } from "@/features/watchlist/watchlist-provider";
import { DashboardChartGrid } from "./dashboard-chart-grid";

export function DashboardCharts() {
  const { instruments, hasHydrated } = useWatchlist();

  if (!hasHydrated || instruments.length === 0) return null;

  const resetKey = instruments
    .map((instrument) => getWatchlistInstrumentId(instrument))
    .join(",");

  return (
    <QueryErrorResetBoundary>
      {({ reset: resetQueries }) => (
        <CatchBoundary
          getResetKey={() => resetKey}
          errorComponent={({ reset }) => (
            <DashboardChartGrid
              instruments={instruments}
              snapshots={[]}
              selectedRanges={{}}
              snapshotError
              historyError
              onRangeChange={() => undefined}
              onRetry={() => {
                resetQueries();
                reset();
              }}
            />
          )}
        >
          <Suspense
            fallback={
              <DashboardChartGrid
                instruments={instruments}
                snapshots={[]}
                selectedRanges={{}}
                snapshotPending
                historyPending
                onRangeChange={() => undefined}
              />
            }
          >
            <DashboardSnapshotCharts instruments={instruments} />
          </Suspense>
        </CatchBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}

function DashboardSnapshotCharts({
  instruments,
}: {
  readonly instruments: readonly InstrumentSearchResult[];
}) {
  const [selectedRanges, setSelectedRanges] = useState<
    Readonly<Record<string, ChartRange>>
  >({});
  const symbols = instruments.map((instrument) => instrument.symbol);
  const { data: snapshotsData } = useSuspenseQuery(
    marketSnapshotsQueryOptions(symbols),
  );
  const handleRangeChange = (instrumentId: string, range: ChartRange) => {
    setSelectedRanges((current) => ({
      ...current,
      [instrumentId]: range,
    }));
  };

  return (
    <QueryErrorResetBoundary>
      {({ reset: resetQueries }) => (
        <CatchBoundary
          getResetKey={() => symbols.join(",")}
          errorComponent={({ reset }) => (
            <DashboardChartGrid
              instruments={instruments}
              snapshots={snapshotsData.snapshots}
              selectedRanges={selectedRanges}
              marketOpen={snapshotsData.marketOpen}
              historyError
              onRangeChange={handleRangeChange}
              onRetry={() => {
                resetQueries();
                reset();
              }}
            />
          )}
        >
          <Suspense
            fallback={
              <DashboardChartGrid
                instruments={instruments}
                snapshots={snapshotsData.snapshots}
                selectedRanges={selectedRanges}
                marketOpen={snapshotsData.marketOpen}
                historyPending
                onRangeChange={handleRangeChange}
              />
            }
          >
            <DashboardHistoryGrid
              instruments={instruments}
              snapshots={snapshotsData.snapshots}
              selectedRanges={selectedRanges}
              marketOpen={snapshotsData.marketOpen}
              onRangeChange={handleRangeChange}
            />
          </Suspense>
        </CatchBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}

function DashboardHistoryGrid({
  instruments,
  snapshots,
  selectedRanges,
  marketOpen,
  onRangeChange,
}: {
  readonly instruments: readonly InstrumentSearchResult[];
  readonly snapshots: readonly MarketSnapshot[];
  readonly selectedRanges: Readonly<Record<string, ChartRange>>;
  readonly marketOpen: boolean;
  readonly onRangeChange: (instrumentId: string, range: ChartRange) => void;
}) {
  const symbols = instruments.map((instrument) => instrument.symbol);
  const { data: intradayData } = useSuspenseQuery(
    marketIntradayHistoryQueryOptions(symbols, marketOpen),
  );
  const historyBundleQuery = useQuery(
    marketHistoryBundleQueryOptions(symbols, marketOpen),
  );
  const longRangeStatus = historyBundleQuery.isPending
    ? "pending"
    : historyBundleQuery.isError
      ? "error"
      : undefined;

  return (
    <DashboardChartGrid
      instruments={instruments}
      snapshots={snapshots}
      histories={[
        ...intradayData.histories,
        ...(historyBundleQuery.data?.histories ?? []),
      ]}
      selectedRanges={selectedRanges}
      marketOpen={marketOpen}
      onRangeChange={onRangeChange}
      longRangeStatus={longRangeStatus}
      onLongRangeRetry={
        historyBundleQuery.isError
          ? () => void historyBundleQuery.refetch()
          : undefined
      }
    />
  );
}
