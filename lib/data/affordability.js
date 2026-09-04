// ── Affordability / rent-to-own model ────────────────────────────────────────
// Mirrors the Homely website's budget calculator: value built = all option
// payments + a 20% share of appreciation over the term. Shared by the
// calculator screen and the home cards so a home and its plan always agree.

export const APPRECIATION_SHARE = 0.2;

export const DEFAULTS = { value: 350000, rent: 1800, option: 450, termYears: 5, growth: 3 };

// Income / mortgage-capacity model.
export const MORTGAGE_MULTIPLES = [3, 3.5, 4]; // Central Bank LTI limit is 4×
export const RENT_BUDGET_RATIO = 0.4; // max share of take-home pay on rent
export const DEFAULT_INCOME = { today: 75000, end: 92000, multiple: 4 };

// Option payment convention: rent is 80% of the housing cost and the option
// payment is the other 20% → option = rent / 80 × 20 (i.e. 25% of rent).
export function optionFromRent(rent) {
  return Math.round((rent / 80) * 20);
}

// Projected mortgage from the Loan-to-Income rule (multiple × gross income).
export function projectedMortgage(annualIncome, multiple) {
  return annualIncome * multiple;
}

// Indicative Irish household take-home estimate (gross → net annual). A rough
// effective-deduction model that eases up with income; it is NOT a precise tax
// calculation. Replace with a proper calc (or a per-user figure) later.
export function estimateNetAnnual(gross) {
  let rate;
  if (gross <= 40000) rate = 0.14;
  else if (gross <= 70000) rate = 0.14 + ((gross - 40000) / 30000) * 0.11; // 14→25%
  else if (gross <= 100000) rate = 0.25 + ((gross - 70000) / 30000) * 0.08; // 25→33%
  else rate = Math.min(0.42, 0.33 + ((gross - 100000) / 60000) * 0.07); // 33→~42%
  return Math.max(0, gross * (1 - rate));
}

// Monthly rent you can afford: up to 40% of estimated take-home pay.
export function monthlyRentBudget(grossAnnualToday) {
  return (estimateNetAnnual(grossAnnualToday) / 12) * RENT_BUDGET_RATIO;
}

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

// Sensible inputs derived from a home listing.
export function inputsForHome(home) {
  const rent = home.monthly;
  return { value: home.price, rent, option: optionFromRent(rent), termYears: 3, growth: 3 };
}

export function planForHome(home) {
  return computePlan(inputsForHome(home));
}
