import type { InstrumentDetailQuote } from "@/features/market-data/types/instrument-detail";
import {
  formatCompactCount,
  formatMarketChange,
  formatMarketTime,
  formatPrice,
} from "@/features/market-data/utils/format-market-data";

export function InstrumentQuoteSummary({
  symbol,
  quote,
}: {
  symbol: string;
  quote: InstrumentDetailQuote;
}) {
  const bar = quote.dailyBar;
  const change = quote.changePercent;
  const price = (value: number | null | undefined) =>
    value == null ? "Unavailable" : formatPrice(value, quote.currency);
  const metrics = [
    ["Open", price(bar?.open)],
    ["Previous close", price(quote.previousClose)],
    ["Day high", price(bar?.high)],
    ["Day low", price(bar?.low)],
    ["Daily bar close", price(bar?.close)],
    ["Volume", formatCompactCount(bar?.volume)],
    ["VWAP", price(bar?.vwap)],
    ["Bid", price(quote.bid)],
    ["Ask", price(quote.ask)],
    ["Trades", formatCompactCount(bar?.trades)],
  ] as const;

  return (
    <section
      aria-labelledby="instrument-title"
      className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-6 bg-linear-to-br from-primary-soft/65 to-transparent p-5 sm:p-7">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-primary">
            {[quote.exchange, quote.currency, "IEX"]
              .filter(Boolean)
              .join(" • ")}
          </p>
          <h1
            id="instrument-title"
            className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            {symbol}
          </h1>
          {quote.name !== symbol && (
            <p className="mt-1 text-sm text-muted-foreground">{quote.name}</p>
          )}
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          {quote.marketOpen ? (
            <span className="w-fit rounded-full border border-border bg-card px-3 py-1 text-xs font-medium">
              Market open
            </span>
          ) : (
            <span className="w-fit rounded-full bg-negative-surface bg-card px-3 py-1 text-xs font-medium text-negative">
              Market closed
            </span>
          )}
          <p className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
            {price(quote.price)}
          </p>
          {change !== null && (
            <p
              className={`text-sm font-medium tabular-nums ${change === 0 ? "text-muted-foreground" : change > 0 ? "text-positive" : "text-negative"}`}
            >
              {formatMarketChange(change)}{" "}
              <span className="font-normal text-muted-foreground">
                vs. previous close
              </span>
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {quote.asOf
              ? `Price as of ${formatMarketTime(quote.asOf)}`
              : "No recent price available"}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border px-5 py-5 sm:grid-cols-3 sm:px-7 lg:grid-cols-5">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="px-5 pb-5 text-xs text-muted-foreground sm:px-7">
        {bar && `Daily statistics for ${bar.timestamp.slice(0, 10)}. `}
        {quote.quoteAsOf &&
          `IEX quote as of ${formatMarketTime(quote.quoteAsOf)}.`}
      </p>
    </section>
  );
}
