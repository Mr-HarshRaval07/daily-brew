// A simple bottle drawing coloured from the product JSON (no image files needed).
import { useId } from "react";
import { safeColor } from "../lib/format.js";

export default function Bottle({ color, flavour, className = "" }) {
  const id = "g" + useId().replace(/[^a-zA-Z0-9]/g, "");   // unique gradient ids per bottle
  const body = "M47 30h26v14c0 10 19 15 19 33v153a16 16 0 0 1-16 16H44a16 16 0 0 1-16-16V77c0-18 19-23 19-33Z";
  return (
    <svg className={"bottle " + className} viewBox="0 0 120 262" aria-hidden="true">
      <defs>
        <linearGradient id={id + "shine"} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".18" />
          <stop offset=".22" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".34" stopColor="#fff" stopOpacity="0" />
          <stop offset=".85" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
      </defs>
      <rect x="45" y="8" width="30" height="24" rx="4" fill="#1c1917" />
      <path d={body} fill={safeColor(color)} />
      <rect x="28" y="112" width="64" height="86" fill="#fafaf9" />
      <rect x="28" y="112" width="64" height="5" fill={safeColor(color)} opacity=".35" />
      <text className="bottle-brand" x="60" y="138" textAnchor="middle">DAILY BREW</text>
      <text className="bottle-flavour" x="60" y="160" textAnchor="middle">{flavour.toUpperCase()}</text>
      <text className="bottle-size" x="60" y="178" textAnchor="middle">COLD BREW · 200 ML</text>
      <path d={body} fill={`url(#${id}shine)`} />
    </svg>
  );
}
