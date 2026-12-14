// The brief's required content for the Classic product, checked against the JSON (not the page).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf-8"));

test("Classic Cold Brew JSON matches the brief (₹540, MRP ₹600, 200 ml × 6)", () => {
  const p = read("../public/products/classic-cold-brew.json");
  assert.equal(p.name, "Daily Brew Classic Cold Brew");
  assert.equal(p.price, 540);
  assert.equal(p.mrp, 600);
  assert.equal(p.pack, "200 ml × 6 pack");
  assert.ok(p.reviews.length >= 1 && p.reviews.every((r) => r.rating >= 1 && r.rating <= 5));
});

test("catalogue prices match each product's own JSON", () => {
  for (const item of read("../public/products/index.json")) {
    const p = read(`../public/products/${item.id}.json`);
    assert.equal(p.id, item.id);
    assert.equal(p.price, item.price, `${item.id}: index.json price differs`);
  }
});

test("formatDay shows a config date the way the banner prints it", async () => {
  const { formatDay } = await import("../src/lib/format.js");
  assert.equal(formatDay("2026-12-31"), "31 Dec 2026");
  assert.equal(formatDay("2027-01-01"), "1 Jan 2027");
  assert.equal(formatDay("not-a-date"), "not-a-date");
});

test("toIsoDay accepts real dates in YYYY-MM-DD or DD-MM-YYYY and rejects impossible ones", async () => {
  const { toIsoDay } = await import("../src/lib/format.js");
  assert.equal(toIsoDay("2026-12-14"), "2026-12-14");
  assert.equal(toIsoDay("14-12-2026"), "2026-12-14");
  assert.equal(toIsoDay("2026-14-12"), null);   // month 14
  assert.equal(toIsoDay("2026-02-30"), null);   // no 30 Feb
  assert.equal(toIsoDay("tomorrow"), null);
  assert.equal(toIsoDay(null), null);
});
