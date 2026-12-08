export type FilingStatus = 'single' | 'married';

export interface CalculatorInputs {
  // Purchase inputs
  homePrice: number;
  downPaymentPercent: number; // e.g. 20 for 20%
  interestRate: number; // e.g. 6.75%
  loanTermYears: number; // e.g. 30
  annualPropertyTaxRate: number; // % of home price e.g. 1.2% or direct $
  annualPropertyTaxAmount: number; // direct annual $
  propertyTaxInputMode: 'amount' | 'rate';
  annualHomeInsurance: number; // $ per year
  pmiRate: number; // % of loan per year, e.g. 0.5% (applies until 80% LTV)
  closingCostsPercent: number; // % of purchase price, default 2.5%
  maintenanceRate: number; // % of home price per year, default 1.0%
  hoaMonthly: number; // $ per month, default 0

  // Rental inputs
  monthlyRent: number;
  annualRentIncrease: number; // % per year, e.g. 3.5%
  annualRentersInsurance: number; // $ per year, e.g. 240

  // Timing & Wait to Buy inputs
  enableWaitToBuy: boolean; // toggle wait-to-buy scenario on or off
  waitToBuyMonths: number; // e.g. 12 months
  waitDownPaymentPercent: number; // % down payment when purchasing in wait scenario (e.g. 20%)
  leaseTerminationPenalty?: number; // legacy/optional, ignored

  // Tax inputs
  annualGrossIncome: number; // $ e.g. 150000
  filingStatus: FilingStatus;
  itemizesTaxes: boolean;
  otherItemizedDeductions: number; // $ e.g. state income taxes, charitable, default 5000

  // Wealth, Investment Assets & Economic assumptions
  homeAppreciationRate: number; // % per year, e.g. 3.8%
  investmentReturnRate: number; // % per year on liquid cash, e.g. 7.0%
  currentInvestmentContributions: number; // $ per year (default 10% of income)
  currentInvestmentAssets: number; // $ total currently saved
  investTheDifference: boolean; // whether to invest monthly cash difference between buying and renting
  sellingCostsPercent: number; // % broker fee at liquidation, e.g. 6.0%
  inflationRate: number; // % per year for insurance & maintenance, e.g. 2.5%
}

export interface YearSnapshot {
  year: number;
  month: number;
  
  // Buy Now
  buyNow: {
    homeValue: number;
    remainingLoan: number;
    grossHomeEquity: number;
    netHomeEquity: number; // after selling costs
    liquidInvestments: number;
    netWorth: number; // netHomeEquity + liquidInvestments
    cumulativeHousingCosts: number;
    cumulativeTaxSavings: number;
    cumulativePrincipalPaid: number;
    cumulativeInterestPaid: number;
  };

  // Continue Renting
  rent: {
    homeEquity: number; // 0
    liquidInvestments: number;
    netWorth: number; // liquidInvestments
    cumulativeRentPaid: number;
    cumulativeRentersIns: number;
    currentMonthlyRent: number;
  };

  // Wait to Buy
  waitToBuy: {
    purchased: boolean;
    purchaseMonth: number;
    homeValue: number;
    remainingLoan: number;
    grossHomeEquity: number;
    netHomeEquity: number;
    liquidInvestments: number;
    netWorth: number;
    cumulativeHousingCosts: number;
  };

  // Comparisons
  netAdvantageBuyVsRent: number; // buyNow.netWorth - rent.netWorth
  netAdvantageBuyVsWait: number; // buyNow.netWorth - waitToBuy.netWorth
}

export interface FirstYearMonthlyBreakdown {
  buyNow: {
    principalAndInterest: number;
    propertyTaxes: number;
    homeownersInsurance: number;
    pmi: number;
    maintenance: number;
    hoa: number;
    estimatedTaxSavingsMonthly: number;
    totalGrossMonthly: number;
    totalNetMonthly: number;
  };
  rent: {
    monthlyRent: number;
    rentersInsurance: number;
    totalMonthly: number;
  };
  monthlyCashFlowDifference: number; // Buy totalNetMonthly - Rent totalMonthly
}

export interface TaxImpactAnalysis {
  standardDeduction: number;
  year1MortgageInterest: number;
  year1PropertyTaxes: number;
  eligiblePropertyTaxes: number;
  saltCap: number; // $40,400 married / $20,200 single
  maxDeductionCap: number; // $40,400 married / $20,200 single
  uncappedItemizedDeductions: number; // Raw sum of eligible interest + property taxes + other
  isCapped: boolean; // Whether totalItemizedDeductions reached the max cap
  otherDeductions: number;
  totalItemizedDeductions: number; // Capped at maxDeductionCap
  itemizingBeneficial: boolean;
  excessDeduction: number; // totalItemized - standardDeduction
  marginalTaxRate: number;
  annualTaxSavings: number;
  effectiveMonthlySavings: number;
}

export interface SimulationResult {
  snapshots: YearSnapshot[]; // 30 years
  snapshotPeriods: {
    y3: YearSnapshot;
    y5: YearSnapshot;
    y10: YearSnapshot;
    y20: YearSnapshot;
    y30: YearSnapshot;
    custom: YearSnapshot;
  };
  breakEvenYearBuyVsRent: number | null; // year when Buy Now overtakes Renting
  breakEvenYearBuyVsWait: number | null;
  firstYearBreakdown: FirstYearMonthlyBreakdown;
  taxImpact: TaxImpactAnalysis;
  initialCashRequiredToBuy: number; // Down payment + closing costs
  loanAmount: number;
}
