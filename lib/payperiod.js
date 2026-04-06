// Anchor payday: Friday February 27, 2026
// Pay periods are bi-weekly (14 days), payday on Friday
// Each pay period covers the 14 days ending on payday (inclusive)
// e.g. period ending 2/27/2026 covers 2/14/2026 – 2/27/2026

const ANCHOR_PAYDAY = new Date("2026-02-27T00:00:00");
const PERIOD_DAYS = 14;

// Return the payday (Friday) for the period that contains a given date
export function getPaydayForDate(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const anchor = new Date(ANCHOR_PAYDAY);
  const diffMs = d - anchor;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const periodsOffset = Math.floor(diffDays / PERIOD_DAYS);
  const payday = new Date(anchor);
  payday.setDate(anchor.getDate() + periodsOffset * PERIOD_DAYS);
  // If date is after the anchor payday in the same period, payday is correct
  // If date is before anchor, we need to go back one period
  if (d > payday) {
    // already correct
  } else if (d < new Date(payday.getTime() - (PERIOD_DAYS - 1) * 86400000)) {
    payday.setDate(payday.getDate() - PERIOD_DAYS);
  }
  return payday.toISOString().slice(0, 10);
}

// Return period start and end (end = payday) for a given payday string
export function getPeriodRange(paydayStr) {
  const end = new Date(paydayStr + "T00:00:00");
  const start = new Date(end);
  start.setDate(end.getDate() - (PERIOD_DAYS - 1));
  return {
    start: start.toISOString().slice(0, 10),
    end: paydayStr,
  };
}

// Format payday label
export function formatPayPeriodLabel(paydayStr) {
  const { start, end } = getPeriodRange(paydayStr);
  const fmt = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const fmtFull = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return `${fmt(start)} – ${fmtFull(end)}`;
}

// Get current open pay period payday
export function getCurrentPayday() {
  return getPaydayForDate(new Date());
}
