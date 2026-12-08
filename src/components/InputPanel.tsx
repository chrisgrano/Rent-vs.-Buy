import { useState } from 'react';
import { CalculatorInputs, FilingStatus } from '../types/calculator';
import { TaxImpactAnalysis } from '../types/calculator';
import { formatCurrency, formatPercent } from '../utils/formatters';
import {
  Home,
  Building2,
  CalendarClock,
  Receipt,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

interface InputPanelProps {
  inputs: CalculatorInputs;
  taxImpact: TaxImpactAnalysis;
  onInputChange: <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => void;
  onApplyPreset: (presetKey: string) => void;
}

export function InputPanel({
  inputs,
  taxImpact,
  onInputChange,
  onApplyPreset,
}: InputPanelProps) {
  const [showAdvancedAssumptions, setShowAdvancedAssumptions] = useState(false);
  const [showTaxDetails, setShowTaxDetails] = useState(false);

  const downPaymentDollars = inputs.homePrice * (inputs.downPaymentPercent / 100);
  const calculatedLoanAmount = Math.max(0, inputs.homePrice - downPaymentDollars);
  const ltv = inputs.homePrice > 0 ? (calculatedLoanAmount / inputs.homePrice) * 100 : 0;
  const requiresPMI = inputs.downPaymentPercent < 20 && ltv > 80;

  return (
    <div className="space-y-6">
      {/* Preset Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-medium text-slate-200">Quick Scenarios:</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => onApplyPreset('median')}
            className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
          >
            US Median ($425k)
          </button>
          <button
            onClick={() => onApplyPreset('highCost')}
            className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
          >
            Metro ($850k)
          </button>
          <button
            onClick={() => onApplyPreset('starter5pct')}
            className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
          >
            Starter 5% Down ($350k)
          </button>
        </div>
      </div>

      {/* Grid of Core Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* PANEL 1: HOME PURCHASE */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg backdrop-blur-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-semibold text-sm">
              <Home className="w-4 h-4 text-emerald-400" />
              <span>Purchase Details</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              Loan: {formatCurrency(calculatedLoanAmount, true)}
            </span>
          </div>

          {/* Home Purchase Price */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label className="text-slate-300 font-medium">Home Purchase Price</label>
              <span className="font-mono text-emerald-400 font-semibold tabular-nums">
                {formatCurrency(inputs.homePrice)}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
              <input
                type="number"
                step="5000"
                value={inputs.homePrice}
                onChange={(e) => onInputChange('homePrice', Math.max(0, Number(e.target.value)))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Down Payment % and $ */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label className="text-slate-300 font-medium">Down Payment</label>
              <span className="font-mono text-slate-300 tabular-nums">
                {inputs.downPaymentPercent}% ({formatCurrency(downPaymentDollars)})
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  value={inputs.downPaymentPercent}
                  onChange={(e) => {
                    const pct = Math.max(0, Math.min(100, Number(e.target.value)));
                    onInputChange('downPaymentPercent', pct);
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-slate-500 text-xs">%</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
                <input
                  type="number"
                  step="2500"
                  value={Math.round(downPaymentDollars)}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value));
                    const newPct = inputs.homePrice > 0 ? (val / inputs.homePrice) * 100 : 0;
                    onInputChange('downPaymentPercent', Number(newPct.toFixed(1)));
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Interest Rate & Loan Term */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Mortgage Rate
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.125"
                  min="1"
                  max="20"
                  value={inputs.interestRate}
                  onChange={(e) => onInputChange('interestRate', Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-slate-500 text-xs">%</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Loan Term
              </label>
              <select
                value={inputs.loanTermYears}
                onChange={(e) => onInputChange('loanTermYears', Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
              >
                <option value={30}>30 Years</option>
                <option value={15}>15 Years</option>
                <option value={20}>20 Years</option>
              </select>
            </div>
          </div>

          {/* Annual Property Taxes */}
          <div>
            <div className="flex justify-between items-center text-xs mb-1">
              <label className="text-slate-300 font-medium">Annual Property Taxes</label>
              <button
                type="button"
                onClick={() =>
                  onInputChange(
                    'propertyTaxInputMode',
                    inputs.propertyTaxInputMode === 'amount' ? 'rate' : 'amount'
                  )
                }
                className="text-[11px] text-emerald-400 hover:underline"
              >
                {inputs.propertyTaxInputMode === 'amount' ? 'Switch to %' : 'Switch to $'}
              </button>
            </div>
            {inputs.propertyTaxInputMode === 'amount' ? (
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
                <input
                  type="number"
                  step="250"
                  value={inputs.annualPropertyTaxAmount}
                  onChange={(e) =>
                    onInputChange('annualPropertyTaxAmount', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>
            ) : (
              <div className="relative">
                <input
                  type="number"
                  step="0.05"
                  value={inputs.annualPropertyTaxRate}
                  onChange={(e) =>
                    onInputChange('annualPropertyTaxRate', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-slate-500 text-xs">%</span>
              </div>
            )}
          </div>

          {/* Homeowners Insurance & PMI */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Homeowners Ins.
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
                <input
                  type="number"
                  step="100"
                  value={inputs.annualHomeInsurance}
                  onChange={(e) =>
                    onInputChange('annualHomeInsurance', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Annual cost</span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label className="font-medium text-slate-300">PMI Rate</label>
                {!requiresPMI && (
                  <span className="text-[10px] text-emerald-400 font-medium">No PMI (20%+)</span>
                )}
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.05"
                  value={inputs.pmiRate}
                  onChange={(e) => onInputChange('pmiRate', Math.max(0, Number(e.target.value)))}
                  className={`w-full bg-slate-950 border rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none ${
                    requiresPMI
                      ? 'border-amber-700/80 focus:border-amber-500'
                      : 'border-slate-700 focus:border-emerald-500'
                  }`}
                />
                <span className="absolute right-3 top-2.5 text-slate-500 text-xs">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                {requiresPMI ? `LTV ${ltv.toFixed(0)}% (drops at 80%)` : 'Not charged'}
              </span>
            </div>
          </div>
        </div>

        {/* PANEL 2: RENTAL DETAILS & TIMING */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg backdrop-blur-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-semibold text-sm">
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>Rental & Lease Details</span>
            </div>
          </div>

          {/* Monthly Rent */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label className="text-slate-300 font-medium">Monthly Rental Rate</label>
              <span className="font-mono text-amber-400 font-semibold tabular-nums">
                {formatCurrency(inputs.monthlyRent)}/mo
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
              <input
                type="number"
                step="50"
                value={inputs.monthlyRent}
                onChange={(e) => onInputChange('monthlyRent', Math.max(0, Number(e.target.value)))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Annual Rent Increase & Renters Insurance */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Annual Rent Increase
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  value={inputs.annualRentIncrease}
                  onChange={(e) =>
                    onInputChange('annualRentIncrease', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-slate-500 text-xs">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Historical ~3.5%</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Renters Insurance
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
                <input
                  type="number"
                  step="20"
                  value={inputs.annualRentersInsurance}
                  onChange={(e) =>
                    onInputChange('annualRentersInsurance', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Annual cost</span>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-3">
            <div className="flex items-center gap-2 text-slate-200 font-medium text-xs mb-3">
              <CalendarClock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Wait to Buy & Lease Timing</span>
            </div>

            {/* Wait to Buy Period */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label className="text-slate-300 font-medium">Wait Period</label>
                <span className="font-mono text-cyan-400 font-semibold tabular-nums">
                  {inputs.waitToBuyMonths} {inputs.waitToBuyMonths === 1 ? 'month' : 'months'}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={36}
                step={1}
                value={inputs.waitToBuyMonths}
                onChange={(e) => onInputChange('waitToBuyMonths', Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>1 mo</span>
                <span>12 mos (1 yr)</span>
                <span>24 mos</span>
                <span>36 mos</span>
              </div>
            </div>
          </div>
        </div>

        {/* PANEL 3: TAX IMPACT & ITEMIZING */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg backdrop-blur-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-semibold text-sm">
              <Receipt className="w-4 h-4 text-emerald-400" />
              <span>Tax Deduction Impact</span>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 tabular-nums">
              Bracket: {formatPercent(taxImpact.marginalTaxRate * 100, 0)}
            </span>
          </div>

          {/* Annual Gross Income */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label className="text-slate-300 font-medium">Annual Gross Income</label>
              <span className="font-mono text-slate-300 tabular-nums">
                {formatCurrency(inputs.annualGrossIncome)}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
              <input
                type="number"
                step="5000"
                value={inputs.annualGrossIncome}
                onChange={(e) =>
                  onInputChange('annualGrossIncome', Math.max(0, Number(e.target.value)))
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Filing Status */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Tax Filing Status</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onInputChange('filingStatus', 'single')}
                className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-colors border ${
                  inputs.filingStatus === 'single'
                    ? 'bg-emerald-950/60 border-emerald-600 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Single ($15k Std)
              </button>
              <button
                type="button"
                onClick={() => onInputChange('filingStatus', 'married')}
                className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-colors border ${
                  inputs.filingStatus === 'married'
                    ? 'bg-emerald-950/60 border-emerald-600 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Married ($30k Std)
              </button>
            </div>
          </div>

          {/* Itemize Toggle */}
          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-medium text-slate-200 block">Itemize Deductions</label>
                <span className="text-[11px] text-slate-400">
                  Claim mortgage interest & property taxes
                </span>
              </div>
              <input
                type="checkbox"
                checked={inputs.itemizesTaxes}
                onChange={(e) => onInputChange('itemizesTaxes', e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </div>

            {inputs.itemizesTaxes && (
              <div className="mt-3 pt-3 border-t border-slate-800">
                <label className="block text-[11px] text-slate-300 mb-1">
                  Other Itemized Deductions ($ state tax, charity)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-500 text-xs">$</span>
                  <input
                    type="number"
                    step="1000"
                    value={inputs.otherItemizedDeductions}
                    onChange={(e) =>
                      onInputChange('otherItemizedDeductions', Math.max(0, Number(e.target.value)))
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-7 pr-3 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Tax Result Summary Card */}
          <div
            className={`p-3 rounded-xl border text-xs transition-colors ${
              taxImpact.itemizingBeneficial
                ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200'
                : 'bg-slate-950/60 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between font-semibold">
              <span>Yr 1 Tax Deduction Savings:</span>
              <span className="font-mono text-sm font-bold tabular-nums text-emerald-300">
                {formatCurrency(taxImpact.annualTaxSavings)}/yr
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1 flex justify-between">
              <span>Monthly equivalent benefit:</span>
              <span className="font-mono text-emerald-400 font-medium">
                +{formatCurrency(taxImpact.effectiveMonthlySavings)}/mo
              </span>
            </div>

            {/* Toggle math breakdown */}
            <button
              type="button"
              onClick={() => setShowTaxDetails(!showTaxDetails)}
              className="mt-2 text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-1"
            >
              <span>{showTaxDetails ? 'Hide calculation details' : 'Show deduction calculation'}</span>
              {showTaxDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {showTaxDetails && (
              <div className="mt-2 pt-2 border-t border-slate-800 text-[10px] space-y-1 font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>Mortgage Interest (Yr 1):</span>
                  <span className="text-slate-200">{formatCurrency(taxImpact.year1MortgageInterest)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SALT Property Taxes (capped $10k):</span>
                  <span className="text-slate-200">{formatCurrency(taxImpact.eligiblePropertyTaxes)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Itemized Deductions:</span>
                  <span className="text-slate-200">{formatCurrency(taxImpact.totalItemizedDeductions)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Deduction ({inputs.filingStatus}):</span>
                  <span className="text-slate-200">{formatCurrency(taxImpact.standardDeduction)}</span>
                </div>
                <div className="flex justify-between font-semibold text-emerald-400">
                  <span>Excess Deduction above standard:</span>
                  <span>{formatCurrency(taxImpact.excessDeduction)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* EXPANDABLE ADVANCED WEALTH & ECONOMIC ASSUMPTIONS */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-md">
        <button
          type="button"
          onClick={() => setShowAdvancedAssumptions(!showAdvancedAssumptions)}
          className="w-full flex items-center justify-between text-left text-xs font-medium text-slate-300 hover:text-white"
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-slate-100">
              Wealth Engine & Economic Parameters
            </span>
            <span className="text-slate-500 font-normal hidden sm:inline">
              (Appreciation, Investment Growth, Maintenance & Closing Costs)
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400 text-xs">
            <span>{showAdvancedAssumptions ? 'Collapse' : 'Customize Assumptions'}</span>
            {showAdvancedAssumptions ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </button>

        {showAdvancedAssumptions && (
          <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Home Appreciation
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={inputs.homeAppreciationRate}
                  onChange={(e) =>
                    onInputChange('homeAppreciationRate', Number(e.target.value))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-2.5 top-2 text-slate-500 text-[11px]">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Historical ~3.8%</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Investment Return
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  value={inputs.investmentReturnRate}
                  onChange={(e) =>
                    onInputChange('investmentReturnRate', Number(e.target.value))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-2.5 top-2 text-slate-500 text-[11px]">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Stock index ~7.0%</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Home Maintenance
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={inputs.maintenanceRate}
                  onChange={(e) => onInputChange('maintenanceRate', Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-2.5 top-2 text-slate-500 text-[11px]">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">1% rule of thumb</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Purchase Closing Fee
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={inputs.closingCostsPercent}
                  onChange={(e) =>
                    onInputChange('closingCostsPercent', Number(e.target.value))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-2.5 top-2 text-slate-500 text-[11px]">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Title, lender 2-3%</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Selling Costs
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  value={inputs.sellingCostsPercent}
                  onChange={(e) =>
                    onInputChange('sellingCostsPercent', Number(e.target.value))
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
                <span className="absolute right-2.5 top-2 text-slate-500 text-[11px]">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Realtor fee ~5-6%</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Monthly HOA Dues
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-slate-500 text-xs">$</span>
                <input
                  type="number"
                  step="50"
                  value={inputs.hoaMonthly}
                  onChange={(e) => onInputChange('hoaMonthly', Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-6 pr-2 py-1.5 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <span className="text-[10px] text-slate-500 block mt-0.5">$0 if single family</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
