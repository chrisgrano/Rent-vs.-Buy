import { useState, useId } from 'react';
import { YearSnapshot } from '../types/calculator';
import { formatCurrency } from '../utils/formatters';
import { ChicagoStar } from './ChicagoElements';

interface InteractiveChartProps {
  snapshots: YearSnapshot[];
  breakEvenYearBuyVsRent: number | null;
  breakEvenYearBuyVsWait: number | null;
  enableWaitToBuy?: boolean;
}

export function InteractiveChart({
  snapshots,
  breakEvenYearBuyVsRent,
  enableWaitToBuy = true,
}: InteractiveChartProps) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const filterId = useId();

  // Chart dimensions
  const width = 900;
  const height = 360;
  const padding = { top: 35, right: 35, bottom: 40, left: 85 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const years = snapshots.map((s) => s.year);
  const minYear = 1;
  const maxYear = 30;

  // Metric: Total Net Worth (Home Equity + Liquid Investments)
  const buyValues = snapshots.map((s) => s.buyNow.netWorth);
  const rentValues = snapshots.map((s) => s.rent.netWorth);
  const waitValues = snapshots.map((s) => s.waitToBuy.netWorth);

  const seriesToConsider = enableWaitToBuy
    ? [...buyValues, ...rentValues, ...waitValues]
    : [...buyValues, ...rentValues];

  const minValue = Math.min(0, ...seriesToConsider);
  const maxValue = Math.max(100000, ...seriesToConsider) * 1.05;

  const getX = (year: number) => padding.left + ((year - minYear) / (maxYear - minYear)) * innerWidth;
  const getY = (val: number) => {
    const range = maxValue - minValue;
    if (range === 0) return padding.top + innerHeight / 2;
    const norm = (val - minValue) / range;
    return padding.top + (1 - norm) * innerHeight;
  };

  const generatePath = (vals: number[]) => {
    return vals
      .map((val, idx) => {
        const x = getX(years[idx]);
        const y = getY(val);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const buyPath = generatePath(buyValues);
  const rentPath = generatePath(rentValues);
  const waitPath = generatePath(waitValues);

  const buyAreaPath = `${buyPath} L ${getX(maxYear)} ${getY(minValue)} L ${getX(minYear)} ${getY(minValue)} Z`;

  const yTicksCount = 5;
  const yTicks = Array.from({ length: yTicksCount + 1 }).map((_, i) => {
    const val = minValue + ((maxValue - minValue) / yTicksCount) * i;
    return { val, y: getY(val) };
  });

  const xTicks = [1, 3, 5, 10, 15, 20, 25, 30];

  const activeYear = hoveredYear ?? 5; // Default inspector to Year 5
  const activeSnapshot = snapshots.find((s) => s.year === activeYear) ?? snapshots[4] ?? snapshots[0];
  const activeBuyVal = activeSnapshot.buyNow.netWorth;
  const activeRentVal = activeSnapshot.rent.netWorth;
  const activeWaitVal = activeSnapshot.waitToBuy.netWorth;

  return (
    <div className="bg-white border-2 border-sky-100 rounded-3xl p-5 sm:p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-sky-100">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <span>30-Year Wealth Trajectory</span>
            <ChicagoStar size={12} className="text-red-500" />
            {breakEvenYearBuyVsRent && (
              <span className="text-[11px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                Breakeven: Yr {breakEvenYearBuyVsRent}
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare total net balance sheet impact (Home Equity + Savings &amp; Investments) across all options.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1.5 bg-red-500 rounded-full inline-block shadow-2xs"></span>
            <span className="text-slate-800 font-bold">1. Buy Now</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1.5 bg-sky-500 rounded-full inline-block shadow-2xs"></span>
            <span className="text-slate-800 font-bold">2. Continue Renting</span>
          </div>
          {enableWaitToBuy && (
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1.5 bg-slate-500 rounded-full inline-block"></span>
              <span className="text-slate-700 font-semibold">3. Wait to Buy</span>
            </div>
          )}
        </div>
      </div>

      {/* Hover & Active Inspector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
        <span className="text-slate-500 text-[11px]">Hover over chart to inspect any year</span>
        <div className="flex items-center gap-2 text-slate-800 font-mono text-xs tabular-nums bg-sky-50/70 border border-sky-200 px-3 py-1.5 rounded-xl">
          <span className="font-bold text-slate-600">Yr {activeYear}:</span>
          <span className="text-red-600 font-extrabold">Buy {formatCurrency(activeBuyVal, true)}</span>
          <span className="text-sky-300">|</span>
          <span className="text-sky-700 font-extrabold">Rent {formatCurrency(activeRentVal, true)}</span>
          {enableWaitToBuy && (
            <>
              <span className="text-sky-300">|</span>
              <span className="text-slate-600 font-semibold">Wait {formatCurrency(activeWaitVal, true)}</span>
            </>
          )}
          <span className="text-sky-300">|</span>
          <span className={activeBuyVal >= activeRentVal ? 'text-red-600 font-black' : 'text-sky-700 font-black'}>
            Diff: {activeBuyVal >= activeRentVal ? '+' : ''}{formatCurrency(activeBuyVal - activeRentVal, true)}
          </span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none overflow-visible"
          onMouseLeave={() => setHoveredYear(null)}
        >
          <defs>
            <linearGradient id={`chart-glow-chicago-${filterId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DC2626" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#DC2626" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines - all solid */}
          {yTicks.map((tick, i) => (
            <g key={`ytick-${i}`}>
              <line
                x1={padding.left}
                y1={tick.y}
                x2={width - padding.right}
                y2={tick.y}
                stroke="#E0F2FE"
                strokeWidth={1}
              />
              <text
                x={padding.left - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="text-[11px] font-mono fill-slate-500 tabular-nums"
              >
                {formatCurrency(tick.val, true)}
              </text>
            </g>
          ))}

          {/* X ticks */}
          {xTicks.map((yr) => {
            const x = getX(yr);
            return (
              <g key={yr}>
                <line
                  x1={x}
                  y1={padding.top}
                  x2={x}
                  y2={height - padding.bottom}
                  stroke="#E0F2FE"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={height - padding.bottom + 18}
                  textAnchor="middle"
                  className="text-[11px] font-mono fill-slate-500"
                >
                  Yr {yr}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          <path d={buyAreaPath} fill={`url(#chart-glow-chicago-${filterId})`} />

          {/* Breakeven line - solid */}
          {breakEvenYearBuyVsRent && (
            <g>
              <line
                x1={getX(breakEvenYearBuyVsRent)}
                y1={padding.top}
                x2={getX(breakEvenYearBuyVsRent)}
                y2={height - padding.bottom}
                stroke="#DC2626"
                strokeWidth={1.5}
              />
              <text
                x={getX(breakEvenYearBuyVsRent) + 6}
                y={padding.top + 14}
                className="text-[10px] font-mono fill-red-600 font-bold"
              >
                Breakeven (Yr {breakEvenYearBuyVsRent})
              </text>
            </g>
          )}

          {/* Rent Line (Chicago Sky Blue) - SOLID */}
          <path
            d={rentPath}
            fill="none"
            stroke="#0284C7"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Wait Line (Slate) - SOLID */}
          {enableWaitToBuy && (
            <path
              d={waitPath}
              fill="none"
              stroke="#475569"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Buy Now Line (Chicago Red) - SOLID */}
          <path
            d={buyPath}
            fill="none"
            stroke="#DC2626"
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Milestones markers */}
          {[3, 5, 10, 20, 30].map((yr) => {
            const idx = yr - 1;
            const x = getX(yr);
            const yBuy = getY(buyValues[idx]);
            const yRent = getY(rentValues[idx]);
            const yWait = getY(waitValues[idx]);
            return (
              <g key={`milestone-${yr}`}>
                <circle cx={x} cy={yRent} r={3.5} fill="#0284C7" stroke="#FFFFFF" strokeWidth={1} />
                {enableWaitToBuy && (
                  <circle cx={x} cy={yWait} r={3.5} fill="#475569" stroke="#FFFFFF" strokeWidth={1} />
                )}
                <circle cx={x} cy={yBuy} r={4.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={1.5} />
              </g>
            );
          })}

          {/* Hover crosshair - solid */}
          {hoveredYear && (
            <line
              x1={getX(hoveredYear)}
              y1={padding.top}
              x2={getX(hoveredYear)}
              y2={height - padding.bottom}
              stroke="#0284C7"
              strokeWidth={1.5}
            />
          )}

          {/* Invisible hover columns */}
          {years.map((yr) => {
            const xLeft = getX(yr) - innerWidth / (maxYear - minYear) / 2;
            const colWidth = innerWidth / (maxYear - minYear);
            return (
              <rect
                key={`col-${yr}`}
                x={xLeft}
                y={padding.top}
                width={colWidth}
                height={innerHeight}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoveredYear(yr)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
