import { useState, useMemo } from 'react';
import { CalculatorInputs } from './types/calculator';
import { runSimulation } from './utils/financialEngine';
import { Header } from './components/Header';
import { Wizard } from './components/Wizard';
import { InteractiveChart } from './components/InteractiveChart';
import { SnapshotTable } from './components/SnapshotTable';
import { WaitToBuySection } from './components/WaitToBuySection';
import { Edit3 } from 'lucide-react';
import { formatCurrency } from './utils/formatters';
import { ChicagoStar } from './components/ChicagoElements';

const DEFAULT_INPUTS: CalculatorInputs = {
  homePrice: 500000,
  downPaymentPercent: 20,
  interestRate: 7.5,
  loanTermYears: 30,
  annualPropertyTaxRate: 1.9,
  annualPropertyTaxAmount: 9500,
  propertyTaxInputMode: 'amount',
  annualHomeInsurance: 1800,
  pmiRate: 0.5,
  closingCostsPercent: 2.5,
  maintenanceRate: 0,
  hoaMonthly: 0,

  monthlyRent: 2400,
  annualRentIncrease: 3.5,
  annualRentersInsurance: 240,

  enableWaitToBuy: true,
  waitToBuyMonths: 12,
  waitDownPaymentPercent: 20,

  annualGrossIncome: 100000,
  filingStatus: 'married',
  itemizesTaxes: true,
  otherItemizedDeductions: 4000,

  homeAppreciationRate: 3.8,
  investmentReturnRate: 7.0,
  currentInvestmentContributions: 10000, // Default 10% of $100,000
  currentInvestmentAssets: 125000, // Total currently saved
  investTheDifference: true, // Whether to invest monthly cost difference
  sellingCostsPercent: 0,
  inflationRate: 2.5,
};

export default function App() {
  const [inputs, setInputs] = useState<CalculatorInputs>(DEFAULT_INPUTS);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [currentWizardStep, setCurrentWizardStep] = useState<number>(1);

  const handleInputChange = <K extends keyof CalculatorInputs>(
    key: K,
    value: CalculatorInputs[K]
  ) => {
    setInputs((prev) => {
      const updated = { ...prev, [key]: value };
      if (key === 'annualGrossIncome') {
        const prevIncome = prev.annualGrossIncome;
        const newIncome = value as number;
        if (prev.currentInvestmentContributions === Math.round(prevIncome * 0.1)) {
          updated.currentInvestmentContributions = Math.round(newIncome * 0.1);
        }
      } else if (key === 'homePrice') {
        if (prev.propertyTaxInputMode === 'rate') {
          updated.annualPropertyTaxAmount = Math.round(
            (value as number) * (prev.annualPropertyTaxRate / 100)
          );
        }
      } else if (key === 'annualPropertyTaxRate') {
        updated.annualPropertyTaxAmount = Math.round(
          prev.homePrice * ((value as number) / 100)
        );
      } else if (key === 'annualPropertyTaxAmount') {
        updated.annualPropertyTaxRate =
          prev.homePrice > 0
            ? Number((((value as number) / prev.homePrice) * 100).toFixed(2))
            : 0;
      }
      return updated;
    });
  };

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    setCurrentWizardStep(1);
    setShowResults(false);
  };

  const handleExport = () => {
    window.print();
  };

  // Run simulation calculation (defaults snapshot to Year 5 for primary highlight)
  const simulation = useMemo(() => {
    return runSimulation(inputs, 5);
  }, [inputs]);

  return (
    <div className="min-h-screen bg-sky-50/20 text-slate-900 flex flex-col font-sans">
      <Header onReset={handleReset} onExport={handleExport} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {!showResults ? (
          /* --- WIZARD INPUT VIEW (SHOWN EXCLUSIVELY UNTIL STEP 4 COMPLETION) --- */
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center sm:text-left space-y-1">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                Rent, Buy Now, or Buy Later?
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
                A 4-step quiz to help you decide what your next best steps are for building long-term wealth.
              </p>
            </div>

            <Wizard
              inputs={inputs}
              taxImpact={simulation.taxImpact}
              onInputChange={handleInputChange}
              onComplete={() => setShowResults(true)}
              currentStep={currentWizardStep}
              onStepChange={setCurrentWizardStep}
            />
          </div>
        ) : (
          /* --- RESULTS VIEW (REVEALED ONLY AT THE END) --- */
          <div className="space-y-6">
            {/* Top Results Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-2 border-sky-100 p-4 rounded-3xl shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                  <ChicagoStar size={20} className="text-red-500" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-slate-900">
                    Projections: {formatCurrency(inputs.homePrice)} Home ({inputs.interestRate}%) vs. {formatCurrency(inputs.monthlyRent)}/mo Rent
                  </h2>
                  <p className="text-xs text-slate-500">
                    Appreciation: {inputs.homeAppreciationRate}%/yr · Investment Return: {inputs.investmentReturnRate}%/yr · Wait Period: {inputs.waitToBuyMonths} mos
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-auto">
                <button
                  onClick={() => setShowResults(false)}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Edit Wizard Inputs</span>
                </button>
              </div>
            </div>

            {/* WAIT TO BUY SCENARIO CONTROLS (MOVED ABOVE BALANCE SHEET PROJECTIONS) */}
            <section aria-label="Wait to Buy Scenario Controls">
              <WaitToBuySection
                inputs={inputs}
                simulation={simulation}
                onInputChange={handleInputChange}
              />
            </section>

            {/* BALANCE SHEET PROJECTIONS WIDGET */}
            <section aria-label="Balance Sheet Projections Table">
              <SnapshotTable
                snapshotPeriods={simulation.snapshotPeriods}
                enableWaitToBuy={inputs.enableWaitToBuy}
              />
            </section>

            {/* 30-YEAR WEALTH TRAJECTORY LINE GRAPH */}
            <section aria-label="Trajectory Line Graph">
              <InteractiveChart
                snapshots={simulation.snapshots}
                breakEvenYearBuyVsRent={simulation.breakEvenYearBuyVsRent}
                breakEvenYearBuyVsWait={simulation.breakEvenYearBuyVsWait}
                enableWaitToBuy={inputs.enableWaitToBuy}
              />
            </section>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-sky-100 bg-white py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ChicagoStar size={12} className="text-red-500" />
            <span className="font-extrabold text-slate-900">Buy vs. Rent</span>
            <span>·</span>
            <span>Rent, Buy Now, or Buy Later?</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
