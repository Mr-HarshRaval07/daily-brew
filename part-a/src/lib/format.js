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

// Reads a ?today= test date. Accepts YYYY-MM-DD (2026-12-14) or DD-MM-YYYY (14-12-2026);
// returns it as YYYY-MM-DD, or null if it isn't a real calendar date (e.g. month 14).
export function toIsoDay(text) {
  const s = String(text ?? "").trim();
  let iso = null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) iso = s;
  else if (/^\d{2}-\d{2}-\d{4}$/.test(s)) iso = `${s.slice(6)}-${s.slice(3, 5)}-${s.slice(0, 2)}`;
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : null;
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
