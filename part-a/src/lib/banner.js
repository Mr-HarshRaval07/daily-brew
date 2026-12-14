// banner.js: decides whether the offer banner should show. Pure function, no DOM,
// so it can be tested with Node (tests/banner.test.js) and used by the page (app.js).

// Dates in config/banner.json are whole days in the store's time zone (IST by default):
// the banner shows from the START of `start` until the END of `end`, inclusive.
export function isBannerActive(banner, now = new Date()) {
  if (!banner || banner.enabled !== true) return false;   // kill switch
  const offset = banner.utc_offset || "+05:30";
  const startMs = Date.parse(`${banner.start}T00:00:00${offset}`);
  const endMs = Date.parse(`${banner.end}T23:59:59.999${offset}`);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return false;  // bad config: stay hidden
  const t = now.getTime();
  return t >= startMs && t <= endMs;
}
