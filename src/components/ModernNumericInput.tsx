import React, { useState, useEffect, useRef } from 'react';

interface ModernNumericInputProps {
  value: number;
  onChange: (value: number) => void;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  min?: number;
  max?: number;
  step?: number | string;
  placeholder?: string;
  className?: string;
  id?: string;
  ariaLabel?: string;
  allowDecimals?: boolean;
  compact?: boolean;
}

export function ModernNumericInput({
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  step,
  placeholder,
  className = '',
  id,
  ariaLabel,
  allowDecimals = true,
  compact = false,
}: ModernNumericInputProps) {
  // text holds the exact raw user input, allowing empty string '' when user backspaces all digits
  const [text, setText] = useState<string>(() => (value === 0 ? '0' : String(value)));
  const isFocusedRef = useRef(false);

  // Sync external prop value changes (e.g. default changes, reset, or linked calculations)
  useEffect(() => {
    if (!isFocusedRef.current) {
      setText(value === 0 ? '0' : String(value));
    } else {
      // If focused, only update if the numerical difference is significant and not due to intermediate typing
      const currentParsed = parseFloat(text);
      if (!isNaN(currentParsed) && Math.abs(currentParsed - value) > 0.001 && text !== '') {
        setText(String(value));
      }
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;

    // Allow user to backspace-delete all digits (including zero), leaving field completely blank
    if (raw === '' || raw === '-') {
      setText('');
      onChange(min !== undefined && min > 0 ? min : 0);
      return;
    }

    // Filter characters according to allowDecimals
    if (allowDecimals) {
      raw = raw.replace(/[^0-9.]/g, '');
      const parts = raw.split('.');
      if (parts.length > 2) {
        raw = parts[0] + '.' + parts.slice(1).join('');
      }
    } else {
      raw = raw.replace(/[^0-9]/g, '');
    }

    setText(raw);

    // If ending in dot (e.g. "7."), keep display as "7." while user continues typing
    if (raw.endsWith('.')) {
      return;
    }

    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      let finalVal = parsed;
      if (max !== undefined && finalVal > max) {
        finalVal = max;
      }
      onChange(finalVal);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    isFocusedRef.current = true;
    // Auto-select text if it is just "0" so typing immediately replaces it
    if (text === '0') {
      e.target.select();
    }
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    if (text === '' || isNaN(parseFloat(text))) {
      const fallback = min !== undefined ? min : 0;
      setText(String(fallback));
      onChange(fallback);
    } else {
      let num = parseFloat(text);
      if (min !== undefined && num < min) num = min;
      if (max !== undefined && num > max) num = max;
      setText(String(num));
      onChange(num);
    }
  };

  return (
    <div className="relative w-full">
      {prefix && (
        <span
          className={`absolute ${
            compact ? 'left-2 text-[11px]' : 'left-3.5 text-xs'
          } top-1/2 -translate-y-1/2 text-slate-400 font-semibold pointer-events-none select-none z-10`}
        >
          {prefix}
        </span>
      )}
      <input
        id={id}
        aria-label={ariaLabel}
        type="text"
        inputMode={allowDecimals ? 'decimal' : 'numeric'}
        step={step}
        placeholder={placeholder}
        value={text}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={
          compact
            ? `w-full min-w-0 h-8 bg-white border border-slate-300 rounded-lg py-1 text-xs text-slate-900 font-sans font-bold text-center focus:bg-white focus:border-sky-500 focus:outline-none transition-all shadow-2xs box-border ${
                prefix ? 'pl-5' : 'pl-2'
              } ${suffix ? 'pr-5' : 'pr-2'} ${className}`
            : `w-full h-11 bg-slate-50 border border-slate-200 rounded-xl py-2 text-sm text-slate-900 font-sans font-semibold tracking-tight focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition-all shadow-2xs ${
                prefix ? 'pl-8' : 'pl-3.5'
              } ${suffix ? 'pr-8' : 'pr-3.5'} ${className}`
        }
      />
      {suffix && (
        <span
          className={`absolute ${
            compact ? 'right-2 text-[11px]' : 'right-3.5 text-xs'
          } top-1/2 -translate-y-1/2 text-slate-400 font-semibold pointer-events-none select-none z-10`}
        >
          {suffix}
        </span>
      )}
    </div>
  );
}
