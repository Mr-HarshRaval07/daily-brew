// The date the page is using and the offer dates, in three short lines.
// Shown in the footer; with ?today= in the URL it shows that test date instead of today.
import { formatDay } from "../lib/format.js";

export default function DateInfo({ className, label, day, banner, active, hint }) {
  return (
    <p className={"date-info " + className} role="note">
      <span className="line">
        {label}: <strong className="nowrap">{formatDay(day)}</strong> · Banner <strong>{active ? "shown" : "hidden"}</strong>
      </span>
      <span className="line">
        Offer runs <span className="nowrap">{formatDay(banner.start)}</span> – <span className="nowrap">{formatDay(banner.end)}</span>
      </span>
      <span className="line hint">{hint}</span>
    </p>
  );
}
