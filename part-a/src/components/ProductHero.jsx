// Top of the page: product picture, name, price, flavour picker, quantity + Add to cart, key facts.
// Everything shown comes from the product JSON; discount, savings and price per bottle are computed.
import { useState } from "react";
import { MAX_QTY } from "../lib/cart.js";
import { rupees, safeColor } from "../lib/format.js";
import Bottle from "./Bottle.jsx";
import FlavourList from "./FlavourList.jsx";
import Stars from "./Stars.jsx";

export function averageRating(reviews) {
  return reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
}

export default function ProductHero({ product: p, catalogue, today, onNavigate, onAdd }) {
  const [qty, setQty] = useState(1);   // App gives this component key={product.id}, so qty resets per product
  const flavour = catalogue.find((x) => x.id === p.id)?.short_name || p.name;
  const avg = averageRating(p.reviews);
  const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);

  return (
    <section className="hero" aria-label="Product">
      <figure className="media" style={{ "--tint": safeColor(p.color) }}>
        <div className="bottles">
          <Bottle color={p.color} flavour={flavour} className="side" />
          <Bottle color={p.color} flavour={flavour} className="front" />
          <Bottle color={p.color} flavour={flavour} className="side" />
        </div>
        {off > 0 && <span className="off-badge">{off}% off</span>}
        <figcaption className="sr-only">{p.name}, {p.pack}</figcaption>
      </figure>

      <div className="info">
        {p.reviews.length > 0 && (
          <a className="rating" href="#reviews">
            <Stars rating={avg} label={`Rated ${avg.toFixed(1)} out of 5`} />
            <span>{avg.toFixed(1)} · {p.reviews.length} reviews</span>
          </a>
        )}
        <h1>{p.name}</h1>
        <p className="tagline">{p.tagline}</p>

        <div className="price">
          <strong className="now">{rupees(p.price)}</strong>
          {p.mrp > p.price && <span className="mrp">MRP <s>{rupees(p.mrp)}</s></span>}
          {p.mrp > p.price && <span className="save">Save {rupees(p.mrp - p.price)}</span>}
        </div>
        <p className="per muted">
          {rupees(Math.round(p.price / p.units))} per bottle · {p.pack} · Inclusive of all taxes
        </p>

        {catalogue.length > 1 && (
          <nav className="flavours" aria-label="Choose flavour">
            <p className="label">Flavour</p>
            <FlavourList catalogue={catalogue} currentId={p.id} today={today} onNavigate={onNavigate} />
          </nav>
        )}

        <div className="buy-bar">
          <div className="stepper" role="group" aria-label="Quantity">
            <button type="button" aria-label="Decrease quantity" disabled={qty <= 1}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <output className="qty" aria-live="polite">{qty}</output>
            <button type="button" aria-label="Increase quantity" disabled={qty >= MAX_QTY}
                    onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>+</button>
          </div>
          <button type="button" className="btn btn-dark add" onClick={() => onAdd(qty)}>
            Add to cart · {rupees(p.price * qty)}
          </button>
        </div>

        <ul className="facts" aria-label="Key facts">
          {[p.caffeine, ...p.badges, p.delivery].filter(Boolean).map((f) => <li key={f}>{f}</li>)}
        </ul>
      </div>
    </section>
  );
}
