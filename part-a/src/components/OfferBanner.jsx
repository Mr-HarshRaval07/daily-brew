// Rendered only when isBannerActive() says the offer is live (see App.jsx),
// so a broken config or a JS error means no banner, never a stale offer.
import { formatDay } from "../lib/format.js";

export default function OfferBanner({ banner, onToast }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(banner.code);
      onToast(`Code ${banner.code} copied`);
    } catch {
      onToast(`Your code is ${banner.code}`);   // clipboard can be blocked; still tell them
    }
  }
  return (
    <aside className="banner" aria-label="Current offer">
      <span>{banner.text}<span className="banner-ends"> · Ends {formatDay(banner.end)}</span></span>
      {banner.code && (
        <button type="button" className="banner-copy" onClick={copy} aria-label={`Copy code ${banner.code}`}>
          Copy code
        </button>
      )}
    </aside>
  );
}
