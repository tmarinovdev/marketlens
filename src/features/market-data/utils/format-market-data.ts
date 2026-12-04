import type { ChartRange } from "../types/market-data";
import type { InstrumentSessionHours } from "../types/instrument-detail";

const compactCount = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});
const marketChange = new Intl.NumberFormat("en-US", {
  style: "percent",
  signDisplay: "exceptZero",
  maximumFractionDigits: 2,
});
const marketTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
const chartTime = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});
const sessionTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
});
const chartDate = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatPrice(
  value: number,
  currency: string,
  { fixedPrecision = false }: { fixedPrecision?: boolean } = {},
) {
  const maximumFractionDigits = value < 1 ? 4 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: fixedPrecision ? maximumFractionDigits : undefined,
    maximumFractionDigits,
  }).format(value);
}

export function formatMarketChange(percent: number) {
  return marketChange.format(percent / 100);
}

export function formatCompactCount(value: number | null | undefined) {
  return value == null ? "—" : compactCount.format(value);
}

export function formatMarketTime(timestamp: string) {
  return marketTime.format(new Date(timestamp));
}

export function formatChartTime(timestamp: string, range: ChartRange) {
  return (range === "1D" ? chartTime : chartDate).format(new Date(timestamp));
}

export function formatSessionHours({
  date,
  opensAt,
  closesAt,
}: InstrumentSessionHours) {
  return `${date} · ${sessionTime.format(new Date(opensAt))}–${sessionTime.format(new Date(closesAt))} ET`;
}
