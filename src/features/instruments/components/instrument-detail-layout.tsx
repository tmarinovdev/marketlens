import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export function InstrumentDetailLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-4 px-3 pb-10 sm:px-5">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-sm py-2 !my-2 text-sm font-medium text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Dashboard
      </Link>
      {children}
    </main>
  );
}
