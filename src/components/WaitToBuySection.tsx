import { CalculatorInputs, SimulationResult } from '../types/calculator';
import { formatCurrency } from '../utils/formatters';
import { Clock, DollarSign } from 'lucide-react';
import { ChicagoStar } from './ChicagoElements';
import { ModernNumericInput } from './ModernNumericInput';

interface WaitToBuySectionProps {
  inputs: CalculatorInputs;
  simulation: SimulationResult;
  onInputChange: <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => void;
}

export function WaitToBuySection({
  inputs,
  onInputChange,
}: WaitToBuySectionProps) {
  const waitDownPaymentPct = inputs.waitDownPaymentPercent ?? inputs.downPaymentPercent;

  // Future estimated home price at the end of the wait period
  const monthlyApprec = Math.pow(1 + inputs.homeAppreciationRate / 100, 1 / 12) - 1;
  const projectedFuturePrice = inputs.homePrice * Math.pow(1 + monthlyApprec, inputs.waitToBuyMonths);
  const projectedDownPaymentAmount = projectedFuturePrice * (waitDownPaymentPct / 100);
  const projectedLoanAmount = Math.max(0, projectedFuturePrice - projectedDownPaymentAmount);

  return (
    <div className="bg-white border-2 border-sky-100 rounded-3xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-sky-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center text-sky-700">
              <Clock className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <span>Wait to Buy Scenario</span>
              <ChicagoStar size={11} className="text-red-500" />
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Toggle the wait-to-buy scenario and customize your waiting duration and target down payment.
          </p>
        </div>

        {/* Toggle on or off */}
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inputs.enableWaitToBuy}
              onChange={(e) => onInputChange('enableWaitToBuy', e.target.checked)}
              className="sr-only peer"
            />
            <div className="relative w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-600"></div>
            <span className="ms-2.5 text-xs font-bold text-slate-800">
              {inputs.enableWaitToBuy ? 'Option Enabled' : 'Option Disabled'}
            </span>
          </label>
        </div>
      </div>

      {inputs.enableWaitToBuy ? (
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Wait Duration Slider */}
          <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-4 space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-800">
              <label className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-600" />
                <span>Wait to Buy Duration</span>
              </label>
              <span className="font-mono text-sm text-sky-700 font-black">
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
              className="w-full h-2.5 bg-sky-200 rounded-lg appearance-none cursor-pointer accent-red-500 mt-2"
            />

            <div className="flex justify-between text-[10px] text-slate-500 font-mono pt-1">
              <span>1 mo</span>
              <span>6 mos</span>
              <span>12 mos (1 yr)</span>
              <span>24 mos</span>
              <span>36 mos</span>
            </div>

            <p className="text-[11px] text-slate-600 leading-snug pt-1">
              You continue renting for {inputs.waitToBuyMonths} months before purchasing.
            </p>
          </div>

          {/* Wait Scenario Down Payment Control */}
          <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-4 space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-800">
              <label className="flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-sky-600" />
                <span>Wait Scenario Down Payment</span>
              </label>
              <span className="font-mono text-xs text-slate-600">
                Est. Price at Mo {inputs.waitToBuyMonths}: <strong className="text-slate-800">{formatCurrency(projectedFuturePrice)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Down Payment %
                </label>
                <ModernNumericInput
                  suffix="%"
                  step="1"
                  min={0}
                  max={100}
                  value={waitDownPaymentPct}
                  onChange={(pct) =>
                    onInputChange('waitDownPaymentPercent', Math.min(100, Math.max(0, pct)))
                  }
                  placeholder="20"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Dollar Amount (est.)
                </label>
                <div className="h-10 px-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs font-mono font-bold text-slate-800">
                  <span>{formatCurrency(projectedDownPaymentAmount)}</span>
                  <span className="text-[10px] text-slate-400 font-sans font-normal">
                    Loan: {formatCurrency(projectedLoanAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick down payment presets */}
            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
              <span className="text-[10px] text-slate-500 font-medium">Presets:</span>
              {[5, 10, 15, 20, 25].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => onInputChange('waitDownPaymentPercent', pct)}
                  className={`px-2 py-0.5 text-[11px] font-bold rounded-lg transition-colors border ${
                    waitDownPaymentPct === pct
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  {pct}%
                </button>
              ))}
              <button
                type="button"
                onClick={() => onInputChange('waitDownPaymentPercent', inputs.downPaymentPercent)}
                className="px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:text-sky-700 bg-white border border-slate-200 hover:border-sky-300 rounded-lg transition-colors"
                title="Match initial Buy Now down payment percentage"
              >
                Match Buy Now ({inputs.downPaymentPercent}%)
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
          The &quot;Wait to Buy&quot; comparison is currently toggled off. Toggle it back on to view the 3-option comparison across charts and tables.
        </div>
      )}
    </div>
  );
}
