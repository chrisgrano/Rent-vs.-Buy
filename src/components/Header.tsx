import { RotateCcw } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  onExport?: () => void;
}

export function Header({ onReset }: HeaderProps) {
  return (
    <header className="border-b border-sky-100 bg-white/95 backdrop-blur-md sticky top-0 z-40 shadow-xs">
      {/* Decorative Chicago Flag Dual Light Blue Stripes */}
      <div className="w-full h-1.5 flex flex-col justify-between bg-sky-50">
        <div className="h-0.5 bg-sky-400 w-full"></div>
        <div className="h-0.5 bg-sky-400 w-full"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Name */}
        <div className="flex items-center gap-3">
          <a
            href="/"
            className="text-xl font-black tracking-tight text-slate-900 hover:text-slate-800 transition-colors"
          >
            Buy vs. Rent
          </a>
        </div>

        {/* Primary Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-2xs"
            title="Reset to standard defaults"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}
