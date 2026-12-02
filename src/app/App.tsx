import { lazy, Suspense } from "react";
import { WatchlistSection } from "@/features/watchlist/components/watchlist-section";
import { useWatchlist } from "@/features/watchlist/watchlist-provider";
import { DashboardChartsSkeleton } from "@/features/charts/components/dashboard-charts-skeleton";
import { MarketNewsSkeleton } from "@/features/news/components/market-news-skeleton";
import { useHydrated } from "@/hooks/use-hydrated";

const DashboardCharts = lazy(async () => ({
  default: (await import("@/features/charts/components/dashboard-charts"))
    .DashboardCharts,
}));

const MarketNews = lazy(async () => ({
  default: (await import("@/features/news/components/market-news")).MarketNews,
}));

export function App() {
  const { instruments, hasHydrated } = useWatchlist();
  const instrumentCount = instruments.length;
  const browserReady = useHydrated();

  return (
    <main className="px-3 pb-12 pt-4 sm:px-5 sm:pt-5">
      <h1 className="sr-only">MarketLens</h1>
      <div className="mx-auto max-w-7xl">
        <WatchlistSection />
        {browserReady && hasHydrated && instrumentCount > 0 ? (
          <>
            <Suspense
              fallback={<DashboardChartsSkeleton count={instrumentCount} />}
            >
              <DashboardCharts />
            </Suspense>
            <Suspense fallback={<MarketNewsSkeleton />}>
              <MarketNews />
            </Suspense>
          </>
        ) : null}
      </div>
    </main>
  );
}
