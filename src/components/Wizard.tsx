import { useState } from 'react';
import { CalculatorInputs, TaxImpactAnalysis } from '../types/calculator';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { calculateMonthlyMortgagePI } from '../utils/financialEngine';
import { ModernNumericInput } from './ModernNumericInput';
import {
  Home,
  Building2,
  Receipt,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Wallet,
  PiggyBank,
} from 'lucide-react';
import { ChicagoStar } from './ChicagoElements';

interface WizardProps {
  inputs: CalculatorInputs;
  taxImpact: TaxImpactAnalysis;
  onInputChange: <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => void;
  onComplete: () => void;
  currentStep?: number;
  onStepChange?: (step: number) => void;
}

export function Wizard({
  inputs,
  taxImpact,
  onInputChange,
  onComplete,
  currentStep: controlledStep,
  onStepChange,
}: WizardProps) {
  const [internalStep, setInternalStep] = useState<number>(1);
  const currentStep = controlledStep ?? internalStep;

  const handleStepSelect = (step: number) => {
    if (onStepChange) onStepChange(step);
    setInternalStep(step);
  };

  const downPaymentDollars = inputs.homePrice * (inputs.downPaymentPercent / 100);
  const loanAmount = Math.max(0, inputs.homePrice - downPaymentDollars);
  const ltv = inputs.homePrice > 0 ? (loanAmount / inputs.homePrice) * 100 : 0;
  // Automatically waived if down payment is 20% or higher
  const requiresPMI = inputs.downPaymentPercent < 20 && ltv > 80;

  // Monthly costs for Buying vs Renting comparison (for Section 4 "Invest the Difference?")
  // Monthly costs for paying is strictly PITI (no maintenance costs factored in)
  const monthlyPI = calculateMonthlyMortgagePI(loanAmount, inputs.interestRate, inputs.loanTermYears);
  const monthlyPropertyTax = inputs.annualPropertyTaxAmount / 12;
  const monthlyInsurance = inputs.annualHomeInsurance / 12;
  const monthlyPMI = requiresPMI ? (loanAmount * (inputs.pmiRate / 100)) / 12 : 0;
  const buyCostMonthly = monthlyPI + monthlyPropertyTax + monthlyInsurance + monthlyPMI;

  const rentMonthly = inputs.monthlyRent + inputs.annualRentersInsurance / 12;
  const monthlyCostDiff = Math.abs(buyCostMonthly - rentMonthly);
  const isRentingCheaper = buyCostMonthly > rentMonthly;

  const steps = [
    { id: 1, title: 'Purchase', icon: Home, subtitle: 'Price, rate, down payment' },
    { id: 2, title: 'Rent', icon: Building2, subtitle: 'Rent rate & inflation' },
    { id: 3, title: 'Tax Benefits', icon: Receipt, subtitle: 'Itemized write-offs & savings' },
    { id: 4, title: 'Return on Investment', icon: TrendingUp, subtitle: 'Growth, assets & contributions' },
  ];

  return (
    <div className="bg-white border-2 border-sky-100 rounded-3xl shadow-sm overflow-hidden">
      {/* Wizard Step Progress (White & Sky Blue with Red Stars) */}
      <div className="border-b border-sky-100 bg-sky-50/50 p-4 sm:p-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {steps.map((step) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;

            return (
              <button
                key={step.id}
                onClick={() => handleStepSelect(step.id)}
                className={`flex items-center gap-3 p-2.5 rounded-2xl text-left transition-all ${
                  isActive
                    ? 'bg-white border-2 border-red-500 shadow-xs'
                    : isCompleted
                    ? 'bg-sky-50/90 border border-sky-200 hover:bg-white'
                    : 'bg-white/60 border border-transparent hover:bg-white'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-red-500 text-white shadow-xs'
                      : isCompleted
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {step.id}
                </div>
                <div className="min-w-0">
                  <div
                    className={`text-xs font-bold truncate flex items-center gap-1 ${
                      isActive ? 'text-red-600' : 'text-slate-800'
                    }`}
                  >
                    <span>{step.title}</span>
                    {isActive && <ChicagoStar size={10} className="text-red-500 inline shrink-0" />}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate hidden sm:block">
                    {step.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="p-5 sm:p-8">
        {/* STEP 1: PURCHASE */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center text-sky-700">
                <Home className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Step 1: Home Purchase Details</h3>
                <p className="text-xs text-slate-500">
                  Target price, down payment, interest rate, and annual taxes &amp; insurance.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Home Price */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Home Purchase Price
                </label>
                <ModernNumericInput
                  prefix="$"
                  step="5000"
                  value={inputs.homePrice}
                  onChange={(val) => onInputChange('homePrice', Math.max(0, val))}
                  placeholder="500000"
                />
                <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                  Loan Amount: {formatCurrency(loanAmount)}
                </span>
              </div>

              {/* Down Payment */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Down Payment
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <ModernNumericInput
                      suffix="%"
                      step="1"
                      min={0}
                      max={100}
                      value={inputs.downPaymentPercent}
                      onChange={(pct) => onInputChange('downPaymentPercent', Math.min(100, Math.max(0, pct)))}
                      placeholder="20"
                    />
                  </div>
                  <div>
                    <ModernNumericInput
                      prefix="$"
                      step="2500"
                      value={Math.round(downPaymentDollars)}
                      onChange={(val) => {
                        const pct = inputs.homePrice > 0 ? (val / inputs.homePrice) * 100 : 0;
                        onInputChange('downPaymentPercent', Number(pct.toFixed(1)));
                      }}
                      placeholder="100000"
                    />
                  </div>
                </div>
                <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                  LTV: {ltv.toFixed(0)}%
                </span>
              </div>

              {/* Interest Rate */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mortgage Interest Rate
                </label>
                <ModernNumericInput
                  suffix="%"
                  step="0.125"
                  min={0}
                  max={25}
                  value={inputs.interestRate}
                  onChange={(val) => onInputChange('interestRate', val)}
                  placeholder="7.5"
                />
                <span className="text-[11px] text-slate-500 mt-1 block font-sans">30-Year Fixed</span>
              </div>

              {/* Property Taxes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Annual Property Taxes
                </label>
                <ModernNumericInput
                  prefix="$"
                  step="250"
                  value={inputs.annualPropertyTaxAmount}
                  onChange={(val) => onInputChange('annualPropertyTaxAmount', Math.max(0, val))}
                  placeholder="9500"
                />
                <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                  ~{formatCurrency(inputs.annualPropertyTaxAmount / 12)}/mo
                </span>
              </div>

              {/* Homeowners Insurance */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Annual Homeowners Insurance
                </label>
                <ModernNumericInput
                  prefix="$"
                  step="100"
                  value={inputs.annualHomeInsurance}
                  onChange={(val) => onInputChange('annualHomeInsurance', Math.max(0, val))}
                  placeholder="1800"
                />
                <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                  ~{formatCurrency(inputs.annualHomeInsurance / 12)}/mo
                </span>
              </div>

              {/* PMI: Automatically goes away if down payment is 20% or higher */}
              {requiresPMI ? (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      PMI Rate (Required under 20% down)
                    </label>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full font-sans">
                      LTV {ltv.toFixed(0)}%
                    </span>
                  </div>
                  <ModernNumericInput
                    suffix="%"
                    step="0.05"
                    min={0}
                    max={5}
                    value={inputs.pmiRate}
                    onChange={(val) => onInputChange('pmiRate', Math.max(0, val))}
                    placeholder="0.5"
                  />
                  <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                    ~{formatCurrency((loanAmount * (inputs.pmiRate / 100)) / 12)}/mo (drops at 80% LTV)
                  </span>
                </div>
              ) : (
                <div className="bg-sky-50/70 border-2 border-dashed border-sky-200 rounded-2xl p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>Private Mortgage Insurance (PMI)</span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-sans">
                        $0 · Waived
                      </span>
                    </div>
                    <div className="text-base font-black font-sans text-emerald-600 mt-1 tabular-nums">
                      $0 / mo (No PMI)
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      Automatically waived because down payment is {inputs.downPaymentPercent}% (20% or higher).
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Total Monthly Payment Output (Step 1) */}
            <div className="mt-5 pt-4 border-t border-sky-100">
              <div className="bg-gradient-to-r from-sky-50 via-white to-sky-50/50 border border-sky-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-800">
                      Total Monthly Payment (PITI)
                    </span>
                    <span className="text-[11px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full font-sans">
                      Step 1 Total
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans">
                    <span>Principal & Interest: <strong className="text-slate-800">{formatCurrency(monthlyPI)}</strong></span>
                    <span>•</span>
                    <span>Taxes: <strong className="text-slate-800">{formatCurrency(monthlyPropertyTax)}</strong></span>
                    <span>•</span>
                    <span>Insurance: <strong className="text-slate-800">{formatCurrency(monthlyInsurance)}</strong></span>
                    {monthlyPMI > 0 && (
                      <>
                        <span>•</span>
                        <span>PMI: <strong className="text-amber-800">{formatCurrency(monthlyPMI)}</strong></span>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Total Monthly Cost
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-sans text-sky-900 tabular-nums">
                    {formatCurrency(buyCostMonthly)}
                    <span className="text-sm font-semibold text-slate-500 ml-1 font-sans">/mo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: RENT */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center text-sky-700">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Step 2: Rental Details</h3>
                <p className="text-xs text-slate-500">
                  Current monthly rental rate, annual increase, and renters insurance.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Monthly Rent */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Monthly Rental Rate
                </label>
                <ModernNumericInput
                  prefix="$"
                  step="50"
                  value={inputs.monthlyRent}
                  onChange={(val) => onInputChange('monthlyRent', Math.max(0, val))}
                  placeholder="2400"
                />
                <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                  Annual: {formatCurrency(inputs.monthlyRent * 12)}
                </span>
              </div>

              {/* Annual Rent Increase */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Annual Rent Increase Rate
                </label>
                <ModernNumericInput
                  suffix="%"
                  step="0.5"
                  min={0}
                  max={25}
                  value={inputs.annualRentIncrease}
                  onChange={(val) => onInputChange('annualRentIncrease', Math.max(0, val))}
                  placeholder="3.5"
                />
                <span className="text-[11px] text-slate-500 mt-1 block font-sans">Historical average ~3.5%</span>
              </div>

              {/* Renters Insurance */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Annual Renters Insurance
                </label>
                <ModernNumericInput
                  prefix="$"
                  step="20"
                  value={inputs.annualRentersInsurance}
                  onChange={(val) => onInputChange('annualRentersInsurance', Math.max(0, val))}
                  placeholder="240"
                />
                <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                  ~{formatCurrency(inputs.annualRentersInsurance / 12)}/mo
                </span>
              </div>
            </div>

            {/* Total Monthly Payment Output (Step 2) */}
            <div className="mt-5 pt-4 border-t border-sky-100">
              <div className="bg-gradient-to-r from-sky-50 via-white to-sky-50/50 border border-sky-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-800">
                      Total Monthly Rental Cost
                    </span>
                    <span className="text-[11px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full font-sans">
                      Step 2 Total
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans">
                    <span>Rent: <strong className="text-slate-800">{formatCurrency(inputs.monthlyRent)}</strong></span>
                    <span>•</span>
                    <span>Renters Insurance: <strong className="text-slate-800">{formatCurrency(inputs.annualRentersInsurance / 12)}</strong></span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Total Monthly Cost
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-sans text-sky-900 tabular-nums">
                    {formatCurrency(rentMonthly)}
                    <span className="text-sm font-semibold text-slate-500 ml-1 font-sans">/mo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: TAX BENEFITS (ITEMIZING ONLY) */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center text-sky-700">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Step 3: Tax Benefits</h3>
                <p className="text-xs text-slate-500">
                  Itemized deductions from mortgage interest and property taxes reduce your taxable income.
                </p>
              </div>
            </div>

            {/* Income & Filing Status Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Annual Gross Income */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Annual Gross Household Income
                </label>
                <ModernNumericInput
                  prefix="$"
                  step="5000"
                  value={inputs.annualGrossIncome}
                  onChange={(val) => onInputChange('annualGrossIncome', Math.max(0, val))}
                  placeholder="100000"
                />
                <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                  Marginal tax bracket: <strong className="text-slate-800">{formatPercent(taxImpact.marginalTaxRate * 100, 0)}</strong>
                </span>
              </div>

              {/* Filing Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tax Filing Status
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onInputChange('filingStatus', 'single')}
                    className={`h-11 px-3 rounded-xl text-xs font-bold border transition-colors ${
                      inputs.filingStatus === 'single'
                        ? 'bg-sky-50 border-sky-400 text-sky-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Single
                  </button>
                  <button
                    type="button"
                    onClick={() => onInputChange('filingStatus', 'married')}
                    className={`h-11 px-3 rounded-xl text-xs font-bold border transition-colors ${
                      inputs.filingStatus === 'married'
                        ? 'bg-sky-50 border-sky-400 text-sky-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Married
                  </button>
                </div>
                <span className="text-[11px] text-slate-500 font-sans font-medium mt-1 block">
                  Itemizing as: <strong className="text-slate-800">{inputs.filingStatus === 'married' ? 'Married Filing Jointly' : 'Single'}</strong>
                </span>
              </div>
            </div>

            {/* WHAT YOU'RE ABLE TO CLAIM (PROMINENT ITEMIZING BREAKDOWN CARD) */}
            <div className="bg-white border-2 border-sky-100 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-sky-100 pb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <ChicagoStar size={11} className="text-red-500" />
                  <span>Itemized Tax Deductions You Are Able to Claim</span>
                </h4>
                <span className="text-[11px] font-mono text-slate-500">Year 1 Estimate</span>
              </div>

              {/* 3 Claim Grid Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Mortgage Interest Deduction */}
                <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-3.5 space-y-1">
                  <span className="text-[11px] font-bold text-slate-600 block">
                    Mortgage Interest Deduction
                  </span>
                  <div className="text-lg font-black font-mono text-sky-800 tabular-nums">
                    {formatCurrency(taxImpact.year1MortgageInterest)}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-snug">
                    Interest at {inputs.interestRate}% on {formatCurrency(loanAmount)} loan (IRS $750k cap compliant).
                  </p>
                </div>

                {/* 2. Property Tax Deduction */}
                <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-3.5 space-y-1">
                  <span className="text-[11px] font-bold text-slate-600 block">
                    Property Tax Deduction
                  </span>
                  <div className="text-lg font-black font-mono text-sky-800 tabular-nums">
                    {formatCurrency(inputs.annualPropertyTaxAmount)}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-snug">
                    Annual property taxes paid on the home.
                  </p>
                </div>

                {/* 3. Total Itemized Deductions (Cannot exceed $40,400 married / $20,200 single) */}
                <div className="bg-white border-2 border-slate-200 rounded-2xl p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600">
                      Total Itemized Deductions
                    </span>
                    {taxImpact.isCapped && (
                      <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded font-mono">
                        Capped
                      </span>
                    )}
                  </div>
                  <div className="text-lg font-black font-mono text-slate-900 tabular-nums">
                    {formatCurrency(taxImpact.totalItemizedDeductions)}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-snug">
                    {taxImpact.isCapped ? (
                      <>
                        Capped at <strong className="text-slate-800">{formatCurrency(taxImpact.maxDeductionCap)}</strong> for {inputs.filingStatus === 'married' ? 'married' : 'single'} (total before cap: {formatCurrency(taxImpact.uncappedItemizedDeductions)}).
                      </>
                    ) : (
                      <>
                        Interest ({formatCurrency(taxImpact.year1MortgageInterest, true)}) + Taxes ({formatCurrency(inputs.annualPropertyTaxAmount, true)}). Capped at {formatCurrency(taxImpact.maxDeductionCap)} for {inputs.filingStatus === 'married' ? 'married' : 'single'}.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Itemized Tax Savings Summary Banner */}
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold text-slate-900 block">
                      Estimated Tax Savings ({formatPercent(taxImpact.marginalTaxRate * 100, 0)} marginal tax bracket)
                    </span>
                    <span className="text-[11px] text-slate-600">
                      Your total itemized deductions of {formatCurrency(taxImpact.totalItemizedDeductions)} reduce your taxable income.
                    </span>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <span className="text-[10px] text-slate-500 uppercase font-mono block">
                      Annual Tax Savings
                    </span>
                    <span className="text-base font-black font-mono text-sky-700 tabular-nums">
                      +{formatCurrency(taxImpact.annualTaxSavings)}/yr
                    </span>
                    <span className="text-[10px] text-slate-500 block font-mono">
                      +{formatCurrency(taxImpact.effectiveMonthlySavings)}/mo savings
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: RETURN ON INVESTMENT */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center text-sky-700">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Step 4: Return on Investment
                </h3>
                <p className="text-xs text-slate-500">
                  Home appreciation, portfolio growth, investment assets, contributions, and monthly savings strategy.
                </p>
              </div>
            </div>

            {/* Growth Rates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Home Appreciation Rate */}
              <div className="bg-sky-50/70 border-2 border-sky-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-sky-600" />
                    <span>Estimated Annual Home Appreciation Rate</span>
                  </label>
                  <span className="font-sans text-sky-700 font-extrabold text-sm">
                    {inputs.homeAppreciationRate}%
                  </span>
                </div>

                <ModernNumericInput
                  suffix="%"
                  step="0.1"
                  min={0}
                  max={20}
                  value={inputs.homeAppreciationRate}
                  onChange={(val) => onInputChange('homeAppreciationRate', Math.max(0, val))}
                  placeholder="3.8"
                  className="bg-white"
                />

                <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                  Historical US long-term average is ~3.5%–4.0%/yr. Compounds the property value and home equity.
                </p>
              </div>

              {/* Investment Return Rate */}
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-red-500" />
                    <span>Estimated Annual Investment Return Rate</span>
                  </label>
                  <span className="font-sans text-red-600 font-extrabold text-sm">
                    {inputs.investmentReturnRate}%
                  </span>
                </div>

                <ModernNumericInput
                  suffix="%"
                  step="0.25"
                  min={0}
                  max={25}
                  value={inputs.investmentReturnRate}
                  onChange={(val) => onInputChange('investmentReturnRate', Math.max(0, val))}
                  placeholder="7.0"
                  className="bg-white"
                />

                <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                  Historical diversified stock index average is ~7.0%/yr. Compounds liquid investments and savings.
                </p>
              </div>
            </div>

            {/* Current Contributions and Assets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Current Investment Contributions */}
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-sky-600" />
                    <span>Current Investment Contributions</span>
                  </label>
                  <span className="font-sans text-sky-700 font-extrabold text-sm">
                    {formatCurrency(inputs.currentInvestmentContributions, true)}/yr
                  </span>
                </div>

                <ModernNumericInput
                  prefix="$"
                  step="500"
                  min={0}
                  value={inputs.currentInvestmentContributions}
                  onChange={(val) => onInputChange('currentInvestmentContributions', Math.max(0, val))}
                  placeholder={String(Math.round(inputs.annualGrossIncome * 0.1))}
                  className="bg-white"
                />

                <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                  Default is 10% of annual income ({formatCurrency(Math.round(inputs.annualGrossIncome * 0.1), true)}/yr · ~{formatCurrency(Math.round(inputs.currentInvestmentContributions / 12))}/mo). Annual ongoing additions to your market portfolio.
                </p>
              </div>

              {/* Current Investment Assets */}
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <PiggyBank className="w-4 h-4 text-emerald-600" />
                    <span>Current Investment Assets (Total Saved)</span>
                  </label>
                  <span className="font-sans text-emerald-700 font-extrabold text-sm">
                    {formatCurrency(inputs.currentInvestmentAssets, true)}
                  </span>
                </div>

                <ModernNumericInput
                  prefix="$"
                  step="2500"
                  min={0}
                  value={inputs.currentInvestmentAssets}
                  onChange={(val) => onInputChange('currentInvestmentAssets', Math.max(0, val))}
                  placeholder="125000"
                  className="bg-white"
                />

                <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
                  Total liquid savings and investments currently accumulated across retirement, brokerage, and savings accounts.
                </p>
              </div>
            </div>

            {/* Monthly Cost Comparison & Invest the Difference */}
            <div className="bg-white border-2 border-sky-100 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-100 pb-3">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <ChicagoStar size={11} className="text-red-500" />
                    <span>Monthly Cost of Buying vs. Renting</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Comparison of monthly cash outlays and option to invest the surplus difference.
                  </p>
                </div>

                {/* Button for 'Invest the Difference?' */}
                <button
                  type="button"
                  onClick={() => onInputChange('investTheDifference', !inputs.investTheDifference)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer shadow-2xs self-start sm:self-auto ${
                    inputs.investTheDifference
                      ? 'bg-sky-600 text-white hover:bg-sky-700 shadow-sm ring-2 ring-sky-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-300'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      inputs.investTheDifference ? 'bg-emerald-400' : 'bg-slate-400'
                    }`}
                  />
                  <span>Invest the Difference: {inputs.investTheDifference ? 'Yes' : 'No'}</span>
                </button>
              </div>

              {/* Monthly Cost Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Monthly Cost of Buying */}
                <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600 block">
                      Monthly Cost of Buying
                    </span>
                    <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">
                      PITI
                    </span>
                  </div>
                  <div className="text-lg font-black font-sans text-sky-800 tabular-nums">
                    {formatCurrency(buyCostMonthly)}
                    <span className="text-xs font-semibold text-sky-600">/mo</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-snug">
                    PITI: Principal &amp; Interest ({formatCurrency(monthlyPI)}), Taxes ({formatCurrency(monthlyPropertyTax)}), Insurance ({formatCurrency(monthlyInsurance)}){requiresPMI ? ` + PMI (${formatCurrency(monthlyPMI)})` : ''}.
                  </p>
                </div>

                {/* Monthly Cost of Renting */}
                <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-3.5 space-y-1">
                  <span className="text-[11px] font-bold text-slate-600 block">
                    Monthly Cost of Renting
                  </span>
                  <div className="text-lg font-black font-sans text-sky-800 tabular-nums">
                    {formatCurrency(rentMonthly)}
                    <span className="text-xs font-semibold text-sky-600">/mo</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-snug">
                    Monthly rent ({formatCurrency(inputs.monthlyRent)}) + renter&apos;s insurance ({formatCurrency(inputs.annualRentersInsurance / 12)}/mo).
                  </p>
                </div>

                {/* Monthly Cash Flow Difference */}
                <div className="bg-white border-2 border-slate-200 rounded-2xl p-3.5 space-y-1">
                  <span className="text-[11px] font-bold text-slate-600 block">
                    Monthly Difference
                  </span>
                  <div className="text-lg font-black font-sans text-slate-900 tabular-nums">
                    {formatCurrency(monthlyCostDiff)}
                    <span className="text-xs font-semibold text-slate-500">/mo</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-snug">
                    {isRentingCheaper
                      ? `Renting is currently ${formatCurrency(monthlyCostDiff)}/mo cheaper than buying (PITI).`
                      : `Buying (PITI) is currently ${formatCurrency(monthlyCostDiff)}/mo cheaper than renting.`}
                  </p>
                </div>
              </div>

              {/* Explanatory footer */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  {inputs.investTheDifference
                    ? `Active: The ${formatCurrency(monthlyCostDiff)}/mo monthly cash flow savings is systematically invested into market returns at ${inputs.investmentReturnRate}%/yr.`
                    : 'Off: The monthly savings is assumed spent rather than invested into liquid portfolio growth.'}
                </span>
                <button
                  type="button"
                  onClick={() => onInputChange('investTheDifference', !inputs.investTheDifference)}
                  className="text-xs font-bold text-sky-700 hover:text-sky-900 underline shrink-0 cursor-pointer self-start sm:self-auto"
                >
                  {inputs.investTheDifference ? 'Turn off investing difference' : 'Enable investing difference'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-sky-100 mt-6">
          {currentStep > 1 ? (
            <button
              onClick={() => handleStepSelect(currentStep - 1)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-sky-50 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <button
              onClick={() => handleStepSelect(currentStep + 1)}
              className="px-5 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <span>Next: {steps[currentStep].title}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={onComplete}
              className="px-6 py-2.5 text-xs font-extrabold text-white bg-red-500 hover:bg-red-600 active:bg-red-700 rounded-xl transition-colors flex items-center gap-2 shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>Calculate &amp; View Projections</span>
              <ChicagoStar size={12} className="text-white" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
