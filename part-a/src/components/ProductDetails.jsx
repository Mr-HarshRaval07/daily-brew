// Everything below the hero: benefits, ingredients, how to serve, FAQs, reviews. All from the JSON.
import Stars from "./Stars.jsx";
import { averageRating } from "./ProductHero.jsx";

function Section({ id, title, children }) {
  return (
    <section id={id} className="section" aria-labelledby={id + "-title"}>
      <h2 id={id + "-title"}>{title}</h2>
      {children}
    </section>
  );
}

export default function ProductDetails({ product: p }) {
  const avg = averageRating(p.reviews);
  // How many reviews gave 5, 4, 3, 2, 1 stars (for the bars).
  const counts = [5, 4, 3, 2, 1].map((n) => ({ n, count: p.reviews.filter((r) => Math.round(r.rating) === n).length }));

  return (
    <>
      <Section id="benefits" title="Why you'll love it">
        <ol className="benefits">
          {p.benefits.map((b) => (
            <li key={b.title} className="panel">
              <h3>{b.title}</h3>
              <p className="muted">{b.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <div className="two-col">
        <Section id="ingredients" title="What's inside">
          <dl className="ingredients panel">
            <dt>Ingredients</dt><dd>{p.ingredients}</dd>
            <dt>Caffeine</dt><dd>{p.caffeine}</dd>
            <dt>Pack</dt><dd>{p.pack}</dd>
          </dl>
        </Section>
        <Section id="serve" title="How to serve">
          <ol className="steps panel">
            {p.how_to_serve.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </Section>
      </div>

      <Section id="faqs" title="Questions">
        <div className="faqs">
          {/* <details> opens and closes with keyboard and mouse, no JS needed */}
          {p.faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p className="muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {p.reviews.length > 0 && (
        <Section id="reviews" title="Reviews">
          <div className="reviews">
            <div className="review-summary panel">
              <strong className="big">{avg.toFixed(1)}</strong>
              <Stars rating={avg} label={`Rated ${avg.toFixed(1)} out of 5`} />
              <span className="muted">Based on {p.reviews.length} reviews</span>
              <ul className="bars" aria-label="Rating breakdown">
                {counts.map(({ n, count }) => (
                  <li key={n}>
                    <span>{n}★</span>
                    <span className="bar" aria-hidden="true">
                      <span style={{ width: `${(count / p.reviews.length) * 100}%` }} />
                    </span>
                    <span className="sr-only">{n} stars:</span>
                    <span>{count}</span>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="review-list">
              {p.reviews.map((r) => (
                <li key={r.name + r.text} className="review panel">
                  <Stars rating={r.rating} />
                  <p>{r.text}</p>
                  <p className="who muted">{r.name}</p>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}
    </>
  );
}
