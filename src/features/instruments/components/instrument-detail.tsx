import { useQuery } from "@tanstack/react-query";
import { Navigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MarketRequestError } from "@/features/market-data/api/market-data";
import {
  instrumentDetailOptions,
  instrumentSessionOptions,
} from "@/features/market-data/queries/instrument-detail";
import { InstrumentDetailLayout } from "./instrument-detail-layout";
import { InstrumentDetailSkeleton } from "./instrument-detail-skeleton";
import { InstrumentPriceHistory } from "./instrument-price-history";
import { InstrumentQuoteSummary } from "./instrument-quote-summary";

export function InstrumentDetail({
  symbol,
  userId,
}: {
  symbol: string;
  userId: string;
}) {
  const quote = useQuery(instrumentDetailOptions(userId, symbol));
  const marketOpen = quote.data?.marketOpen ?? false;
  const session = useQuery({
    ...instrumentSessionOptions(userId, symbol, marketOpen),
    enabled:
      Boolean(quote.data) &&
      !(
        quote.error instanceof MarketRequestError && quote.error.status === 401
      ),
  });

  if (
    [quote.error, session.error].some(
      (error) => error instanceof MarketRequestError && error.status === 401,
    )
  ) {
    return <Navigate to="/login" search={{ instrument: symbol }} replace />;
  }
  if (!quote.data && quote.isPending)
    return <InstrumentDetailSkeleton symbol={symbol} />;
  if (!quote.data) {
    const missing =
      quote.error instanceof MarketRequestError && quote.error.status === 404;
    return (
      <InstrumentDetailLayout>
        <h1 className="text-3xl font-semibold">{symbol}</h1>
        <p role="alert">
          {missing
            ? "Instrument not found."
            : "Market data is temporarily unavailable."}
        </p>
        {!missing && (
          <Button onClick={() => void quote.refetch()}>Retry quote</Button>
        )}
      </InstrumentDetailLayout>
    );
  }

  return (
    <InstrumentDetailLayout>
      <InstrumentQuoteSummary symbol={symbol} quote={quote.data} />
      {quote.isError && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground"
        >
          Showing the last available quote. The refresh failed.
          <Button
            variant="outline"
            size="sm"
            onClick={() => void quote.refetch()}
          >
            Retry quote
          </Button>
        </div>
      )}
      <InstrumentPriceHistory
        symbol={symbol}
        currency={quote.data.currency}
        marketOpen={marketOpen}
        session={session}
      />
    </InstrumentDetailLayout>
  );
}
