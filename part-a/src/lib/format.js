// format.js: small pure helpers shared by the components.

export const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");

// Only accept "#rrggbb" from JSON, so a bad value can't break the styling.
export const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#3b2416");

// "2026-12-31" -> "31 Dec 2026" (read as a calendar day, so the time zone can't shift it).
// Anything that isn't a valid YYYY-MM-DD is returned unchanged.
export function formatDay(day) {
  const d = new Date(`${day}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "") || Number.isNaN(d.getTime())) return day;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

// Builds "?product=...&today=..." (keeps the ?today= test date while switching products).
export function productUrl(id, today) {
  const q = new URLSearchParams({ product: id });
  if (today) q.set("today", today);
  return "?" + q.toString();
}

// Shipping and coupon rules shown in the cart match the Part B knowledge base (kb-013, kb-015).
export const FREE_SHIPPING_FROM = 499;
export const SHIPPING_FEE = 49;
export const COUPON_FROM = 999;
