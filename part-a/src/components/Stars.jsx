// Screen readers hear "Rated 4.7 out of 5", not "star star star...".
export default function Stars({ rating, label }) {
  const full = Math.round(rating);
  return (
    <span className="stars" role="img" aria-label={label || `Rated ${rating} out of 5`}>
      {"★".repeat(full)}<span className="stars-off">{"★".repeat(5 - full)}</span>
    </span>
  );
}
