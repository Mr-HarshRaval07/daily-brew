// Run: cd part-a; node --test   (Node's built-in test runner, no packages)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isBannerActive } from "../src/lib/banner.js";

const banner = { enabled: true, start: "2026-12-01", end: "2026-12-31", utc_offset: "+05:30" };
const ist = (s) => new Date(s + "+05:30");

test("shows inside the dates", () => {
  assert.equal(isBannerActive(banner, ist("2026-12-15T10:00:00")), true);
});

test("first and last day are included (whole days, IST)", () => {
  assert.equal(isBannerActive(banner, ist("2026-12-01T00:00:00")), true);
  assert.equal(isBannerActive(banner, ist("2026-12-31T23:59:59")), true);
});

test("hidden before start and after end", () => {
  assert.equal(isBannerActive(banner, ist("2026-11-30T23:59:59")), false);
  assert.equal(isBannerActive(banner, ist("2027-01-01T00:00:00")), false);
});

test("time zone: 31 Dec 20:00 UTC is already 1 Jan in India, so hidden", () => {
  assert.equal(isBannerActive(banner, new Date("2026-12-31T20:00:00Z")), false);
});

test("kill switch and bad config keep it hidden", () => {
  assert.equal(isBannerActive({ ...banner, enabled: false }, ist("2026-12-15T10:00:00")), false);
  assert.equal(isBannerActive({ ...banner, end: "not-a-date" }, ist("2026-12-15T10:00:00")), false);
  assert.equal(isBannerActive(null), false);
});

test("every product JSON has the fields the template needs", () => {
  const index = JSON.parse(readFileSync(new URL("../public/products/index.json", import.meta.url), "utf-8"));
  for (const { id } of index) {
    const p = JSON.parse(readFileSync(new URL(`../public/products/${id}.json`, import.meta.url), "utf-8"));
    for (const key of ["name", "tagline", "pack", "units", "price", "mrp", "color", "badges", "ingredients", "caffeine", "how_to_serve", "delivery", "reviews"]) {
      assert.ok(key in p, `${id} is missing ${key}`);
    }
    assert.equal(p.benefits.length, 3, `${id}: 3 benefits`);
    assert.equal(p.faqs.length, 4, `${id}: 4 FAQs`);
    assert.ok(p.price < p.mrp, `${id}: price below MRP`);
  }
});
