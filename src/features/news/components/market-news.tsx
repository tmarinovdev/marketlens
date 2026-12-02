import {
  QueryErrorResetBoundary,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { CatchBoundary } from "@tanstack/react-router";
import { Suspense } from "react";
import { marketNewsQueryOptions } from "@/features/news/queries/market-news";
import { NewsCard } from "./news-card";
import { MarketNewsSkeleton } from "./market-news-skeleton";
import { useWatchlist } from "@/features/watchlist/watchlist-provider";

export function MarketNews() {
  const { instruments, hasHydrated } = useWatchlist();

  if (!hasHydrated || instruments.length === 0) return null;

  const symbols = instruments.map((instrument) => instrument.symbol);
  const resetKey = [...symbols].sort().join(",");

  return (
    <QueryErrorResetBoundary>
      {({ reset: resetQueries }) => (
        <CatchBoundary
          getResetKey={() => resetKey}
          errorComponent={({ reset }) => (
            <MarketNewsError
              onRetry={() => {
                resetQueries();
                reset();
              }}
            />
          )}
        >
          <Suspense fallback={<MarketNewsSkeleton />}>
            <MarketNewsData symbols={symbols} />
          </Suspense>
        </CatchBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}

function MarketNewsData({ symbols }: { readonly symbols: readonly string[] }) {
  const { data } = useSuspenseQuery(marketNewsQueryOptions(symbols));

  return (
    <section aria-labelledby="market-news-heading" className="mt-8">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2
            id="market-news-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Market News
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Latest stories related to your watchlist
          </p>
        </div>
        <p className="shrink-0 text-xs text-muted-foreground">
          {data.articles.length}{" "}
          {data.articles.length === 1 ? "story" : "stories"}
        </p>
      </div>

      {data.articles.length === 0 ? (
        <p className="py-8 text-sm text-muted-foreground">
          No recent news is available for your watchlist.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {data.articles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </section>
  );
}

function MarketNewsError({ onRetry }: { readonly onRetry: () => void }) {
  return (
    <section aria-labelledby="market-news-heading" className="mt-8">
      <h2 id="market-news-heading" className="text-lg font-semibold">
        Market News
      </h2>
      <div
        role="alert"
        className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3 py-3 text-sm text-muted-foreground"
      >
        <span>Market news is temporarily unavailable.</span>
        <button
          type="button"
          className="shrink-0 rounded-lg px-2.5 py-1 font-medium text-primary outline-none hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-ring/50"
          onClick={onRetry}
        >
          Retry
        </button>
      </div>
    </section>
  );
}
