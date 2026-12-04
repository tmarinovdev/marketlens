# Market Lens

**Market Lens** is a lightweight, SSR-first financial markets dashboard built with modern React.

It provides a clean way to search and monitor stocks, indices, commodities, and other supported financial instruments without the density of a traditional trading terminal.

**Live application:** [marketlens-ashy.vercel.app](https://marketlens-ashy.vercel.app/)

The project focuses on:

- fast rendering
- compact financial visualizations
- accessible light/dark themes
- clean state ownership
- scalable React architecture
- production-oriented testing and code quality

## Project status

### Accounts and email verification

Registration uses email, password, and confirmation of the password. Supabase
Auth sends a verification link before allowing password login. Confirm password
is validated locally and is never sent to Supabase. Passwords are not stored in
application state persistence or logs.

New passwords require at least eight characters, one uppercase ASCII letter,
one digit, and one special character. Configure the matching password strength
policy in Supabase Auth as well: browser validation alone cannot enforce a
provider-side policy. Existing accounts can still log in with their old password.

The browser uses `@supabase/ssr` cookie storage. Each authenticated SSR request
creates a fresh server client and validates the user with `getUser()`, forwards
refreshed cookies, and disables response caching. Only the user ID and email are
included in rendered route data. A per-provider Zustand store mirrors Supabase
auth events for UI state; it does not persist tokens or authorize server requests.
Login and logout reload the dashboard to obtain freshly validated SSR data.

Active auth and PKCE cookies are session cookies, including cookies issued by
SSR refreshes. Existing persistent browser cookies are converted on client
initialization. Logout preserves explicit cookie deletion. Browser session
restoration can retain session cookies even after the browser closes; this
policy cannot guarantee server-side logout on browser termination.

Configure Supabase Authentication with email confirmation enabled, Site URL
`https://marketlens-ashy.vercel.app`, and these allowed redirect URLs:

- `http://127.0.0.1:5173/auth/callback`
- `https://marketlens-ashy.vercel.app/auth/callback`

The default confirmation template works with the PKCE callback. Automatic
sign-in needs the verifier cookie from the browser and origin that initiated
registration. Supabase can confirm the email before the app exchanges the code:
an unsuccessful exchange redirects to login with a neutral message and no
resend prompt. A missing code redirects to a verification error with a resend
action. Preview origins must be added
explicitly before testing verification on a preview deployment.

Supabase's built-in email sender is restricted to project-team addresses and
currently two messages per hour. Configure custom SMTP before inviting ordinary
app users. The resend button has a 60-second cooldown; Supabase's own rate limits
still apply. No SMTP credentials are required in Vercel or GitHub.
Password recovery is a follow-up feature.

### Account-owned dashboard watchlists

The dashboard at `/` remains the single watchlist UI, for both anonymous and
authenticated users. There is no separate watchlist page. Page guards will be
introduced with features that require a dedicated authenticated page.

Signed-in watchlists belong to the user in Supabase. `watchlists` stores the
owner and revision; `watchlist_items` stores instrument IDs and ordering.
RLS restricts table reads to the owner. Anonymous access and direct client
writes are revoked. The `save_my_watchlist` RPC checks `auth.uid()` against the
expected owner, validates the list, and replaces up to 20 entries atomically.
A revision check rejects stale writes from other tabs/devices.

TanStack Query owns saved-list data, keyed by user ID, with optimistic saves,
rollback on errors, and reloading after revision conflicts. The server prefetches
the owner's list and dehydrates it for hydration without an immediate duplicate
fetch. Market charts and news continue loading in the browser independently.
Account changes clear the previous owner's private query cache. No authenticated
list is copied into Zustand/localStorage.

Anonymous lists stay in Zustand/localStorage. At login, an empty saved account
list is automatically seeded from the anonymous list, if any. A populated saved
list always wins and is never merged with anonymous selections. Revision checks
prevent the copy from overwriting a concurrent edit. The anonymous list is never
cleared by this process; logout returns to it.

A per-tab sessionStorage marker records that the initialization decision was
made. It stores no auth credentials or list data. Successful login resets this
marker before Supabase emits the login event. Automatic copies are marked
complete only after the save succeeds, so navigation cannot leave an unfinished
copy marked as done. Deliberately emptying a saved list does not repeatedly restore the
anonymous list during that login session or after a page reload. Failed copies
can be retried explicitly without losing anonymous selections.

Apply schema changes with `npx supabase db push --linked`. The rollback-only
checks in `supabase/tests/owned_watchlists.sql` cover two users, RLS, anonymous
access, direct-write rejection, revision conflicts, and validation. Run them with
`npx supabase db query --linked --file supabase/tests/owned_watchlists.sql`.
Normal unit and browser tests use mocked services and need no production credentials.

Market Lens is in active development.

The initial implementation focuses on:

- SSR-first dashboard rendering
- predictive instrument search
- anonymous watchlists
- drag-and-drop ordering
- compact market charts
- market news
- light/dark themes
- email/password authentication
- persistent authenticated watchlists

Future phases may add:

- detailed candlestick charts
- additional market metrics
- PWA/offline support
- AI-assisted market analysis

## Experience

### Pre-login

Users can immediately:

- search instruments
- add instruments to a watchlist
- remove instruments
- reorder watchlist items
- view compact line charts
- read related market news
- switch between light and dark mode

No account is required for the core dashboard.

### Post-login

Users can register with email/password.

Authenticated functionality includes or may include:

- persistent watchlists
- detailed instrument pages
- larger line charts
- candlestick charts
- additional market data
- dedicated instrument news

## Tech stack

### Core

- Node.js
- TypeScript 7
- React 19.3
- Vite

### Rendering

- custom React SSR
- client hydration
- Vite → Vercel SSR integration

The project intentionally avoids a full React meta-framework for v1.

### Routing

- TanStack Router

### Server state

- TanStack Query

Used for:

- instrument search
- quotes
- historical data
- market news
- SSR prefetching
- caching
- remote mutations

### Client state

- Zustand

Used for:

- anonymous watchlist
- local ordering
- UI preferences
- temporary dashboard state

### UI

- Tailwind CSS 4
- shadcn/ui
- Lucide
- dnd-kit
- self-hosted Inter variable font

### Charts

Dashboard:

- shadcn Charts
- Recharts

Detailed instrument views:

- TradingView Lightweight Charts

### Auth and database

- Supabase Auth
- Supabase Postgres

### Validation

- Zod

### Code quality

- ESLint
- Prettier

### Testing

- Vitest
- React Testing Library
- Playwright

### Future PWA

- vite-plugin-pwa
- Workbox
- Cache Storage / IndexedDB

### Hosting

- GitHub
- Vercel

## Architecture

```text
Browser request
      ↓
Vercel SSR runtime
      ↓
TanStack Router
      ↓
TanStack Query prefetch
      ↓
Market API / Supabase
      ↓
React SSR
      ↓
HTML response
      ↓
Browser hydration
      ↓
Interactive React application
```

State ownership:

```text
TanStack Query
  → remote/server state

Zustand
  → local/client state

Supabase
  → persistent authenticated state

Service Worker / IndexedDB
  → future offline state
```

## Market-data architecture

Private financial API credentials must stay server-side.

Preferred flow:

```text
Browser
   ↓
Market Lens server/API layer
   ↓
External financial data provider
```

Provider responses should be normalized into internal application models and validated with Zod.

## Design

Market Lens uses a light theme by default with a matching dark theme.

Visual direction:

- modern fintech
- lightweight
- responsive
- compact
- glassmorphism
- subtle gradients
- restrained shadows
- purple brand accents
- WCAG-conscious contrast

Typography uses the Latin-only normal Inter variable face from Fontsource. Vite
bundles the WOFF2 asset locally, and SSR preloads the emitted font before the
main stylesheet. The font remains self-hosted; no browser request is sent to a
third-party font CDN. Its OFL 1.1 license is preserved under `licenses/`.

### Light palette

```text
Background          #FAFAFD
Card                #FFFFFF
Primary text        #111827

Primary purple      #6D28D9
Purple hover        #5B21B6
Soft purple         #EDE9FE

Positive            #15803D
Negative            #B91C1C
```

### Dark palette

```text
Background          #070E1D
Card                #0D1630
Primary text        #F8FAFC

Primary purple      #8B5CF6
Purple hover        #A78BFA

Positive            #4ADE80
Negative            #F87171
```

## Dashboard layout

```text
Header
  ├─ Brand
  ├─ Predictive search
  └─ Theme/auth controls

My Watchlist
  └─ draggable ticker chips

Instrument grid
  └─ responsive compact charts

Market News
  └─ watchlist-related news

Footer
```

Target chart layout:

- 1 column on narrow screens
- 2 columns on tablets/smaller widths
- 3 columns on desktop
- 4 columns on wide screens where appropriate

## Project structure

```text
src/
├── app/
│   ├── App.tsx
│   ├── providers.tsx
│   └── router.tsx
│
├── routes/
│   ├── __root.tsx
│   ├── index.tsx
│   ├── login.tsx
│   ├── register.tsx
│   └── instrument/
│       └── $symbol.tsx
│
├── features/
│   ├── instruments/
│   ├── watchlist/
│   ├── charts/
│   ├── news/
│   └── auth/
│
├── components/
│   ├── ui/
│   └── layout/
│
├── lib/
│   ├── query-client.ts
│   ├── supabase.ts
│   └── env.ts
│
├── styles/
│   ├── globals.css
│   └── theme.css
│
├── entry-client.tsx
└── entry-server.tsx

server/
├── render.ts
└── market-provider/
    ├── client.ts
    └── normalize.ts

e2e/
```

## Development

The core package setup uses Node.js 24.x and npm. React, Vite, TypeScript,
and their supporting type packages are installed locally in the project.

Install the locked dependencies after cloning:

```bash
npm ci
```

Commit both `package.json` and `package-lock.json`; `node_modules/` remains
ignored. Direct dependency versions are pinned so upgrades are deliberate.

Run the SSR development server at `http://127.0.0.1:5173`:

```bash
npm run dev
```

The server uses Node's built-in HTTP module and Vite middleware. Node 24 runs
`server/dev.ts` directly using native type stripping; TypeScript checking is
a separate step. Vite transforms the React TSX files and provides Fast Refresh.
Restart `npm run dev` after editing `server/dev.ts`. React component edits
are handled by Vite without restarting the Node server.

React Compiler is enabled through `reactCompilerPreset()` and
`@rolldown/plugin-babel` in `vite.config.ts`. It automatically memoizes eligible
React components and hooks during development and production builds. The
Babel compiler runs as development tooling; Babel is not shipped to browsers.
React 19 supplies the compiler runtime. ESLint's recommended React Hooks rules
include compiler diagnostics and check that components follow the Rules of React.

Available validation commands:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test:run
npm run test:coverage
npm run test:e2e
npm run check
npm run build
npm run build:vercel
npm run verify:vercel
```

`build` checks types, then creates browser assets in `dist/client/` and the
server renderer in `dist/server/`. For a deployable Vercel artifact, use
`npm run build:vercel`, followed by `npm run verify:vercel` to smoke-test it.
Serving `dist/client/` as a static site alone does not provide SSR.

The initial pages are small styled integration surfaces. TanStack Router owns
the HTML document, route matching, document metadata, and not-found response. The
server creates a fresh router for every request through `src/entry-server.tsx`;
the browser creates its own router and hydrates the document through
`src/entry-client.tsx`. `/about` is a small second route used to verify direct
SSR requests and client navigation. Rendering is non-streaming for now, and the
About route uses a small in-memory query to verify server prefetch and browser
hydration.

Routes use TanStack Router's file-based convention under `src/routes/`. Its Vite
plugin generates `src/routeTree.gen.ts`; commit that file, but do not edit or
format it manually. The plugin also splits route components into separate
browser chunks. Router packages are pinned to exact versions because the
standalone SSR APIs are currently experimental and should be upgraded
deliberately.

TanStack Query is connected through its Router SSR integration. Every router
creation also creates a fresh `QueryClient`, which isolates server requests and
keeps one client cache for the lifetime of the browser router. Route loaders
prefetch critical data with shared query options, and components read the same
cache through Query hooks. The integration provides `QueryClientProvider`,
dehydrates server results, hydrates them in the browser, and clears the
request-scoped server cache after rendering.

Queries default to a 30-second `staleTime` so freshly hydrated data does not
immediately refetch. Router preload freshness is zero, leaving TanStack Query to
decide whether cached data is still fresh. Individual market queries can define
their own polling and freshness policies later.

TypeScript configuration is split by runtime:

- `tsconfig.base.json`: shared strict checks and the `@/` source alias.
- `tsconfig.json`: entry point that lets editors discover the three projects.
- `tsconfig.app.json`: browser code, with DOM types.
- `tsconfig.server.json`: SSR and development server code, with Node and Vite
  environment types.
- `tsconfig.node.json`: Vite configuration and build scripts, with Node types.

Shared components imported by the SSR entry are also checked with the server
settings. Vite resolves `@/` at runtime; the Node development server uses
native Node imports instead of TypeScript aliases.

ESLint uses a flat configuration in `eslint.config.js`, with recommended
JavaScript, TypeScript, React Hooks, and React Compiler checks. Lint warnings
fail the command so they are not silently accumulated. Type-aware ESLint rules
are not enabled; the separate TypeScript command checks types.

The current TypeScript ESLint parser requires the TypeScript 6 API. Following
Microsoft's compatibility setup, npm aliases install TypeScript 7.0.2 as
`@typescript/native` (providing `tsc`) and `@typescript/typescript6` as
`typescript` (providing the API ESLint needs and the separate `tsc6` command).
`npm run typecheck` and `npm run build` still use TypeScript 7.

Prettier owns formatting, using its defaults with LF line endings.
`eslint-config-prettier` disables conflicting formatting rules in ESLint;
Prettier runs independently. Build output and local reference files are ignored,
and npm's generated lockfile is excluded from formatting. `vercel.json` is also
excluded because Vercel loads it as platform configuration before invoking the
project's build command; Vercel validates that JSON separately.

Apply automatic fixes or formatting:

```bash
npm run lint:fix
npm run format
```

`npm run check` runs type checking, linting, formatting verification, and the
Vitest unit/component suite without editing files.

`npm run test` starts Vitest in watch mode. `npm run test:e2e` starts the local
SSR development server and runs the Playwright Chromium suite against it.

## Environment variables

Copy the committed template to the ignored local environment file:

```bash
cp .env.example .env.local
```

On PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Fill in these values locally:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY
ALPACA_API_KEY
ALPACA_API_SECRET
```

Validate them without printing their values:

```bash
npm run env:check
```

`VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are intentionally
browser-safe. All other variables are server-only and must never receive a
`VITE_` prefix. Browser and server modules validate their own environment
boundaries with Zod. The local Node SSR server loads `.env.local`; Vercel injects
the configured environment values at runtime. Normal CI tests use fixtures and
do not require real credentials.

### Database migrations

The Supabase CLI is pinned as a project development dependency. Database changes
belong in `supabase/migrations/` and are committed with the application code;
do not create application tables manually in Supabase Studio.

Run CLI commands through the local package:

```bash
npm exec supabase -- --version
npm exec supabase -- link --project-ref <project-ref>
npm exec supabase -- db push --dry-run
npm exec supabase -- db push
```

The initial catalog migration creates a read-only public instrument catalog and
a ranked `search_instruments` function. Only the server-side Supabase secret key
may synchronize catalog rows. `supabase/seed.sql` contains local development data
and is not included in a normal remote `db push`.

Running the full Supabase stack locally requires Docker. Until that becomes
useful for authentication and database integration tests, migrations can be
reviewed with `db push --dry-run` and applied to the linked development project.

### Instrument catalog synchronization

Synchronize active US equity and ETF reference records from Alpaca into the
Supabase instrument catalog:

```bash
npm run sync:instruments
```

The command runs only in Node, loads secrets from the ignored `.env.local`,
validates Alpaca's response with Zod, and writes through the server-only
Supabase secret key. It upserts bounded batches and deactivates catalog entries
that disappeared from a successful Alpaca response. A failed partial run does
not deactivate existing search results; rerunning the command is safe.

The catalog stores reference metadata only. Prices, historical bars, and logos
are fetched separately and are not persisted by this command.

Production also schedules the same synchronization every Sunday at 03:00 UTC
through Vercel Cron. The Build Output API emits a dedicated Node function at
`/api/cron/sync-instruments`, with a 60-second maximum duration. Vercel invokes
cron jobs only for production deployments.

The endpoint requires an exact `Authorization: Bearer <CRON_SECRET>` header.
Set a random value of at least 16 characters as `CRON_SECRET` in the Vercel
Production environment; Vercel automatically sends it with scheduled requests.
The Alpaca and server-side Supabase credentials must also be configured in the
Production environment. Requests with a missing or invalid token return `401`
without running the synchronization.

## Testing strategy

### Vitest

Used for:

- utilities
- formatters
- normalization
- stores
- data adapters
- query logic
- component behavior

Vitest uses jsdom for fast component tests. React Testing Library assertions
focus on accessible roles and user-visible behavior. Coverage uses V8 and is
available through `npm run test:coverage` without an arbitrary initial threshold.

### React Testing Library

Used for user-facing component and integration tests.

### Playwright

Used for browser flows such as:

- dashboard loading
- instrument search
- add/remove watchlist
- drag-and-drop ordering
- local persistence
- light/dark switching
- registration/login/logout
- protected pages

The initial Chromium suite verifies SSR output, hydrated client navigation,
direct route data, the self-hosted font, and router-owned 404 responses.

## Continuous integration

GitHub Actions runs the `CI / Validate` job for pull requests targeting `main`,
pushes to `main`, and manual workflow runs. It uses Node.js 24 and the npm
lockfile to run code checks, unit/component tests, the Vercel production build
and verifier, and Chromium Playwright tests. Failed browser runs retain their
HTML report for 14 days.

Vercel remains responsible for preview and production deployments through its
Git integration. GitHub Actions validates changes; it does not store Vercel
credentials or create a second deployment.

## Deployment

The custom SSR deployment uses Vercel's
[Build Output API](https://vercel.com/docs/build-output-api). No additional
framework or adapter dependency is required.

`npm run build:vercel` builds the browser assets, then
`scripts/build-vercel.ts` packages `.vercel/output/`:

- `static/`: public browser assets, excluding Vite's build-only HTML entry.
- `functions/ssr.func/`: the bundled Node 24 SSR function.
- `config.json`: static-file routing followed by an SSR fallback for application
  URLs.

`server/handler.ts` renders through the same `src/entry-server.tsx` used locally.
React, TanStack Router, and other server dependencies are bundled into the
function. TanStack Router returns a Web API `Response`; the local and Vercel
servers adapt it to Node's HTTP response without caching rendered pages.
Split server chunks use `.mjs` because Vercel runs the function from an isolated
directory without the repository's `package.json`; the explicit extension keeps
Node's ESM interpretation consistent with the local build.
`server/dev.ts` is for local development and is not included in the Vercel
function. The build cleans only `.vercel/output/`, preserving Vercel
project-link metadata.

`npm run verify:vercel` starts the built handler on a temporary local port and
checks rendered HTML, browser asset availability, the direct `/about` route,
router-owned 404 responses, GET/HEAD requests, and unsupported methods. This
imports an isolated copy of the function without the repository's module type,
then verifies the generated artifact locally. Vercel's routing and runtime must
also be checked after deployment.

Import `tmarinovdev/marketlens` in the Vercel dashboard with these settings:

- Application Preset: **Other** (the app still builds with Vite).
- Root Directory: repository root (`./`).
- Build Command: use `vercel.json`; leave dashboard overrides off.
- Output Directory: leave the override off; the Build Output API supplies it.
- Install Command: use `vercel.json` (`npm ci`).
- Node.js: **24.x**, also declared in `package.json`.
- Environment Variables: none needed for the initial placeholder page.

The repository's `vercel.json` runs checks, builds the deployment artifact, and
verifies it before deployment. Production follows `main`; use branches and pull
requests for preview deployments. Push the deployment configuration before
clicking Deploy. After deployment, verify that View Page Source includes the
MarketLens heading and that a nonexistent path returns HTTP 404.

```text
Local development
      ↓
GitHub branch / pull request
      ↓
Vercel Preview
      ↓
review/testing
      ↓
merge to main
      ↓
Vercel Production
```

## PWA roadmap

A later phase may add offline support.

Goals:

- cache the application shell
- retain the watchlist
- show the last successful market values
- clearly indicate stale/offline data

Cached financial values must always display freshness information.

## AI roadmap

A possible future extension is AI-assisted market analysis.

Potential capabilities:

- news summarization
- market-context summaries
- price-action explanations
- technical-analysis assistance
- instrument comparisons

This is not required for the initial release.

## Documentation

Repository documentation is split intentionally:

- `README.md` — public repository overview
- `description.md` — product scope and behavior
- `AGENTS.md` — implementation guidance for Codex/coding agents

## License

License to be decided.

---

## Market data — v1

Market Lens v1 focuses on US stocks and ETFs using **Alpaca** as the initial market-data provider.

The dashboard uses:

- IEX-backed current US equity/ETF data
- batched REST snapshot polling
- 30-second snapshot refreshes while the dashboard tab is active
- Alpaca historical bars
- Alpaca market news
- a locally synchronized instrument catalog

The browser does not communicate directly with Alpaca using private credentials.

Dashboard chart cards link to the protected `/instrument/$symbol` route.
TanStack Router checks the Supabase session before loading the page and
preserves the symbol through login. The quote and session candle endpoints
verify the session independently.

The detail page polls IEX quotes every 30 seconds during market hours while
the tab is visible. Its default view uses five-minute OHLC candles from the
current or most recent regular trading session, based on Alpaca's calendar.
The detail chart spans the scheduled open and close, with empty slots for
future bars or intervals with no trades. The dashboard keeps 15-minute bars.
The line view reuses those candles for 1D and loads one history bundle for
the longer ranges. TradingView Lightweight Charts loads when the chart is
ready to display.

TradingView Lightweight Charts™ · Copyright (c) 2025 TradingView, Inc.
https://www.tradingview.com/

TradingView Lightweight Charts™ · Copyright (c) 2025 TradingView, Inc.
https://www.tradingview.com/

Dashboard cards request batched snapshots first, then load historical charts
asynchronously. The default `1D` chart uses 15-minute bars and refreshes every
15 minutes while the market is open. When the market is closed, the chart displays
the latest regular trading session and the card uses the daily close to calculate
the change from the previous close. After `1D` is ready, the browser preloads one
background bundle containing every longer range for all watched symbols. Range
controls read from TanStack Query's cache and do not initiate requests.
Time-series data is not persisted to Supabase.

Market News uses one batched Alpaca request for the complete watchlist. The
server validates and normalizes the provider response, removes duplicate or
unrelated stories, and returns the latest 12 articles in one newest-first feed.
TanStack Query caches that result for five minutes. News images load
lazily, and the dashboard has explicit loading, empty, and error states. The v1
dashboard intentionally has no pagination or load-more control; expanded news
belongs on a future instrument or dedicated news page.

```text
Browser
   ↓
Market Lens server/API layer
   ↓
MarketProvider abstraction
   ↓
Alpaca
```

Selected indices and commodities may initially be represented by ETF proxies:

```text
S&P 500       → SPY
Nasdaq-100    → QQQ
Dow Jones     → DIA
Russell 2000  → IWM
Gold          → GLD
Silver        → SLV
Oil           → USO
```

The UI must clearly identify these as ETF proxies rather than the underlying index or commodity.

### Predictive-search catalog

Instrument reference data is periodically synchronized into Supabase:

```text
Alpaca assets/reference data
        ↓
periodic sync
        ↓
Supabase instruments catalog
        ↓
predictive search
```

Live prices and historical time series are not permanently duplicated into Supabase for v1.

The application uses an internal `MarketProvider` abstraction so another provider can be added later without coupling React components to Alpaca.

---

## Environment variables and secret management

Real credentials are **never committed to Git**.

### Server-only secrets

Examples:

```text
ALPACA_API_KEY
ALPACA_API_SECRET
SUPABASE_SECRET_KEY
CRON_SECRET
```

### Browser-safe public configuration

Only intentionally public values may use `VITE_`, for example:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
```

### GitHub

GitHub stores only source code and `.env.example`.

### Vercel

Configure environment variables under:

```text
Project → Settings → Environment Variables
```

Use separate scopes for:

- Development
- Preview
- Production

A typical setup is:

```text
Development → development credentials
Preview     → non-production/test credentials
Production  → production-approved credentials
```

Changing a Vercel environment variable requires a new deployment for the change to take effect.

---

## Market-data licensing note

This project uses market data under a free developer API license intended for non-commercial, hobby, educational, and training use. It is not a commercial project and is intended to remain within the provider's open/free usage terms.
