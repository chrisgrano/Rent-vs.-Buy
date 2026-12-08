import { FilingStatus, TaxImpactAnalysis } from '../types/calculator';

// Federal tax brackets (2025/2026 inflation-adjusted)
interface TaxBracket {
  maxSingle: number;
  maxMarried: number;
  rate: number;
}

const TAX_BRACKETS: TaxBracket[] = [
  { maxSingle: 11925, maxMarried: 23850, rate: 0.10 },
  { maxSingle: 48475, maxMarried: 96950, rate: 0.12 },
  { maxSingle: 103350, maxMarried: 206700, rate: 0.22 },
  { maxSingle: 197300, maxMarried: 394600, rate: 0.24 },
  { maxSingle: 250525, maxMarried: 501050, rate: 0.32 },
  { maxSingle: 626350, maxMarried: 751600, rate: 0.35 },
  { maxSingle: Infinity, maxMarried: Infinity, rate: 0.37 },
];

export const SALT_CAP_SINGLE = 20200; // $20,200 cap for single filers
export const SALT_CAP_MARRIED = 40400; // $40,400 cap for married filing jointly
export const SALT_CAP = SALT_CAP_MARRIED; // Default alias
export const MAX_DEDUCTION_CAP_SINGLE = 20200;
export const MAX_DEDUCTION_CAP_MARRIED = 40400;
export const MORTGAGE_LIMIT = 750000; // Mortgage indebtedness cap for interest deduction

/**
 * Returns the deduction cap based on filing status ($40,400 married, $20,200 single)
 */
export function getSaltCap(filingStatus: FilingStatus): number {
  return filingStatus === 'married' ? SALT_CAP_MARRIED : SALT_CAP_SINGLE;
}

export function getMaxDeductionCap(filingStatus: FilingStatus): number {
  return filingStatus === 'married' ? MAX_DEDUCTION_CAP_MARRIED : MAX_DEDUCTION_CAP_SINGLE;
}

/**
 * Returns the marginal federal tax bracket rate for a given gross income and filing status.
 */
export function getMarginalTaxRate(income: number, filingStatus: FilingStatus): number {
  for (const bracket of TAX_BRACKETS) {
    const limit = filingStatus === 'married' ? bracket.maxMarried : bracket.maxSingle;
    if (income <= limit) {
      return bracket.rate;
    }
  }
  return 0.37;
}

/**
 * Calculates the tax deduction benefit for itemized deductions.
 * Assumes itemizing only (no standard deduction comparison).
 * Total itemized deductions cannot exceed the cap ($40,400 married / $20,200 single).
 */
export function calculateTaxImpact(params: {
  annualGrossIncome: number;
  filingStatus: FilingStatus;
  itemizesTaxes?: boolean;
  year1MortgageInterest: number;
  annualPropertyTax: number;
  loanAmount: number;
  otherItemizedDeductions?: number;
}): TaxImpactAnalysis {
  const {
    annualGrossIncome,
    filingStatus,
    year1MortgageInterest,
    annualPropertyTax,
    loanAmount,
    otherItemizedDeductions = 0,
  } = params;

  const marginalRate = getMarginalTaxRate(annualGrossIncome, filingStatus);

  // Mortgage interest limit ratio (if loan exceeds $750k)
  const interestDeductibleRatio = loanAmount > MORTGAGE_LIMIT ? MORTGAGE_LIMIT / loanAmount : 1;
  const eligibleMortgageInterest = year1MortgageInterest * interestDeductibleRatio;

  const maxDeductionCap = getMaxDeductionCap(filingStatus);
  const eligiblePropertyTaxes = annualPropertyTax;

  // Uncapped sum of itemized deductions
  const uncappedItemizedDeductions =
    eligibleMortgageInterest + eligiblePropertyTaxes + Math.max(0, otherItemizedDeductions);

  // Total itemized deductions cannot exceed the specified cap ($40,400 married / $20,200 single)
  const totalItemizedDeductions = Math.min(maxDeductionCap, uncappedItemizedDeductions);
  const isCapped = uncappedItemizedDeductions > maxDeductionCap;

  // Directly itemized deduction value at marginal tax rate
  const annualTaxSavings = totalItemizedDeductions * marginalRate;
  const effectiveMonthlySavings = annualTaxSavings / 12;

  return {
    standardDeduction: 0,
    year1MortgageInterest: eligibleMortgageInterest,
    year1PropertyTaxes: annualPropertyTax,
    eligiblePropertyTaxes,
    saltCap: maxDeductionCap,
    maxDeductionCap,
    uncappedItemizedDeductions,
    isCapped,
    otherDeductions: otherItemizedDeductions,
    totalItemizedDeductions,
    itemizingBeneficial: true,
    excessDeduction: totalItemizedDeductions,
    marginalTaxRate: marginalRate,
    annualTaxSavings,
    effectiveMonthlySavings,
  };
}
