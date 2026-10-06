// Rent-to-own affordability maths — ported verbatim from the Homely marketing
// site (homely-website/lib/calculator.ts) so the account and site compute
// identical plans. Keep in lockstep with that file.
//
// Mechanics:
//  - Monthly payment = 0.729% of the home price.
//  - You build a discount of 20% of every payment — the monthly payments and
//    the upfront initial payment ("payment discount").
//  - Plus 20% of the home's appreciation ABOVE a 2%/yr hurdle Homely keeps
//    ("value uplift discount").
//  - Net purchase price at the end = projected market value − both discounts.
//  - Initial payment = flat 2.5% of the home price.
//  - Mortgage required = net purchase price − initial payment − extra savings.
//  - Required salary shown at 4.0× and 4.5× the mortgage.

export const CALC_DEFAULTS = {
  monthlyRate: 0.00729,
  discountRate: 0.2,
  annualGrowthPct: 3.5,
  initialPaymentPct: 0.025,
  hurdlePct: 2,
  salaryMultiples: { low: 4.0, high: 4.5 },
};

const round = (n) => Math.round(n);

export function initialPaymentFor(homePrice) {
  return homePrice * CALC_DEFAULTS.initialPaymentPct;
}

export function computePlan(input) {
  const {
    homePrice,
    termYears,
    annualGrowthPct = CALC_DEFAULTS.annualGrowthPct,
    additionalSavings = 0,
  } = input;
  const d = CALC_DEFAULTS.discountRate;

  const initialPayment = initialPaymentFor(homePrice);
  const monthlyPayment = homePrice * CALC_DEFAULTS.monthlyRate;
  const monthlyPaymentDiscount = monthlyPayment * d;

  const marketValue = homePrice * Math.pow(1 + annualGrowthPct / 100, termYears);
  const paymentDiscount = (monthlyPayment * 12 * termYears + initialPayment) * d;
  const hurdleValue = homePrice * Math.pow(1 + CALC_DEFAULTS.hurdlePct / 100, termYears);
  const eligibleAppreciation = Math.max(0, marketValue - hurdleValue);
  const valueDiscount = eligibleAppreciation * d;

  const totalDiscount = paymentDiscount + valueDiscount;
  const purchasePrice = marketValue - paymentDiscount - valueDiscount;
  const discountPct = marketValue > 0 ? (totalDiscount / marketValue) * 100 : 0;
  const mortgageRequired = Math.max(0, purchasePrice - initialPayment - additionalSavings);

  return {
    initialPayment: round(initialPayment),
    monthlyPayment: round(monthlyPayment),
    monthlyPaymentDiscount: round(monthlyPaymentDiscount),
    marketValue: round(marketValue),
    paymentDiscount: round(paymentDiscount),
    valueDiscount: round(valueDiscount),
    totalDiscount: round(totalDiscount),
    purchasePrice: round(purchasePrice),
    discountPct: Math.round(discountPct * 10) / 10,
    mortgageRequired: round(mortgageRequired),
    salaryLow: round(mortgageRequired / CALC_DEFAULTS.salaryMultiples.low),
    salaryHigh: round(mortgageRequired / CALC_DEFAULTS.salaryMultiples.high),
  };
}

export function priceForMonthly(monthlyBudget) {
  if (monthlyBudget <= 0) return 0;
  return monthlyBudget / CALC_DEFAULTS.monthlyRate;
}

// Irish 2025/26 take-home — PAYE (20%/40% with €44k single band + €4k credits),
// USC and PRSI 4.1%. Indicative; the payslip is the real figure.
export const IRISH_TAX = {
  band: 44000,
  lowRate: 0.2,
  highRate: 0.4,
  credits: 4000,
  prsiRate: 0.041,
  uscExemptUnder: 13000,
  usc: [
    { upTo: 12012, rate: 0.005 },
    { upTo: 27382, rate: 0.02 },
    { upTo: 70044, rate: 0.03 },
    { upTo: Infinity, rate: 0.08 },
  ],
};

export function netAnnualForIndividual(gross) {
  if (gross <= 0) return 0;
  const t = IRISH_TAX;
  const incomeTax = Math.max(
    0,
    Math.min(gross, t.band) * t.lowRate + Math.max(0, gross - t.band) * t.highRate - t.credits,
  );
  let usc = 0;
  if (gross > t.uscExemptUnder) {
    let prev = 0;
    for (const b of t.usc) {
      if (gross <= prev) break;
      usc += (Math.min(gross, b.upTo) - prev) * b.rate;
      prev = b.upTo;
    }
  }
  const prsi = gross * t.prsiRate;
  return Math.max(0, gross - incomeTax - usc - prsi);
}

export function netAnnualIncome(grosses) {
  return grosses.reduce((sum, g) => sum + netAnnualForIndividual(g), 0);
}

export function planSeries(input) {
  const { homePrice, termYears, annualGrowthPct = CALC_DEFAULTS.annualGrowthPct } = input;
  const d = CALC_DEFAULTS.discountRate;
  const monthlyPayment = homePrice * CALC_DEFAULTS.monthlyRate;
  const initialPayment = initialPaymentFor(homePrice);

  const points = [];
  for (let t = 0; t <= termYears; t++) {
    const paymentDiscount = (monthlyPayment * 12 * t + initialPayment) * d;
    const marketValue = homePrice * Math.pow(1 + annualGrowthPct / 100, t);
    const hurdleValue = homePrice * Math.pow(1 + CALC_DEFAULTS.hurdlePct / 100, t);
    const valueDiscount = Math.max(0, marketValue - hurdleValue) * d;
    points.push({
      year: t,
      paymentDiscount: round(paymentDiscount),
      valueDiscount: round(valueDiscount),
      total: round(paymentDiscount + valueDiscount),
    });
  }
  return points;
}
