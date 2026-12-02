import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About | MarketLens" }] }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-4 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">
        About MarketLens
      </h1>
      <p className="text-muted-foreground">
        MarketLens is a personal hobby project for following stocks and ETFs.
        Build a watchlist to see price charts and related market news in one
        place.
      </p>
      <p className="text-muted-foreground">
        MarketLens is for informational purposes only and does not provide
        trading or investment advice.
      </p>
      <Link to="/" className={buttonVariants({ variant: "outline" })}>
        Back to the dashboard
      </Link>
    </main>
  );
}
