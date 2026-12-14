// format.js: small pure helpers shared by the components.

export const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");

// Only accept "#rrggbb" from JSON, so a bad value can't break the styling.
export const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#3b2416");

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
