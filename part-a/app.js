// app.js: renders the product page from JSON, shows the offer banner when active,
// and runs a small cart saved in the browser (localStorage).
// Content is inserted with textContent (never innerHTML), so text in the JSON can't inject HTML.
import { isBannerActive } from "./banner.js";
import { addToCart, setQuantity, cartSubtotal, cartCount, parseCart, MAX_QTY } from "./cart.js";

const params = new URLSearchParams(location.search);
const productId = params.get("product") || "classic-cold-brew";
// ?today=2027-01-05 pretends it is that date (to demo the banner hiding itself).
const today = params.get("today");
const now = today ? new Date(`${today}T12:00:00+05:30`) : new Date();
const CART_KEY = "dailybrew-cart";

// ---------- small helpers ----------

// el("p", "class-name", "text") -> <p class="class-name">text</p>
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const rupees = (n) => "₹" + n.toLocaleString("en-IN");

// Only accept "#rrggbb" from JSON, so a bad value can't break the drawing.
const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#3b2416");

// Stars that screen readers read as "Rated 4.7 out of 5" instead of "star star star..."
function stars(rating, label) {
  const s = el("span", "stars", "★".repeat(Math.round(rating)) + "☆".repeat(5 - Math.round(rating)));
  s.setAttribute("role", "img");
  s.setAttribute("aria-label", label || `Rated ${rating} out of 5`);
  return s;
}

function section(id, title, ...children) {
  const s = el("section", "card");
  s.id = id;
  s.setAttribute("aria-labelledby", id + "-title");
  const h = el("h2", null, title);
  h.id = id + "-title";
  s.append(h, ...children);
  return s;
}

let toastTimer;
function toast(message) {
  const box = document.getElementById("toast");
  box.textContent = message;       // role="status": screen readers announce it
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2500);
}

async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

// ---------- cart ----------

function loadCart() {
  return parseCart(localStorage.getItem(CART_KEY));
}

function showCartCount(cart) {
  const n = cartCount(cart);
  document.getElementById("cart-count").textContent = n;
  document.getElementById("cart-link").setAttribute("aria-label", `Cart, ${n} item${n === 1 ? "" : "s"}`);
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  showCartCount(cart);
}

// Shipping and coupon rules shown in the cart match the knowledge base (kb-013, kb-015).
const FREE_SHIPPING_FROM = 499;
const SHIPPING_FEE = 49;
const COUPON_FROM = 999;

// Fills the cart panel. Called when it opens and after every change inside it.
function renderCart(products) {
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const prices = Object.fromEntries(products.map((p) => [p.id, p.price]));
  const cart = loadCart();
  const items = document.getElementById("cart-items");
  const foot = document.getElementById("cart-foot");
  items.replaceChildren();
  foot.replaceChildren();

  if (cartCount(cart) === 0) {
    items.append(el("li", "cart-empty", "Your cart is empty."));
    return;
  }

  for (const [id, qty] of Object.entries(cart)) {
    const p = byId[id];
    const li = el("li", "cart-item");
    const swatch = el("span", "swatch");
    swatch.style.background = safeColor(p?.color);
    const text = el("div", "cart-text");
    text.append(el("p", "cart-name", p ? `${p.short_name} Cold Brew` : id),
                el("p", "cart-sub", p ? `${rupees(p.price)} each · 200 ml × 6` : "No longer available"));

    const stepper = el("div", "stepper small");
    stepper.setAttribute("role", "group");
    stepper.setAttribute("aria-label", `Quantity of ${p ? p.short_name : id}`);
    const minus = el("button", null, "−");
    const plus = el("button", null, "+");
    minus.type = plus.type = "button";
    minus.setAttribute("aria-label", "Decrease quantity");
    plus.setAttribute("aria-label", "Increase quantity");
    plus.disabled = qty >= MAX_QTY || !p;
    minus.onclick = () => { saveCart(setQuantity(loadCart(), id, qty - 1)); renderCart(products); };
    plus.onclick = () => { saveCart(setQuantity(loadCart(), id, qty + 1)); renderCart(products); };
    stepper.append(minus, el("output", "qty", String(qty)), plus);

    const remove = el("button", "link-btn", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${p ? p.short_name : id} from cart`);
    remove.onclick = () => {
      saveCart(setQuantity(loadCart(), id, 0));
      renderCart(products);
      toast("Removed from cart");
    };

    const line = el("p", "cart-line", p ? rupees(p.price * qty) : "–");
    li.append(swatch, text, line, stepper, remove);
    items.append(li);
  }

  const subtotal = cartSubtotal(cart, prices);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const rows = el("dl", "totals");
  rows.append(el("dt", null, "Subtotal"), el("dd", null, rupees(subtotal)),
              el("dt", null, "Shipping"), el("dd", null, shipping ? rupees(shipping) : "Free"),
              el("dt", "total", "Total"), el("dd", "total", rupees(subtotal + shipping)));
  const hint = subtotal > COUPON_FROM
    ? "You can use code BREW15 at checkout for 15% off."
    : `Add ${rupees(COUPON_FROM - subtotal + 1)} more to use code BREW15 (15% off above ₹999).`;
  const checkout = el("button", "add", "Checkout");
  checkout.type = "button";
  checkout.onclick = () => toast("Checkout isn't part of this demo");
  foot.append(rows, el("p", "cart-hint", hint), checkout);
}

function setupCart(products) {
  const dialog = document.getElementById("cart-dialog");
  document.getElementById("cart-link").onclick = () => {
    renderCart(products);
    dialog.showModal();          // traps focus inside; Esc closes it
  };
  document.getElementById("cart-close").onclick = () => dialog.close();
  // Tap on the dark backdrop (outside the panel) closes it too
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
}

// Shown when ?product= names something that is not in products/index.json
function renderNotFound(products) {
  document.title = "Product not available | Daily Brew";
  const main = document.getElementById("product");
  const box = el("section", "card not-found");
  box.append(el("h1", null, "This product isn't available"),
             el("p", "muted", "It may have been removed. Have a look at what we have:"));
  const list = el("div", "flavour-list");
  for (const item of products) {
    const a = el("a", "flavour");
    a.href = `?product=${encodeURIComponent(item.id)}`;
    const swatch = el("span", "swatch");
    swatch.style.background = safeColor(item.color);
    a.append(swatch, el("span", "flavour-name", item.short_name), el("span", "flavour-price", rupees(item.price)));
    list.append(a);
  }
  box.append(list);
  main.replaceChildren(box);
}

// ---------- page sections ----------

function renderBanner(banner) {
  const box = document.getElementById("offer-banner");
  if (!isBannerActive(banner, now)) return;   // stays hidden
  box.append(el("span", null, banner.text));
  const copy = el("button", "copy", "Copy code");
  copy.type = "button";
  copy.setAttribute("aria-label", `Copy code ${banner.code}`);
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(banner.code);
      toast(`Code ${banner.code} copied`);
    } catch {
      toast(`Your code is ${banner.code}`);   // clipboard can be blocked; still tell them
    }
  };
  box.append(copy);
  box.hidden = false;
}

function bottle(p, flavour) {
  const svg = document.getElementById("bottle-template").content.firstElementChild.cloneNode(true);
  svg.querySelector(".bottle-body").setAttribute("fill", safeColor(p.color));
  svg.querySelector(".bottle-flavour").textContent = flavour.toUpperCase();
  return svg;
}

function flavourPicker(products) {
  const nav = el("nav", "flavours");
  nav.setAttribute("aria-label", "Choose flavour");
  nav.append(el("p", "label", "Flavour"));
  const list = el("div", "flavour-list");
  for (const item of products) {
    const a = el("a", "flavour");
    a.href = `?product=${encodeURIComponent(item.id)}${today ? "&today=" + encodeURIComponent(today) : ""}`;
    if (item.id === productId) a.setAttribute("aria-current", "page");
    const swatch = el("span", "swatch");
    swatch.style.background = safeColor(item.color);
    a.append(swatch, el("span", "flavour-name", item.short_name), el("span", "flavour-price", rupees(item.price)));
    list.append(a);
  }
  nav.append(list);
  return nav;
}

function buyBox(p, flavourName) {
  const box = el("div", "buy-bar");
  let qty = 1;

  const stepper = el("div", "stepper");
  stepper.setAttribute("role", "group");
  stepper.setAttribute("aria-label", "Quantity");
  const minus = el("button", null, "−");
  const plus = el("button", null, "+");
  minus.type = plus.type = "button";
  minus.setAttribute("aria-label", "Decrease quantity");
  plus.setAttribute("aria-label", "Increase quantity");
  const count = el("output", "qty", "1");
  count.setAttribute("aria-live", "polite");
  stepper.append(minus, count, plus);

  const add = el("button", "add");
  add.type = "button";

  function update() {
    count.textContent = qty;
    minus.disabled = qty <= 1;
    plus.disabled = qty >= MAX_QTY;
    add.textContent = `Add to cart · ${rupees(p.price * qty)}`;
  }
  minus.onclick = () => { qty = Math.max(1, qty - 1); update(); };
  plus.onclick = () => { qty = Math.min(MAX_QTY, qty + 1); update(); };
  add.onclick = () => {
    saveCart(addToCart(loadCart(), p.id, qty));
    toast(`Added ${qty} × ${flavourName} Cold Brew to your cart`);
  };
  update();

  box.append(stepper, add);
  return box;
}

function renderProduct(p, products) {
  document.title = `${p.name} | Daily Brew`;
  const flavourName = (products.find((x) => x.id === p.id) || {}).short_name || p.name;
  const main = document.getElementById("product");
  main.replaceChildren();

  const avg = p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length;
  const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);

  // ----- hero -----
  const hero = el("section", "hero");
  hero.setAttribute("aria-label", "Product");

  const media = el("figure", "media");
  media.style.setProperty("--tint", safeColor(p.color));
  media.append(bottle(p, flavourName), el("span", "off-badge", `${off}% off`));

  const info = el("div", "info");
  const rating = el("a", "rating");
  rating.href = "#reviews";
  rating.append(stars(avg, `Rated ${avg.toFixed(1)} out of 5`),
                el("span", null, `${avg.toFixed(1)} · ${p.reviews.length} reviews`));

  const price = el("div", "price");
  const now_ = el("strong", "now", rupees(p.price));
  const mrp = el("span", "mrp");
  mrp.append("MRP ", el("s", null, rupees(p.mrp)));
  price.append(now_, mrp, el("span", "save", `Save ${rupees(p.mrp - p.price)}`));

  const per = el("p", "per", `${rupees(Math.round(p.price / p.units))} per bottle · ${p.pack} · Inclusive of all taxes`);

  const facts = el("ul", "facts");
  facts.setAttribute("aria-label", "Key facts");
  [p.caffeine, ...p.badges, p.delivery].forEach((f) => facts.append(el("li", null, f)));

  info.append(rating, el("h1", null, p.name), el("p", "tagline", p.tagline),
              price, per, flavourPicker(products), buyBox(p, flavourName), facts);
  hero.append(media, info);

  // ----- details -----
  const benefits = el("ul", "benefits");
  p.benefits.forEach((b) => {
    const li = el("li");
    li.append(el("h3", null, b.title), el("p", null, b.text));
    benefits.append(li);
  });

  const ingredients = el("dl", "ingredients");
  ingredients.append(el("dt", null, "Ingredients"), el("dd", null, p.ingredients),
                     el("dt", null, "Caffeine"), el("dd", null, p.caffeine));

  const steps = el("ol", "steps");
  p.how_to_serve.forEach((s) => steps.append(el("li", null, s)));

  const faqs = el("div", "faqs");   // <details> opens/closes with keyboard and mouse, no JS
  p.faqs.forEach((f) => {
    const d = el("details");
    d.append(el("summary", null, f.q), el("p", null, f.a));
    faqs.append(d);
  });

  const reviews = el("div", "reviews");
  const summary = el("div", "review-summary");
  summary.append(el("strong", "big", avg.toFixed(1)), stars(avg, `Rated ${avg.toFixed(1)} out of 5`),
                 el("span", null, `Based on ${p.reviews.length} reviews`));
  reviews.append(summary);
  const list = el("ul", "review-list");
  p.reviews.forEach((r) => {
    const li = el("li", "review");
    li.append(stars(r.rating), el("p", null, r.text), el("p", "who", r.name));
    list.append(li);
  });
  reviews.append(list);

  main.append(
    hero,
    section("benefits", "Why you'll love it", benefits),
    section("ingredients", "What's inside", ingredients),
    section("serve", "How to serve", steps),
    section("faqs", "Questions", faqs),
    section("reviews", "Reviews", reviews),
  );
}

async function main() {
  showCartCount(loadCart());
  try {
    const [products, banner] = await Promise.all([
      loadJSON("products/index.json"), loadJSON("config/banner.json")]);
    renderBanner(banner);
    setupCart(products);
    // products/index.json is the catalogue: a product not listed there is not for sale
    if (!products.some((p) => p.id === productId)) return renderNotFound(products);
    renderProduct(await loadJSON(`products/${productId}.json`), products);
  } catch (err) {
    const hint = location.protocol === "file:"
      ? " Open it through a local server (python -m http.server 8001), not by double-clicking the file."
      : " Please try again in a moment.";
    document.getElementById("product").replaceChildren(el("p", "error",
      `Sorry, the page could not load (${err.message}).` + hint));
  }
}

main();
