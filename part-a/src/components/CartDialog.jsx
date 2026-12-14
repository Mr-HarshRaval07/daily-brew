// Cart panel: native <dialog> (Esc closes it and keyboard focus stays inside).
// Bottom sheet on phones, side panel from 768 px (see styles.css).
// Coupon: one code per order, checked by checkCoupon() against the offer in config/banner.json.
import { useEffect, useRef, useState } from "react";
import { cartCount, cartSubtotal, MAX_QTY, setQuantity } from "../lib/cart.js";
import { checkCoupon } from "../lib/coupon.js";
import { isBannerActive } from "../lib/banner.js";
import { FREE_SHIPPING_FROM, SHIPPING_FEE, formatDay, rupees, safeColor } from "../lib/format.js";

// What to tell the customer for each checkCoupon() result.
function couponMessage(result, code, offer) {
  switch (result.reason) {
    case "ok": return `${code} applied: you save ${rupees(result.discount)}.`;
    case "empty": return "Please enter a code.";
    case "invalid": return `"${code}" isn't a valid code.`;
    case "inactive": return offer?.code
      ? `${offer.code} works only from ${formatDay(offer.start)} to ${formatDay(offer.end)}.`
      : "This code isn't active right now.";
    case "minimum": return `${code} needs an order above ${rupees(offer.min_order ?? 999)}. Add ${rupees(result.needed)} more.`;
    default: return "";
  }
}

export default function CartDialog({ open, onClose, cart, setCart, catalogue, onToast,
                                     offer, now, couponCode, setCouponCode }) {
  const ref = useRef(null);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState(null);   // { text, ok } after pressing Apply

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const byId = Object.fromEntries(catalogue.map((p) => [p.id, p]));
  const prices = Object.fromEntries(catalogue.map((p) => [p.id, p.price]));
  const subtotal = cartSubtotal(cart, prices);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;   // based on the subtotal
  const change = (id, qty) => setCart((c) => setQuantity(c, id, qty));

  // An old "applied"/"invalid" message no longer fits once the cart total changes.
  useEffect(() => { setMessage(null); }, [subtotal]);

  // The applied code is checked again on every change (e.g. quantity lowered below ₹999).
  const applied = couponCode ? checkCoupon(couponCode, subtotal, offer, now) : null;
  const discount = applied?.ok ? applied.discount : 0;
  const offerLive = Boolean(offer) && isBannerActive(offer, now);

  function apply(e) {
    e.preventDefault();
    const code = input.trim().toUpperCase();
    const result = checkCoupon(code, subtotal, offer, now);
    setMessage({ text: couponMessage(result, code, offer), ok: result.ok });
    if (result.ok) { setCouponCode(code); setInput(""); }
  }

  function removeCode() {
    setCouponCode("");
    setMessage({ text: "Code removed.", ok: true });
  }

  return (
    <dialog ref={ref} className="cart-dialog" aria-labelledby="cart-title" onClose={onClose}
            onClick={(e) => { if (e.target === ref.current) onClose(); }}>  {/* tap on the backdrop */}
      <div className="cart-head">
        <h2 id="cart-title">Your cart</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close cart">✕</button>
      </div>

      {cartCount(cart) === 0 ? (
        <p className="cart-empty muted">Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart-items">
            {Object.entries(cart).map(([id, qty]) => {
              const p = byId[id];   // undefined if the product was removed from the catalogue
              const name = p ? `${p.short_name} Cold Brew` : id;
              return (
                <li key={id} className="cart-item">
                  <span className="swatch" style={{ background: safeColor(p?.color) }} aria-hidden="true" />
                  <div>
                    <p className="cart-name">{name}</p>
                    <p className="muted small">{p ? `${rupees(p.price)} each · 200 ml × 6` : "No longer available"}</p>
                  </div>
                  <p className="cart-line">{p ? rupees(p.price * qty) : "–"}</p>
                  <div className="stepper small" role="group" aria-label={`Quantity of ${name}`}>
                    <button type="button" aria-label="Decrease quantity" onClick={() => change(id, qty - 1)}>−</button>
                    <output className="qty">{qty}</output>
                    <button type="button" aria-label="Increase quantity" disabled={qty >= MAX_QTY || !p}
                            onClick={() => change(id, qty + 1)}>+</button>
                  </div>
                  <button type="button" className="link-btn" aria-label={`Remove ${name} from cart`}
                          onClick={() => { change(id, 0); onToast("Removed from cart"); }}>Remove</button>
                </li>
              );
            })}
          </ul>

          <div className="cart-foot">
            {/* ----- coupon ----- */}
            {couponCode ? (
              <div className={applied.ok ? "coupon-applied" : "coupon-applied warn"}>
                <span>
                  {applied.ok
                    ? <><strong>{couponCode}</strong> applied · −{rupees(discount)}</>
                    : couponMessage(applied, couponCode, offer)}
                </span>
                <button type="button" className="link-btn" onClick={removeCode}>Remove code</button>
              </div>
            ) : (
              <form className="coupon" onSubmit={apply}>
                <label htmlFor="coupon-input" className="sr-only">Coupon code</label>
                <input id="coupon-input" value={input} onChange={(e) => setInput(e.target.value)}
                       placeholder="Coupon code" autoComplete="off" autoCapitalize="characters" />
                <button type="submit" className="btn btn-light">Apply</button>
              </form>
            )}
            <p className={message ? (message.ok ? "coupon-msg ok" : "coupon-msg err") : "coupon-msg"}
               role="status" aria-live="polite">{message?.text}</p>

            <dl className="totals">
              <dt>Subtotal</dt><dd>{rupees(subtotal)}</dd>
              {discount > 0 && <><dt>Discount ({couponCode})</dt><dd className="discount">−{rupees(discount)}</dd></>}
              <dt>Shipping</dt><dd>{shipping ? rupees(shipping) : "Free"}</dd>
              <dt className="total">Total</dt><dd className="total">{rupees(subtotal - discount + shipping)}</dd>
            </dl>

            {/* The BREW15 hint only appears while the offer is live (same dates as the banner). */}
            {offerLive && !couponCode && (
              <p className="cart-hint">
                {subtotal > (offer.min_order ?? 999)
                  ? `Use code ${offer.code} for ${offer.percent ?? 15}% off.`
                  : `Add ${rupees((offer.min_order ?? 999) - subtotal + 1)} more to use code ${offer.code} (${offer.percent ?? 15}% off above ${rupees(offer.min_order ?? 999)}).`}
              </p>
            )}
            <button type="button" className="btn btn-dark wide" onClick={() => onToast("Checkout isn't part of this demo")}>
              Checkout · {rupees(subtotal - discount + shipping)}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
