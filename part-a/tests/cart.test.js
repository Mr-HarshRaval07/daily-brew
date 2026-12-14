// Run: cd part-a; node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { addToCart, cartCount, parseCart, MAX_QTY } from "../src/lib/cart.js";

test("adds a product and counts items", () => {
  let cart = addToCart({}, "classic-cold-brew", 2);
  cart = addToCart(cart, "hazelnut-cold-brew", 1);
  cart = addToCart(cart, "classic-cold-brew", 1);
  assert.deepEqual(cart, { "classic-cold-brew": 3, "hazelnut-cold-brew": 1 });
  assert.equal(cartCount(cart), 4);
});

test("does not change the old cart", () => {
  const before = { "classic-cold-brew": 1 };
  addToCart(before, "classic-cold-brew", 1);
  assert.deepEqual(before, { "classic-cold-brew": 1 });
});

test("ignores zero, negative and non-numbers; caps at MAX_QTY", () => {
  assert.deepEqual(addToCart({}, "classic-cold-brew", 0), {});
  assert.deepEqual(addToCart({}, "classic-cold-brew", -3), {});
  assert.deepEqual(addToCart({}, "classic-cold-brew", "abc"), {});
  assert.equal(addToCart({}, "classic-cold-brew", 99)["classic-cold-brew"], MAX_QTY);
});

test("a broken saved cart becomes empty instead of crashing", () => {
  assert.deepEqual(parseCart(null), {});
  assert.deepEqual(parseCart("not json"), {});
  assert.deepEqual(parseCart("[1,2]"), {});
  assert.deepEqual(parseCart('{"classic-cold-brew": 2, "bad": -1, "x": "y"}'), { "classic-cold-brew": 2 });
});

test("setQuantity sets, caps and removes", async () => {
  const { setQuantity } = await import("../src/lib/cart.js");
  assert.deepEqual(setQuantity({ a: 2 }, "a", 5), { a: 5 });
  assert.deepEqual(setQuantity({ a: 2 }, "a", 0), {});
  assert.deepEqual(setQuantity({ a: 2, b: 1 }, "a", -1), { b: 1 });
  assert.equal(setQuantity({}, "a", 50).a, MAX_QTY);
});

test("cartSubtotal uses prices and skips unknown products", async () => {
  const { cartSubtotal } = await import("../src/lib/cart.js");
  const prices = { "classic-cold-brew": 540, "hazelnut-cold-brew": 600 };
  assert.equal(cartSubtotal({ "classic-cold-brew": 2, "hazelnut-cold-brew": 1 }, prices), 1680);
  assert.equal(cartSubtotal({ "removed-product": 3 }, prices), 0);
  assert.equal(cartSubtotal({}, prices), 0);
});
