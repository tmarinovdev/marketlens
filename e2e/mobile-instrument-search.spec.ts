import { expect, test } from "@playwright/test";

test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 393, height: 852 },
});

test("adds a tapped search result even if the input blurs before the click", async ({
  page,
}) => {
  const timestamp = "2026-12-03T20:45:00Z";
  await page.route("**/rest/v1/rpc/search_instruments", (route) =>
    route.fulfill({
      json: [
        {
          id: 1,
          provider: "alpaca",
          provider_asset_id: "apple-id",
          symbol: "AAPL",
          name: "Apple Inc.",
          asset_class: "us_equity",
          instrument_type: null,
          exchange: "NASDAQ",
          currency: "USD",
        },
      ],
    }),
  );
  await page.route("**/api/market/**", (route) =>
    route.fulfill({
      json: {
        snapshots: ["AAPL", "MSFT"].map((symbol) => ({
          symbol,
          price: 104,
          changePercent: 4,
          asOf: timestamp,
        })),
        marketOpen: false,
        nextOpen: "2026-12-04T14:30:00Z",
        histories: ["AAPL", "MSFT"].map((symbol) => ({
          symbol,
          range: "1D",
          sessionDate: "2026-12-03",
          points: [
            { timestamp: "2026-12-03T14:30:00Z", price: 100 },
            { timestamp, price: 104 },
          ],
        })),
        articles: [],
        fetchedAt: timestamp,
      },
    }),
  );
  await page.addInitScript(() => {
    if (!localStorage.getItem("marketlens-watchlist")) {
      localStorage.setItem(
        "marketlens-watchlist",
        JSON.stringify({
          version: 1,
          state: {
            instruments: [
              {
                id: 2,
                provider: "alpaca",
                providerAssetId: "microsoft-id",
                symbol: "MSFT",
                name: "Microsoft",
                assetClass: "us_equity",
                instrumentType: null,
                exchange: "NASDAQ",
                currency: "USD",
              },
            ],
          },
        }),
      );
    }

    // Reproduce iOS WebKit's null-target blur before a result's click.
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (
          event.pointerType === "touch" &&
          event.target instanceof Element &&
          event.target.closest("[role=option]")
        ) {
          document.querySelector<HTMLInputElement>("[role=combobox]")?.blur();
        }
      },
      true,
    );
  });

  await page.goto("/");
  await expect(
    page.getByRole("img", { name: "MSFT 1D price chart" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Remove MSFT from watchlist" }).tap();
  await expect(page.getByText("Your watchlist is empty.")).toBeVisible();
  const search = page.getByRole("combobox", {
    name: "Search financial instruments",
  });
  const result = page.getByRole("option", { name: /AAPL/ });
  await search.fill("AAPL");
  await expect(result).toBeVisible();
  await page.getByRole("button", { name: "Toggle color theme" }).tap();
  await expect(result).toBeHidden();

  await search.tap();
  await result.getByText("Apple Inc.", { exact: true }).tap();
  await expect(search).toHaveValue("");
  await expect(
    page.getByRole("list", { name: "Watchlist instruments" }),
  ).toContainText("AAPL");
  await expect(
    page.getByRole("img", { name: "AAPL 1D price chart" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("list", { name: "Watchlist instruments" }),
  ).toContainText("AAPL");
  await expect(
    page.getByRole("img", { name: "AAPL 1D price chart" }),
  ).toBeVisible();
});
