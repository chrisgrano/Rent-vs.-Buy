import { YearSnapshot } from '../types/calculator';
import { formatCurrency } from '../utils/formatters';
import { ChicagoStar } from './ChicagoElements';

interface SnapshotTableProps {
  snapshotPeriods: {
    y3: YearSnapshot;
    y5: YearSnapshot;
    y10: YearSnapshot;
    y20: YearSnapshot;
    y30: YearSnapshot;
  };
  enableWaitToBuy?: boolean;
}

export function SnapshotTable({
  snapshotPeriods,
  enableWaitToBuy = true,
}: SnapshotTableProps) {
  const columns = [
    { label: '3-Year', snap: snapshotPeriods.y3, year: 3 },
    { label: '5-Year', snap: snapshotPeriods.y5, year: 5 },
    { label: '10-Year', snap: snapshotPeriods.y10, year: 10 },
    { label: '20-Year', snap: snapshotPeriods.y20, year: 20 },
    { label: '30-Year', snap: snapshotPeriods.y30, year: 30 },
  ];

  return (
    <div className="bg-white border-2 border-sky-100 rounded-3xl p-5 sm:p-6 shadow-sm">
      {/* Table Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-sky-100">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <span>Balance Sheet Projections (Home Equity + Investments)</span>
            <ChicagoStar size={11} className="text-red-500" />
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Snapshot breakdown across standard milestones: 3, 5, 10, 20, and 30 years.
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto mt-3">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-sky-100">
              <th className="py-2.5 px-3 text-slate-600 font-bold w-56 bg-sky-50/50">
                Metric / Horizon
              </th>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className="py-2.5 px-3 text-right font-mono font-bold text-slate-800"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {/* BUY NOW SECTION */}
            <tr className="bg-red-50/40 font-bold text-slate-900">
              <td colSpan={columns.length + 1} className="py-2 px-3 text-red-700 tracking-wide flex items-center gap-1.5">
                <ChicagoStar size={10} className="text-red-500" />
                <span>OPTION 1: BUY NOW</span>
              </td>
            </tr>

            <tr className="hover:bg-slate-50 transition-colors">
              <td className="py-2 px-3 text-slate-700 pl-6 font-medium">
                Projected Home Value
              </td>
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className="py-2 px-3 text-right font-mono tabular-nums text-slate-800"
                >
                  {formatCurrency(col.snap.buyNow.homeValue)}
                </td>
              ))}
            </tr>

            <tr className="hover:bg-slate-50 transition-colors text-slate-500">
              <td className="py-1.5 px-3 pl-6">Remaining Mortgage Loan</td>
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className="py-1.5 px-3 text-right font-mono tabular-nums"
                >
                  {formatCurrency(col.snap.buyNow.remainingLoan)}
                </td>
              ))}
            </tr>

            <tr className="hover:bg-slate-50 transition-colors">
              <td className="py-2 px-3 text-slate-700 pl-6 font-medium">
                Home Equity (Value - Loan)
              </td>
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className="py-2 px-3 text-right font-mono tabular-nums font-bold text-red-600"
                >
                  {formatCurrency(col.snap.buyNow.netHomeEquity)}
                </td>
              ))}
            </tr>

            <tr className="hover:bg-slate-50 transition-colors">
              <td className="py-2 px-3 text-slate-700 pl-6">
                Savings &amp; Liquid Investments
              </td>
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className="py-2 px-3 text-right font-mono tabular-nums text-slate-600"
                >
                  {formatCurrency(col.snap.buyNow.liquidInvestments)}
                </td>
              ))}
            </tr>

            {/* Total Net Balance Sheet Buy Now */}
            <tr className="bg-red-50 font-bold border-t border-b border-red-200">
              <td className="py-2.5 px-3 text-red-950 pl-6">
                Total Net Balance Sheet (Equity + Savings)
              </td>
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className="py-2.5 px-3 text-right font-mono tabular-nums text-red-600 text-sm font-black"
                >
                  {formatCurrency(col.snap.buyNow.netWorth)}
                </td>
              ))}
            </tr>

            {/* CONTINUE RENTING SECTION */}
            <tr className="bg-sky-50/50 font-bold text-slate-900">
              <td colSpan={columns.length + 1} className="py-2 px-3 text-sky-800 tracking-wide">
                OPTION 2: CONTINUE RENTING
              </td>
            </tr>

            <tr className="hover:bg-slate-50 transition-colors text-slate-400">
              <td className="py-1.5 px-3 pl-6">Home Equity</td>
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className="py-1.5 px-3 text-right font-mono tabular-nums"
                >
                  $0
                </td>
              ))}
            </tr>

            <tr className="hover:bg-slate-50 transition-colors">
              <td className="py-2 px-3 text-slate-700 pl-6">
                Savings &amp; Liquid Investments (Compounded)
              </td>
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className="py-2 px-3 text-right font-mono tabular-nums text-sky-700 font-bold"
                >
                  {formatCurrency(col.snap.rent.liquidInvestments)}
                </td>
              ))}
            </tr>

            {/* Total Net Balance Sheet Rent */}
            <tr className="bg-sky-50 font-bold border-t border-b border-sky-200">
              <td className="py-2.5 px-3 text-sky-950 pl-6">
                Total Net Balance Sheet (Total Portfolio)
              </td>
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className="py-2.5 px-3 text-right font-mono tabular-nums text-sky-700 text-sm font-black"
                >
                  {formatCurrency(col.snap.rent.netWorth)}
                </td>
              ))}
            </tr>

            {/* WAIT TO BUY SECTION */}
            {enableWaitToBuy && (
              <>
                <tr className="bg-slate-50/80 font-bold text-slate-900">
                  <td colSpan={columns.length + 1} className="py-2 px-3 text-slate-700 tracking-wide">
                    OPTION 3: WAIT TO BUY (Rent then Purchase)
                  </td>
                </tr>

                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="py-2 px-3 text-slate-700 pl-6">Home Equity</td>
                  {columns.map((col, idx) => (
                    <td
                      key={idx}
                      className="py-2 px-3 text-right font-mono tabular-nums text-slate-700 font-medium"
                    >
                      {formatCurrency(col.snap.waitToBuy.netHomeEquity)}
                    </td>
                  ))}
                </tr>

                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="py-2 px-3 text-slate-700 pl-6">Savings &amp; Liquid Investments</td>
                  {columns.map((col, idx) => (
                    <td
                      key={idx}
                      className="py-2 px-3 text-right font-mono tabular-nums text-slate-600"
                    >
                      {formatCurrency(col.snap.waitToBuy.liquidInvestments)}
                    </td>
                  ))}
                </tr>

                <tr className="bg-slate-100 font-bold border-t border-b border-slate-200">
                  <td className="py-2.5 px-3 text-slate-900 pl-6">
                    Total Net Balance Sheet (Wait Scenario)
                  </td>
                  {columns.map((col, idx) => (
                    <td
                      key={idx}
                      className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800 text-sm font-black"
                    >
                      {formatCurrency(col.snap.waitToBuy.netWorth)}
                    </td>
                  ))}
                </tr>
              </>
            )}

            {/* SUMMARY COMPARISONS */}
            <tr className="bg-sky-100/70 font-bold text-slate-900">
              <td colSpan={columns.length + 1} className="py-2 px-3 tracking-wide flex items-center gap-1.5 text-slate-900">
                <ChicagoStar size={10} className="text-red-500" />
                <span>NET BALANCE SHEET DIFFERENCE</span>
              </td>
            </tr>

            <tr className="bg-white font-bold">
              <td className="py-2.5 px-3 text-slate-900 pl-6">
                Buy Now vs. Renting Difference
              </td>
              {columns.map((col, idx) => {
                const diff = col.snap.netAdvantageBuyVsRent;
                const isPos = diff >= 0;
                return (
                  <td
                    key={idx}
                    className={`py-2.5 px-3 text-right font-mono tabular-nums text-sm font-black ${
                      isPos ? 'text-red-600' : 'text-sky-700'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {formatCurrency(diff)}
                  </td>
                );
              })}
            </tr>

            {enableWaitToBuy && (
              <tr className="bg-white">
                <td className="py-2 px-3 text-slate-700 pl-6">
                  Buy Now vs. Waiting to Buy Difference
                </td>
                {columns.map((col, idx) => {
                  const diff = col.snap.netAdvantageBuyVsWait;
                  const isPos = diff >= 0;
                  return (
                    <td
                      key={idx}
                      className={`py-2 px-3 text-right font-mono tabular-nums font-bold ${
                        isPos ? 'text-red-600' : 'text-slate-700'
                      }`}
                    >
                      {isPos ? '+' : ''}
                      {formatCurrency(diff)}
                    </td>
                  );
                })}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
