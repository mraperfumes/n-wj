/* Nawaje delivery pricing — single source of truth for the fee rules.
   0–5 km FREE | >5–10 km ₦300/km less 10% | >10 km ₦300/km. No distance cap.
   Fees round UP to the whole naira. Reuse this same file on the server later. */
(function (root) {
  "use strict";
  var RATE = 300, FREE_KM = 5, DISCOUNT_KM = 10, DISCOUNT_PCT = 10, EPS = 1e-9;
  var up = function (n) { return Math.ceil(n - EPS); };
  function quote(km) {
    if (typeof km !== "number" || !isFinite(km) || km < 0) throw new Error("Invalid distance");
    var normal = up(km * RATE);
    var pct = km <= FREE_KM ? 100 : km <= DISCOUNT_KM ? DISCOUNT_PCT : 0;
    var final = pct === 100 ? 0 : pct ? up(km * RATE * (100 - pct) / 100) : normal;
    return { km: Math.round(km * 100) / 100, normal: normal, discountPct: pct,
             discount: normal - final, final: final, free: final === 0 };
  }
  var api = { quote: quote };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NawajePricing = api;
})(typeof window !== "undefined" ? window : globalThis);
