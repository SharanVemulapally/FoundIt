import React, { useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { FloatingPopover } from './FloatingPopover';

export interface SelectOption {
  value: string;
  label: string;
}

interface SmoothSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<SelectOption | string>;
  placeholder?: string;
  className?: string;
  size?: 'sm' | 'md';
  accent?: 'blue' | 'indigo';
}

/**
 * Animated dropdown replacement for native <select> elements.
 */
export function SmoothSelect({
  id,
  ariaLabel,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  className = '',
  size = 'md',
  accent = 'blue',
}: SmoothSelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const normalized: SelectOption[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );
  const selected = normalized.find((o) => o.value === value);

  const focusRing =
    accent === 'indigo'
      ? 'focus:border-indigo-600 focus:ring-indigo-600/20'
      : 'focus:border-blue-600 focus:ring-blue-600/20';
  const activeOptionStyle =
    accent === 'indigo'
      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
      : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold';
  const activeCheckColor =
    accent === 'indigo'
      ? 'text-indigo-600 dark:text-indigo-400'
      : 'text-blue-600 dark:text-blue-400';

  const paddingClass =
    size === 'sm' ? 'px-2.5 py-1.5 text-xs rounded-lg' : 'px-3.5 py-2.5 text-sm rounded-xl';

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-left text-slate-900 dark:text-white transition-colors hover:border-slate-400 dark:hover:border-slate-600 focus:outline-none focus:ring-2 ${focusRing} ${paddingClass} ${className}`}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-slate-600 dark:text-slate-200' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <FloatingPopover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        minWidth={size === 'sm' ? 150 : 190}
        estimatedHeight={260}
      >
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="max-h-64 overflow-y-auto p-1.5 space-y-0.5"
        >
          {normalized.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors ${
                    size === 'sm' ? 'text-xs' : 'text-sm'
                  } ${
                    isSelected
                      ? activeOptionStyle
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className={`h-3.5 w-3.5 shrink-0 ${activeCheckColor}`} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </FloatingPopover>
    </>
  );
}
