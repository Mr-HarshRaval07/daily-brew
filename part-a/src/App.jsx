// App.jsx: loads the catalogue, banner config and product JSON, and owns the page state
// (which product, the cart, the cart panel, the toast). Components only display what they get.
// React escapes every text value, and nothing uses dangerouslySetInnerHTML, so JSON text can't inject HTML.
import { useCallback, useEffect, useRef, useState } from "react";
import { addToCart, cartCount, parseCart } from "./lib/cart.js";
import { isBannerActive } from "./lib/banner.js";
import { productUrl } from "./lib/format.js";
import Header from "./components/Header.jsx";
import OfferBanner from "./components/OfferBanner.jsx";
import ProductHero from "./components/ProductHero.jsx";
import ProductDetails from "./components/ProductDetails.jsx";
import CartDialog from "./components/CartDialog.jsx";
import NotFound from "./components/NotFound.jsx";
import DateInfo from "./components/DateInfo.jsx";

const CART_KEY = "dailybrew-cart";
const DEFAULT_PRODUCT = "classic-cold-brew";

// ?today=2027-01-05 pretends it is that date (to demo the banner hiding itself).
const params = new URLSearchParams(location.search);
// Also accept it when typed after the #, e.g. "#reviews?today=2027-01-01" (an easy mistake to make).
const hashParams = new URLSearchParams(location.hash.split("?")[1] || "");
const today = params.get("today") || hashParams.get("today");
const now = today ? new Date(`${today}T12:00:00+05:30`) : new Date();
// The date the page is using, as YYYY-MM-DD in India time (for the footer line).
const dayShown = today || new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10);

const productFromUrl = () => new URLSearchParams(location.search).get("product") || DEFAULT_PRODUCT;

async function loadJSON(path) {
  const res = await fetch(path);   // relative path: works in dev, in dist/ and on any sub-path
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

export default function App() {
  const [catalogue, setCatalogue] = useState(null);   // public/products/index.json
  const [banner, setBanner] = useState(null);         // public/config/banner.json
  const [productId, setProductId] = useState(productFromUrl);
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");    // loading | ready | not-found | error
  const [cart, setCart] = useState(() => parseCart(localStorage.getItem(CART_KEY)));
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef();

  const showToast = useCallback((message) => {
    setToast(message);                         // role="status": screen readers announce it
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2500);
  }, []);

  // 1. Catalogue + banner config, once.
  useEffect(() => {
    Promise.all([loadJSON("products/index.json"), loadJSON("config/banner.json")])
      .then(([items, offer]) => { setCatalogue(items); setBanner(offer); })
      .catch((err) => { console.error(err); setStatus("error"); });   // details for developers only
  }, []);

  // 2. The product JSON, whenever the chosen product changes.
  //    index.json is the catalogue: a product not listed there is "not available".
  useEffect(() => {
    if (!catalogue) return;
    if (!catalogue.some((p) => p.id === productId)) { setStatus("not-found"); return; }
    let current = true;                      // ignore a slow response for a product we already left
    setStatus("loading");
    loadJSON(`products/${productId}.json`)
      .then((p) => { if (current) { setProduct(p); setStatus("ready"); } })
      .catch((err) => { if (current) { console.error(err); setStatus("error"); } });
    return () => { current = false; };
  }, [catalogue, productId]);

  // Save the cart in the browser after every change.
  useEffect(() => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }, [cart]);

  // Browser Back/Forward between products.
  useEffect(() => {
    const onPop = () => setProductId(productFromUrl());
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    document.title = status === "ready" ? `${product.name} | Daily Brew`
      : status === "not-found" ? "Product not available | Daily Brew" : "Daily Brew";
  }, [status, product]);

  // Switch product without a full reload; the URL stays shareable (?product=...).
  const navigate = useCallback((id) => {
    history.pushState(null, "", productUrl(id, today));
    setProductId(id);
    scrollTo({ top: 0 });
  }, []);

  const shortName = (id) => catalogue?.find((x) => x.id === id)?.short_name || id;

  function handleAdd(qty) {
    setCart((c) => addToCart(c, product.id, qty));
    showToast(`Added ${qty} × ${shortName(product.id)} Cold Brew to your cart`);
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to product</a>
      {banner && isBannerActive(banner, now) && <OfferBanner banner={banner} onToast={showToast} />}
      <Header count={cartCount(cart)} onOpenCart={() => setCartOpen(true)} />
      {today && banner && (
        // Only with ?today= in the URL: shows which date the page is pretending it is (for testing/demos).
        <DateInfo className="test-note" label="Test date" day={today} banner={banner}
                  active={isBannerActive(banner, now)}
                  hint={<>Set by <code className="nowrap">?today=</code> in the URL. Remove it to use today's date.</>} />
      )}

      <main id="main" className="container" tabIndex={-1}>
        {status === "loading" && <div className="skeleton" aria-label="Loading product" />}
        {status === "error" && (
          <section className="panel message" role="alert">
            <h1>Sorry, the page could not load</h1>
            <p className="muted">Something went wrong on our side. Please try again in a moment.</p>
            <button type="button" className="btn btn-dark" onClick={() => location.reload()}>Try again</button>
          </section>
        )}
        {status === "not-found" && <NotFound catalogue={catalogue} today={today} onNavigate={navigate} />}
        {status === "ready" && (
          <>
            <ProductHero key={product.id} product={product} catalogue={catalogue} today={today}
                         onNavigate={navigate} onAdd={handleAdd} />
            <ProductDetails product={product} />
          </>
        )}
      </main>

      <footer className="footer container">
        {banner && (
          <DateInfo className="footer-date" label={today ? "Test date" : "Today"} day={dayShown} banner={banner}
                    active={isBannerActive(banner, now)}
                    hint={<>Test another date: add <code className="nowrap">?today=YYYY-MM-DD</code> to the URL</>} />
        )}
        <p>Daily Brew is a made-up brand for a take-home assignment. Checkout is not part of this demo.</p>
      </footer>

      {catalogue && (
        <CartDialog open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} setCart={setCart}
                    catalogue={catalogue} onToast={showToast} />
      )}
      <div className={toast ? "toast show" : "toast"} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
