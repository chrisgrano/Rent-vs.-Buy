import {
  CalculatorInputs,
  SimulationResult,
  YearSnapshot,
  FirstYearMonthlyBreakdown,
} from '../types/calculator';
import { calculateTaxImpact, getSaltCap, MORTGAGE_LIMIT, getMarginalTaxRate } from './taxCalculator';

/**
 * Standard monthly mortgage payment formula for fixed-rate mortgage
 */
export function calculateMonthlyMortgagePI(principal: number, annualInterestRatePercent: number, loanTermYears: number): number {
  if (principal <= 0) return 0;
  if (annualInterestRatePercent <= 0) return principal / (loanTermYears * 12);
  const monthlyRate = annualInterestRatePercent / 100 / 12;
  const numPayments = loanTermYears * 12;
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
}

/**
 * Executes a full 30-year (360 month) simulation comparing:
 * 1. Buy Now
 * 2. Continue Renting
 * 3. Wait to Buy (waits W months, increases down payment with extra savings, purchases at future price)
 */
export function runSimulation(inputs: CalculatorInputs, customYear: number): SimulationResult {
  const {
    homePrice,
    downPaymentPercent,
    interestRate,
    loanTermYears,
    annualPropertyTaxRate,
    annualPropertyTaxAmount,
    propertyTaxInputMode,
    annualHomeInsurance,
    pmiRate,
    closingCostsPercent,
    maintenanceRate,
    hoaMonthly,
    monthlyRent,
    annualRentIncrease,
    annualRentersInsurance,
    enableWaitToBuy = true,
    waitToBuyMonths,
    waitDownPaymentPercent,
    annualGrossIncome,
    filingStatus,
    itemizesTaxes,
    otherItemizedDeductions,
    homeAppreciationRate,
    investmentReturnRate,
    currentInvestmentContributions = 0,
    currentInvestmentAssets = 0,
    investTheDifference = true,
    sellingCostsPercent,
    inflationRate,
  } = inputs;

  const totalMonths = 360;
  const monthlyInvRate = Math.pow(1 + investmentReturnRate / 100, 1 / 12) - 1;
  const monthlyHomeApprecRate = Math.pow(1 + homeAppreciationRate / 100, 1 / 12) - 1;
  const monthlyRentIncreaseRate = Math.pow(1 + annualRentIncrease / 100, 1 / 12) - 1;
  const monthlyInflationRate = Math.pow(1 + inflationRate / 100, 1 / 12) - 1;

  // Initial purchase calculations
  const downPaymentAmount = homePrice * (downPaymentPercent / 100);
  const initialLoanAmount = Math.max(0, homePrice - downPaymentAmount);
  const closingCostsAmount = homePrice * (closingCostsPercent / 100);

  // Initial cash needed for Buy Now = Down Payment + Closing Costs (no lease break penalties factored in)
  const initialCashBaseline = downPaymentAmount + closingCostsAmount;

  const baseAnnualPropertyTax =
    propertyTaxInputMode === 'amount'
      ? annualPropertyTaxAmount
      : homePrice * (annualPropertyTaxRate / 100);

  // Mortgage P&I
  const monthlyPI = calculateMonthlyMortgagePI(initialLoanAmount, interestRate, loanTermYears);

  // Year 1 Tax Impact calculation for Buy Now
  // Estimate year 1 interest paid
  let estYear1Interest = 0;
  let tempBal = initialLoanAmount;
  const monthlyMortgageRate = interestRate / 100 / 12;
  for (let m = 0; m < 12; m++) {
    const interestPayment = tempBal * monthlyMortgageRate;
    const principalPayment = Math.min(tempBal, monthlyPI - interestPayment);
    estYear1Interest += interestPayment;
    tempBal -= principalPayment;
  }

  const taxImpact = calculateTaxImpact({
    annualGrossIncome,
    filingStatus,
    itemizesTaxes,
    year1MortgageInterest: estYear1Interest,
    annualPropertyTax: baseAnnualPropertyTax,
    loanAmount: initialLoanAmount,
    otherItemizedDeductions,
  });

  // Calculate First Year monthly breakdown
  const firstYearMonthlyTaxes = baseAnnualPropertyTax / 12;
  const firstYearMonthlyInsurance = annualHomeInsurance / 12;
  const initialLTV = homePrice > 0 ? initialLoanAmount / homePrice : 0;
  // PMI automatically goes away if down payment is 20% or higher
  const requiresPMI = downPaymentPercent < 20 && initialLTV > 0.8;
  const firstYearMonthlyPMI = requiresPMI ? (initialLoanAmount * (pmiRate / 100)) / 12 : 0;
  const firstYearMonthlyMaint = 0; // Maintenance costs not factored in
  const firstYearBuyGrossMonthly =
    monthlyPI + firstYearMonthlyTaxes + firstYearMonthlyInsurance + firstYearMonthlyPMI + hoaMonthly;
  const firstYearBuyNetMonthly = firstYearBuyGrossMonthly - taxImpact.effectiveMonthlySavings;

  const firstYearRentMonthly = monthlyRent + annualRentersInsurance / 12;

  const firstYearBreakdown: FirstYearMonthlyBreakdown = {
    buyNow: {
      principalAndInterest: monthlyPI,
      propertyTaxes: firstYearMonthlyTaxes,
      homeownersInsurance: firstYearMonthlyInsurance,
      pmi: firstYearMonthlyPMI,
      maintenance: firstYearMonthlyMaint,
      hoa: hoaMonthly,
      estimatedTaxSavingsMonthly: taxImpact.effectiveMonthlySavings,
      totalGrossMonthly: firstYearBuyGrossMonthly,
      totalNetMonthly: firstYearBuyNetMonthly,
    },
    rent: {
      monthlyRent,
      rentersInsurance: annualRentersInsurance / 12,
      totalMonthly: firstYearRentMonthly,
    },
    monthlyCashFlowDifference: firstYearBuyNetMonthly - firstYearRentMonthly,
  };

  // State variables for Month-by-Month simulation

  // Baseline assets and ongoing contributions
  const monthlyContribution = Math.max(0, currentInvestmentContributions) / 12;
  const effectiveStartingAssets = Math.max(currentInvestmentAssets || 0, initialCashBaseline);

  // 1. Buy Now tracking
  let buyLoanBalance = initialLoanAmount;
  let buyHomeValue = homePrice;
  // Buyer pays down payment + closing costs out of current investment assets
  let buyLiquidInvestments = Math.max(0, (currentInvestmentAssets || 0) - initialCashBaseline);
  let buyCumulativeHousingCosts = initialCashBaseline; // include initial cash out
  let buyCumulativeTaxSavings = 0;
  let buyCumulativePrincipal = 0;
  let buyCumulativeInterest = 0;

  // 2. Rent tracking
  // Renter keeps initial savings untouched in liquid investments
  let rentLiquidInvestments = effectiveStartingAssets;
  let rentCumulativePaid = 0;
  let rentCumulativeInsPaid = 0;

  // 3. Wait to Buy tracking
  const waitMonths = Math.max(0, Math.min(120, waitToBuyMonths));
  let waitLiquidInvestments = effectiveStartingAssets;
  let waitPurchased = false;
  let waitHomePriceAtPurchase = 0;
  let waitLoanBalance = 0;
  let waitHomeValue = 0;
  let waitMonthlyPI = 0;
  let waitCumulativeHousingCosts = 0;

  const snapshots: YearSnapshot[] = [];
  const sellingCostMultiplier = 1 - sellingCostsPercent / 100;

  // Annual tax deduction helper for ongoing years
  let currentYearBuyInterest = 0;

  for (let m = 1; m <= totalMonths; m++) {
    const currentYearIndex = Math.floor((m - 1) / 12);
    const monthInYear = (m - 1) % 12;

    // --- BUY NOW TRACKING FOR MONTH m ---
    buyHomeValue *= 1 + monthlyHomeApprecRate;
    const currentInflationFactor = Math.pow(1 + monthlyInflationRate, m);

    // Amortization
    let interestPayment = 0;
    let principalPayment = 0;
    if (buyLoanBalance > 0) {
      interestPayment = buyLoanBalance * monthlyMortgageRate;
      principalPayment = Math.min(buyLoanBalance, monthlyPI - interestPayment);
      buyLoanBalance = Math.max(0, buyLoanBalance - principalPayment);
      buyCumulativePrincipal += principalPayment;
      buyCumulativeInterest += interestPayment;
      currentYearBuyInterest += interestPayment;
    }

    // Taxes and Insurance (grow with inflation/appreciation); maintenance is not factored in
    const currentMonthlyPropertyTax =
      (baseAnnualPropertyTax / 12) * Math.pow(1 + monthlyHomeApprecRate, m);
    const currentMonthlyHomeInsurance = (annualHomeInsurance / 12) * currentInflationFactor;
    const currentMonthlyMaint = 0; // Maintenance costs not factored in

    // PMI automatically goes away if down payment is 20% or higher; otherwise applies until loan balance <= 80%
    const currentLTV = homePrice > 0 ? buyLoanBalance / homePrice : 0;
    const currentMonthlyPMI = requiresPMI && currentLTV > 0.8 && buyLoanBalance > 0
      ? (initialLoanAmount * (pmiRate / 100)) / 12
      : 0;

    // Tax savings applied annually at month 12 of each year (Itemizing only)
    const interestDeductibleRatio = initialLoanAmount > MORTGAGE_LIMIT ? MORTGAGE_LIMIT / initialLoanAmount : 1;
    const eligibleInterestYear = currentYearBuyInterest * interestDeductibleRatio;
    const maxDeductionCap = getSaltCap(filingStatus);
    const eligiblePropTaxYear = currentMonthlyPropertyTax * 12;
    const uncappedItem = eligibleInterestYear + eligiblePropTaxYear + otherItemizedDeductions;
    // Total itemized deductions cannot exceed the cap ($40,400 married / $20,200 single)
    const totalItem = Math.min(maxDeductionCap, uncappedItem);
    const marginalRate = getMarginalTaxRate(annualGrossIncome, filingStatus);
    const monthTaxSavings = (totalItem * marginalRate) / 12;
    buyCumulativeTaxSavings += monthTaxSavings;

    const buyMonthlyOutflow =
      (buyLoanBalance > 0 || principalPayment > 0 ? monthlyPI : 0) +
      currentMonthlyPropertyTax +
      currentMonthlyHomeInsurance +
      currentMonthlyPMI +
      hoaMonthly -
      monthTaxSavings;

    buyCumulativeHousingCosts += buyMonthlyOutflow;

    // --- RENT TRACKING FOR MONTH m ---
    const currentRentMonthPrice = monthlyRent * Math.pow(1 + monthlyRentIncreaseRate, m);
    const currentRentersIns = (annualRentersInsurance / 12) * currentInflationFactor;
    const rentMonthlyOutflow = currentRentMonthPrice + currentRentersIns;

    rentCumulativePaid += currentRentMonthPrice;
    rentCumulativeInsPaid += currentRentersIns;

    // --- CASH FLOW DIFFERENCE AND INVESTMENT GROWTH ---
    // Ongoing monthly contributions from income
    buyLiquidInvestments += monthlyContribution;
    rentLiquidInvestments += monthlyContribution;

    // Compound existing liquid investments
    buyLiquidInvestments *= 1 + monthlyInvRate;
    rentLiquidInvestments *= 1 + monthlyInvRate;

    // Cash flow delta:
    // If owning costs more than renting, renter saves the delta and invests it (if investTheDifference is enabled).
    // If renting costs more than owning, buyer saves the delta and invests it (if investTheDifference is enabled).
    const monthlyCashDifference = buyMonthlyOutflow - rentMonthlyOutflow;
    if (investTheDifference) {
      if (monthlyCashDifference > 0) {
        // Renting is cheaper this month -> renter invests the difference
        rentLiquidInvestments += monthlyCashDifference;
      } else {
        // Owning is cheaper this month -> buyer invests the difference
        buyLiquidInvestments += Math.abs(monthlyCashDifference);
      }
    }

    // --- WAIT TO BUY TRACKING FOR MONTH m ---
    if (!waitPurchased) {
      // Still renting during wait period
      waitLiquidInvestments += monthlyContribution;
      waitLiquidInvestments *= 1 + monthlyInvRate;

      waitCumulativeHousingCosts += rentMonthlyOutflow;
      // Also receives rent investment delta if enabled (extra savings while renting)
      if (investTheDifference && monthlyCashDifference > 0) {
        waitLiquidInvestments += monthlyCashDifference;
      }

      if (m === waitMonths) {
        // Trigger Purchase at Month W
        waitPurchased = true;
        waitHomePriceAtPurchase = homePrice * Math.pow(1 + monthlyHomeApprecRate, m);
        const effectiveWaitDownPaymentPercent = Math.min(
          100,
          Math.max(0, waitDownPaymentPercent !== undefined ? waitDownPaymentPercent : downPaymentPercent)
        );
        const totalWaitDownPayment = waitHomePriceAtPurchase * (effectiveWaitDownPaymentPercent / 100);
        const waitClosingCosts = waitHomePriceAtPurchase * (closingCostsPercent / 100);

        waitLoanBalance = Math.max(0, waitHomePriceAtPurchase - totalWaitDownPayment);
        waitHomeValue = waitHomePriceAtPurchase;

        // Deduct down payment and closing costs from waitLiquidInvestments
        waitLiquidInvestments = Math.max(0, waitLiquidInvestments - totalWaitDownPayment - waitClosingCosts);
        waitMonthlyPI = calculateMonthlyMortgagePI(waitLoanBalance, interestRate, loanTermYears);
        waitCumulativeHousingCosts += totalWaitDownPayment + waitClosingCosts;
      }
    } else {
      // Already purchased in wait scenario
      waitLiquidInvestments += monthlyContribution;
      waitLiquidInvestments *= 1 + monthlyInvRate;
      waitHomeValue *= 1 + monthlyHomeApprecRate;
      let waitInterest = 0;
      let waitPrincipal = 0;
      if (waitLoanBalance > 0) {
        waitInterest = waitLoanBalance * monthlyMortgageRate;
        waitPrincipal = Math.min(waitLoanBalance, waitMonthlyPI - waitInterest);
        waitLoanBalance = Math.max(0, waitLoanBalance - waitPrincipal);
      }

      const waitMonthlyPropertyTax =
        (baseAnnualPropertyTax / 12) * Math.pow(1 + monthlyHomeApprecRate, m);
      const waitMonthlyHomeInsurance = (annualHomeInsurance / 12) * currentInflationFactor;
      const waitMonthlyMaint = 0; // Maintenance costs not factored in

      const waitLTV = waitHomePriceAtPurchase > 0 ? waitLoanBalance / waitHomePriceAtPurchase : 0;
      const waitMonthlyPMI = requiresPMI && waitLTV > 0.8 && waitLoanBalance > 0
        ? (waitLoanBalance * (pmiRate / 100)) / 12
        : 0;

      const waitMonthlyOutflow =
        (waitLoanBalance > 0 || waitPrincipal > 0 ? waitMonthlyPI : 0) +
        waitMonthlyPropertyTax +
        waitMonthlyHomeInsurance +
        waitMonthlyPMI +
        hoaMonthly -
        monthTaxSavings;

      waitCumulativeHousingCosts += waitMonthlyOutflow;

      // Delta comparison against buy now
      const waitDeltaVsBuy = buyMonthlyOutflow - waitMonthlyOutflow;
      if (investTheDifference && waitDeltaVsBuy > 0) {
        waitLiquidInvestments += waitDeltaVsBuy;
      }
    }

    // Reset annual tracker on month 12
    if (monthInYear === 11) {
      currentYearBuyInterest = 0;
    }

    // End of year snapshot record
    if (m % 12 === 0) {
      const yearNum = m / 12;

      // Buy Now Equity (assumes single home retained long-term)
      const buyEquity = Math.max(0, buyHomeValue - buyLoanBalance);
      const buyNetWorth = buyEquity + buyLiquidInvestments;

      // Rent Equity
      const rentNetWorth = rentLiquidInvestments;

      // Wait Equity
      const waitEquity = waitPurchased ? Math.max(0, waitHomeValue - waitLoanBalance) : 0;
      const waitNetWorth = waitEquity + waitLiquidInvestments;

      snapshots.push({
        year: yearNum,
        month: m,
        buyNow: {
          homeValue: buyHomeValue,
          remainingLoan: buyLoanBalance,
          grossHomeEquity: buyEquity,
          netHomeEquity: buyEquity,
          liquidInvestments: buyLiquidInvestments,
          netWorth: buyNetWorth,
          cumulativeHousingCosts: buyCumulativeHousingCosts,
          cumulativeTaxSavings: buyCumulativeTaxSavings,
          cumulativePrincipalPaid: buyCumulativePrincipal,
          cumulativeInterestPaid: buyCumulativeInterest,
        },
        rent: {
          homeEquity: 0,
          liquidInvestments: rentLiquidInvestments,
          netWorth: rentNetWorth,
          cumulativeRentPaid: rentCumulativePaid,
          cumulativeRentersIns: rentCumulativeInsPaid,
          currentMonthlyRent: currentRentMonthPrice,
        },
        waitToBuy: {
          purchased: waitPurchased,
          purchaseMonth: waitMonths,
          homeValue: waitHomeValue,
          remainingLoan: waitLoanBalance,
          grossHomeEquity: waitEquity,
          netHomeEquity: waitEquity,
          liquidInvestments: waitLiquidInvestments,
          netWorth: waitNetWorth,
          cumulativeHousingCosts: waitCumulativeHousingCosts,
        },
        netAdvantageBuyVsRent: buyNetWorth - rentNetWorth,
        netAdvantageBuyVsWait: buyNetWorth - waitNetWorth,
      });
    }
  }

  // Find break even year
  let breakEvenYearBuyVsRent: number | null = null;
  for (const s of snapshots) {
    if (s.netAdvantageBuyVsRent >= 0) {
      breakEvenYearBuyVsRent = s.year;
      break;
    }
  }

  let breakEvenYearBuyVsWait: number | null = null;
  for (const s of snapshots) {
    if (s.netAdvantageBuyVsWait >= 0) {
      breakEvenYearBuyVsWait = s.year;
      break;
    }
  }

  // Extract snapshot periods
  const clampedCustomYear = Math.max(1, Math.min(30, Math.round(customYear)));
  const getYearSnapshot = (y: number): YearSnapshot => {
    const idx = Math.min(snapshots.length - 1, Math.max(0, y - 1));
    return snapshots[idx];
  };

  return {
    snapshots,
    snapshotPeriods: {
      y3: getYearSnapshot(3),
      y5: getYearSnapshot(5),
      y10: getYearSnapshot(10),
      y20: getYearSnapshot(20),
      y30: getYearSnapshot(30),
      custom: getYearSnapshot(clampedCustomYear),
    },
    breakEvenYearBuyVsRent,
    breakEvenYearBuyVsWait,
    firstYearBreakdown,
    taxImpact,
    initialCashRequiredToBuy: initialCashBaseline,
    loanAmount: initialLoanAmount,
  };
}
