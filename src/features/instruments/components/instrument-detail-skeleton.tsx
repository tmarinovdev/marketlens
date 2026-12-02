import { InstrumentDetailLayout } from "./instrument-detail-layout";

export function InstrumentPriceChartSkeleton() {
  return (
    <div
      aria-label="Loading price chart"
      role="status"
      className="h-80 animate-pulse rounded-2xl bg-muted/60 motion-reduce:animate-none sm:h-104"
    />
  );
}

export function InstrumentDetailSkeleton({ symbol }: { symbol: string }) {
  return (
    <InstrumentDetailLayout>
      <section
        aria-busy="true"
        className="rounded-3xl border border-border bg-card p-6"
      >
        <h1 className="text-3xl font-semibold">{symbol}</h1>
        <div className="mt-4 h-20 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
      </section>
      <InstrumentPriceChartSkeleton />
    </InstrumentDetailLayout>
  );
}
