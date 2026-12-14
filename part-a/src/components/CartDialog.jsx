// Cart panel: native <dialog> (Esc closes it and keyboard focus stays inside).
// Bottom sheet on phones, side panel from 768 px (see styles.css).
import { useEffect, useRef } from "react";
import { cartCount, cartSubtotal, MAX_QTY, setQuantity } from "../lib/cart.js";
import { COUPON_FROM, FREE_SHIPPING_FROM, SHIPPING_FEE, rupees, safeColor } from "../lib/format.js";

export default function CartDialog({ open, onClose, cart, setCart, catalogue, onToast }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const byId = Object.fromEntries(catalogue.map((p) => [p.id, p]));
  const prices = Object.fromEntries(catalogue.map((p) => [p.id, p.price]));
  const subtotal = cartSubtotal(cart, prices);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const change = (id, qty) => setCart((c) => setQuantity(c, id, qty));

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
            <dl className="totals">
              <dt>Subtotal</dt><dd>{rupees(subtotal)}</dd>
              <dt>Shipping</dt><dd>{shipping ? rupees(shipping) : "Free"}</dd>
              <dt className="total">Total</dt><dd className="total">{rupees(subtotal + shipping)}</dd>
            </dl>
            <p className="cart-hint">
              {subtotal > COUPON_FROM
                ? "You can use code BREW15 at checkout for 15% off."
                : `Add ${rupees(COUPON_FROM - subtotal + 1)} more to use code BREW15 (15% off above ₹999).`}
            </p>
            <button type="button" className="btn btn-dark wide" onClick={() => onToast("Checkout isn't part of this demo")}>
              Checkout
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
