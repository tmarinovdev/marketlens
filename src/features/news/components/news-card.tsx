import { ExternalLink, Newspaper } from "lucide-react";
import { useState } from "react";
import type { MarketNewsItem } from "@/features/news/types/market-news";

const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function NewsCard({ article }: { readonly article: MarketNewsItem }) {
  return (
    <article className="grid min-h-40 grid-cols-[minmax(0,1fr)_6.5rem] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm sm:grid-cols-[minmax(0,1fr)_8rem]">
      <div className="flex min-w-0 flex-col p-4">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate font-medium text-primary">
            {article.source}
          </span>
          <span aria-hidden="true">{"\u00b7"}</span>
          <time dateTime={article.publishedAt} className="shrink-0">
            {formatPublishedAt(article.publishedAt)}
          </time>
        </div>

        <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug sm:text-base">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="outline-none hover:text-primary focus-visible:rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {article.headline}
            <ExternalLink
              aria-hidden="true"
              className="ml-1 inline size-3.5 align-[-0.1em]"
            />
          </a>
        </h3>

        {article.summary ? (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {article.summary}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {article.symbols.map((symbol) => (
            <span
              key={symbol}
              className="rounded-md bg-primary-soft px-1.5 py-0.5 text-[0.65rem] font-semibold text-primary"
            >
              {symbol}
            </span>
          ))}
        </div>
      </div>

      <NewsImage src={article.imageUrl} />
    </article>
  );
}

function NewsImage({ src }: { readonly src: string | null }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex min-h-full items-center justify-center bg-muted text-muted-foreground">
      {src && !failed ? (
        <img
          src={src}
          alt=""
          width="256"
          height="256"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <Newspaper aria-hidden="true" className="size-7" strokeWidth={1.5} />
      )}
    </div>
  );
}

function formatPublishedAt(value: string, now = Date.now()): string {
  const timestamp = new Date(value).getTime();
  const differenceInMinutes = Math.round((timestamp - now) / 60_000);
  const absoluteMinutes = Math.abs(differenceInMinutes);

  if (absoluteMinutes < 1) return "Just now";
  if (absoluteMinutes < 60) {
    return relativeTimeFormatter.format(differenceInMinutes, "minute");
  }

  const differenceInHours = Math.round(differenceInMinutes / 60);
  if (Math.abs(differenceInHours) < 24) {
    return relativeTimeFormatter.format(differenceInHours, "hour");
  }

  const differenceInDays = Math.round(differenceInHours / 24);
  if (Math.abs(differenceInDays) <= 7) {
    return relativeTimeFormatter.format(differenceInDays, "day");
  }

  return dateFormatter.format(new Date(value));
}
