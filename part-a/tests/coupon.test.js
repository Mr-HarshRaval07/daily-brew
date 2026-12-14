import { test } from "node:test";
import assert from "node:assert/strict";
import { checkCoupon } from "../src/lib/coupon.js";

const offer = { enabled: true, code: "BREW15", percent: 15, min_order: 999, start: "2026-12-01", end: "2026-12-31", utc_offset: "+05:30" };
const inOffer = new Date("2026-12-15T12:00:00+05:30");
const after = new Date("2027-01-01T12:00:00+05:30");

test("BREW15 gives 15% off above ₹999 during the offer (any letter case)", () => {
  assert.deepEqual(checkCoupon("brew15 ", 1080, offer, inOffer), { ok: true, discount: 162, reason: "ok" });
});

test("₹999 exactly is not 'above ₹999'; says how much more to add", () => {
  const r = checkCoupon("BREW15", 999, offer, inOffer);
  assert.equal(r.reason, "minimum");
  assert.equal(r.needed, 1);
  assert.equal(checkCoupon("BREW15", 540, offer, inOffer).needed, 460);
});

test("outside the offer dates, or with the offer disabled, the code does not work", () => {
  assert.equal(checkCoupon("BREW15", 1080, offer, after).reason, "inactive");
  assert.equal(checkCoupon("BREW15", 1080, { ...offer, enabled: false }, inOffer).reason, "inactive");
});

test("unknown or empty codes are rejected without a discount", () => {
  assert.equal(checkCoupon("FREE100", 5000, offer, inOffer).reason, "invalid");
  assert.equal(checkCoupon("  ", 5000, offer, inOffer).reason, "empty");
  assert.equal(checkCoupon("BREW15", 5000, null, inOffer).reason, "invalid");
});
