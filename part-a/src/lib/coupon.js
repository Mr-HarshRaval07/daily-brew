// coupon.js: checks a coupon code against the offer in config/banner.json. Pure function (no DOM),
// tested in tests/coupon.test.js. Rules follow the Part B knowledge base (kb-013):
// BREW15 = 15% off orders ABOVE ₹999, one coupon per order, and (here) only while the offer is live.
import { isBannerActive } from "./banner.js";

// Returns { ok, discount, reason, needed }:
//   reason "ok" | "empty" | "invalid" | "inactive" | "minimum"; needed = rupees still to add for "minimum".
export function checkCoupon(input, subtotal, offer, now = new Date()) {
  const code = String(input ?? "").trim().toUpperCase();
  if (!code) return { ok: false, discount: 0, reason: "empty" };
  if (!offer || !offer.code || code !== String(offer.code).toUpperCase()) {
    return { ok: false, discount: 0, reason: "invalid" };
  }
  if (!isBannerActive(offer, now)) return { ok: false, discount: 0, reason: "inactive" };
  const min = offer.min_order ?? 999;
  const percent = offer.percent ?? 15;
  if (!(subtotal > min)) return { ok: false, discount: 0, reason: "minimum", needed: min - subtotal + 1 };
  return { ok: true, discount: Math.round((subtotal * percent) / 100), reason: "ok" };
}
