// Shown when ?product= names something that is not in products/index.json
// (for example a product that was removed from the catalogue).
import FlavourList from "./FlavourList.jsx";

export default function NotFound({ catalogue, today, onNavigate }) {
  return (
    <section className="panel message">
      <h1>This product isn't available</h1>
      {catalogue.length > 0 ? (
        <>
          <p className="muted">It may have been removed. Have a look at what we have:</p>
          <FlavourList catalogue={catalogue} today={today} onNavigate={onNavigate} />
        </>
      ) : (
        <p className="muted">There are no products to show right now. Please check back soon.</p>
      )}
    </section>
  );
}
