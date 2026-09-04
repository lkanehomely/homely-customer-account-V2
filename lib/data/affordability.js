// ── Affordability / rent-to-own model ────────────────────────────────────────
// Mirrors the Homely website's budget calculator: value built = all option
// payments + a 20% share of appreciation over the term. Shared by the
// calculator screen and the home cards so a home and its plan always agree.

export const APPRECIATION_SHARE = 0.2;

export const DEFAULTS = { value: 350000, rent: 1650, option: 413, termYears: 5, growth: 3 };

// Income / mortgage-capacity model.
export const MORTGAGE_MULTIPLES = [3, 3.5, 4]; // Central Bank LTI limit is 4×
export const RENT_BUDGET_RATIO = 0.4; // max share of take-home pay on rent
export const DEFAULT_INCOME = { today: 75000, end: 92000, multiple: 4 };

// Option payment = 20% of the total all-in monthly cost. Rent is the other 80%,
// so option = rent / 80 × 20 (i.e. 25% of rent).
export function optionFromRent(rent) {
  return Math.round((rent / 80) * 20);
}

// The total monthly cost the customer pays, all in (rent + option payment).
// Affordability is based on this figure. = rent × 1.25.
export function allInMonthly(rent) {
  return rent + optionFromRent(rent);
}

// Largest rent whose all-in cost still fits a monthly budget.
export function maxRentForBudget(budget) {
  return budget / 1.25;
}

// Upfront payment due at the start: 2.5% of the property's current value.
export const UPFRONT_RATE = 0.025;
export function upfrontPayment(value) {
  return value * UPFRONT_RATE;
}

// Projected mortgage from the Loan-to-Income rule (multiple × gross income).
export function projectedMortgage(annualIncome, multiple) {
  return annualIncome * multiple;
}

// ── Irish take-home pay (PAYE) ───────────────────────────────────────────────
// A proper 2025 calculation: Income Tax (with the standard-rate band and credits
// for the household type) + USC + PRSI. Household tax differs a lot by
// composition, so the caller picks a type. For "two incomes" the combined figure
// is split evenly between the two earners for the per-person USC/PRSI (a stated
// assumption — a real integration would use each earner's actual income).
// Sources: Budget 2025 rates/bands. Update these constants each Budget.

export const HOUSEHOLD_TYPES = [
  { id: "two", label: "Couple · two incomes" },
  { id: "one", label: "Couple · one income" },
  { id: "single", label: "Single" },
];
export const DEFAULT_HOUSEHOLD = "two";

const PAYE_2025 = { lowRate: 0.2, highRate: 0.4, prsiRate: 0.041 };

// Standard-rate cut-off band + non-refundable credits by household type.
function bandAndCredits(gross, household) {
  if (household === "single") return { band: 44000, credits: 4000 }; // €2,000 personal + €2,000 PAYE
  if (household === "one") return { band: 53000, credits: 6000 }; // €4,000 personal + €2,000 PAYE
  // two incomes: €53,000 + up to €35,000 (lower of €35,000 or the 2nd income);
  // even split → 2nd income ≈ gross/2. Credits: €4,000 personal + 2×€2,000 PAYE.
  return { band: 53000 + Math.min(35000, gross / 2), credits: 8000 };
}

// USC for one individual (2025 bands). Exempt if income ≤ €13,000.
function uscIndividual(income) {
  if (income <= 13000) return 0;
  let u = 0.005 * Math.min(income, 12012);
  if (income > 12012) u += 0.02 * (Math.min(income, 27382) - 12012);
  if (income > 27382) u += 0.03 * (Math.min(income, 70044) - 27382);
  if (income > 70044) u += 0.08 * (income - 70044);
  return u;
}

// Annual take-home for a household's combined gross income.
export function netAnnual(gross, household = DEFAULT_HOUSEHOLD) {
  const earners = household === "two" ? 2 : 1;
  const { band, credits } = bandAndCredits(gross, household);
  const incomeTax = Math.max(0, PAYE_2025.lowRate * Math.min(gross, band) + PAYE_2025.highRate * Math.max(0, gross - band) - credits);
  const usc = earners * uscIndividual(gross / earners);
  const prsi = PAYE_2025.prsiRate * gross;
  return Math.max(0, gross - incomeTax - usc - prsi);
}

// Monthly rent you can afford: up to 40% of take-home pay.
export function monthlyRentBudget(grossAnnualToday, household = DEFAULT_HOUSEHOLD) {
  return (netAnnual(grossAnnualToday, household) / 12) * RENT_BUDGET_RATIO;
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
