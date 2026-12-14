export default function Header({ count, onOpenCart }) {
  return (
    <header className="site-header">
      <div className="container header-row">
        <a className="logo" href="./">
          <span className="logo-mark" aria-hidden="true" />
          Daily Brew
        </a>
        <button type="button" className="cart-btn" onClick={onOpenCart}
                aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none"
               stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 7h12l-1 12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7Z" />
            <path d="M9 7V6a3 3 0 0 1 6 0v1" />
          </svg>
          {count > 0 && <span className="cart-count" aria-hidden="true">{count}</span>}
        </button>
      </div>
    </header>
  );
}
