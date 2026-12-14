// cart.js: tiny cart logic. Pure functions (no DOM, no storage) so they are easy to test.
// A cart is a plain object: { "classic-cold-brew": 2, "hazelnut-cold-brew": 1 }

export const MAX_QTY = 10;  // per product, keeps a typo like 100 from going through

// Returns a NEW cart with qty more of productId (never mutates the old one).
export function addToCart(cart, productId, qty) {
  const n = Math.floor(Number(qty));
  if (!productId || !Number.isFinite(n) || n < 1) return { ...cart };
  const current = cart[productId] || 0;
  return { ...cart, [productId]: Math.min(current + n, MAX_QTY) };
}

// Returns a NEW cart with productId set to exactly qty; 0 or less removes it.
export function setQuantity(cart, productId, qty) {
  const n = Math.floor(Number(qty));
  const next = { ...cart };
  if (!Number.isFinite(n) || n < 1) delete next[productId];
  else next[productId] = Math.min(n, MAX_QTY);
  return next;
}

// Subtotal in rupees. prices = { id: price }. Items with no known price are skipped
// (e.g. a product removed from the catalogue after it was added to the cart).
export function cartSubtotal(cart, prices) {
  return Object.entries(cart).reduce((sum, [id, q]) => sum + (prices[id] ?? 0) * q, 0);
}

export function cartCount(cart) {
  return Object.values(cart).reduce((sum, q) => sum + q, 0);
}

// Reads a cart saved as JSON text; anything broken becomes an empty cart.
export function parseCart(text) {
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const clean = {};
    for (const [id, q] of Object.entries(data)) {
      if (Number.isInteger(q) && q > 0) clean[id] = Math.min(q, MAX_QTY);
    }
    return clean;
  } catch {
    return {};
  }
}
