// One card per product in products/index.json. Each card is a real link (?product=...),
// so it can be shared, bookmarked or opened in a new tab; a plain click switches without a reload.
import { productUrl, rupees, safeColor } from "../lib/format.js";

export default function FlavourList({ catalogue, currentId, today, onNavigate }) {
  function click(e, id) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;  // let "open in new tab" work
    e.preventDefault();
    onNavigate(id);
  }
  return (
    <div className="flavour-list">
      {catalogue.map((item) => (
        <a key={item.id} className="flavour" href={productUrl(item.id, today)}
           aria-current={item.id === currentId ? "page" : undefined} onClick={(e) => click(e, item.id)}>
          <span className="swatch" style={{ background: safeColor(item.color) }} aria-hidden="true" />
          <span className="flavour-name">{item.short_name}</span>
          <span className="flavour-price">{rupees(item.price)}</span>
        </a>
      ))}
    </div>
  );
}
