// ── Affordability / rent-to-own model ────────────────────────────────────────
// Mirrors the Homely website's budget calculator: value built = all option
// payments + a 20% share of appreciation over the term. Shared by the
// calculator screen and the home cards so a home and its plan always agree.

export const APPRECIATION_SHARE = 0.2;

export const DEFAULTS = { value: 350000, rent: 1850, option: 370, termYears: 5, growth: 3 };

export function computePlan({ value, rent, option, termYears, growth }) {
  const months = termYears * 12;
  const projectedValue = value * Math.pow(1 + growth / 100, termYears);
  const appreciation = projectedValue - value;
  const shareOfAppreciation = appreciation * APPRECIATION_SHARE;
  const discountOnPayments = option * months;
  const valueBuilt = discountOnPayments + shareOfAppreciation;
  return {
    projectedValue,
    shareOfAppreciation,
    discountOnPayments,
    valueBuilt,
    monthlyOutlay: rent + option,
    pctOfValue: (valueBuilt / value) * 100,
    termYears,
  };
}

// Sensible inputs derived from a home listing (option fee ≈ 20% of rent).
export function inputsForHome(home) {
  const rent = home.monthly;
  return { value: home.price, rent, option: Math.round(rent * 0.2), termYears: 3, growth: 3 };
}

export function planForHome(home) {
  return computePlan(inputsForHome(home));
}
