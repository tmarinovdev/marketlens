export function MarketNewsSkeleton() {
  return (
    <section aria-label="Loading market news" className="mt-8" aria-busy="true">
      <div className="mb-3">
        <div className="h-6 w-32 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="mt-2 h-4 w-64 max-w-full animate-pulse rounded bg-muted motion-reduce:animate-none" />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="grid min-h-40 grid-cols-[minmax(0,1fr)_6.5rem] overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:grid-cols-[minmax(0,1fr)_8rem]"
          >
            <div className="animate-pulse p-4 motion-reduce:animate-none">
              <div className="h-3 w-24 rounded bg-muted" />
              <div className="mt-3 h-5 w-full rounded bg-muted" />
              <div className="mt-2 h-5 w-4/5 rounded bg-muted" />
              <div className="mt-3 h-3 w-full rounded bg-muted" />
            </div>
            <div className="animate-pulse bg-muted motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </section>
  );
}
