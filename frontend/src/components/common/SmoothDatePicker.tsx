import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { FloatingPopover } from './FloatingPopover';
import { getLocalTodayIso } from '../../utils/verification';

interface SmoothDatePickerProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  className?: string;
  accent?: 'blue' | 'indigo';
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseIsoParts(iso?: string): { year: number; month: number; day: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

function toIso(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatDisplayDate(iso: string): string {
  const parts = parseIsoParts(iso);
  if (!parts) return 'Select date';
  return `${String(parts.day).padStart(2, '0')} ${MONTHS[parts.month].slice(0, 3)} ${parts.year}`;
}

/**
 * Animated calendar date-picker replacing native browser <input type="date"> popups.
 */
export function SmoothDatePicker({
  id,
  ariaLabel,
  value,
  onChange,
  min,
  max,
  className = '',
  accent = 'blue',
}: SmoothDatePickerProps) {
  const todayIso = getLocalTodayIso();
  const effectiveMax = max ?? todayIso;
  const initialParts = parseIsoParts(value) ?? parseIsoParts(todayIso)!;

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialParts.year);
  const [viewMonth, setViewMonth] = useState(initialParts.month);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      const p = parseIsoParts(value) ?? parseIsoParts(todayIso)!;
      setViewYear(p.year);
      setViewMonth(p.month);
    }
  }, [open, value, todayIso]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{
      iso: string;
      day: number;
      inCurrentMonth: boolean;
      disabled: boolean;
    }> = [];

    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const prevM = viewMonth === 0 ? 11 : viewMonth - 1;
      const prevY = viewMonth === 0 ? viewYear - 1 : viewYear;
      const iso = toIso(prevY, prevM, d);
      cells.push({
        iso,
        day: d,
        inCurrentMonth: false,
        disabled: Boolean((min && iso < min) || (effectiveMax && iso > effectiveMax)),
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIso(viewYear, viewMonth, d);
      cells.push({
        iso,
        day: d,
        inCurrentMonth: true,
        disabled: Boolean((min && iso < min) || (effectiveMax && iso > effectiveMax)),
      });
    }

    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const nextM = viewMonth === 11 ? 0 : viewMonth + 1;
      const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;
      const iso = toIso(nextY, nextM, d);
      cells.push({
        iso,
        day: d,
        inCurrentMonth: false,
        disabled: Boolean((min && iso < min) || (effectiveMax && iso > effectiveMax)),
      });
    }

    return cells;
  }, [viewYear, viewMonth, min, effectiveMax]);

  const canGoNext = useMemo(() => {
    if (!effectiveMax) return true;
    const nextM = viewMonth === 11 ? 0 : viewMonth + 1;
    const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;
    return toIso(nextY, nextM, 1) <= effectiveMax;
  }, [viewYear, viewMonth, effectiveMax]);

  const canGoPrev = useMemo(() => {
    if (!min) return true;
    const prevM = viewMonth === 0 ? 11 : viewMonth - 1;
    const prevY = viewMonth === 0 ? viewYear - 1 : viewYear;
    const lastDayPrev = new Date(prevY, prevM + 1, 0).getDate();
    return toIso(prevY, prevM, lastDayPrev) >= min;
  }, [viewYear, viewMonth, min]);

  const goPrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const todayDisabled = Boolean((min && todayIso < min) || (effectiveMax && todayIso > effectiveMax));
  const selectedBg =
    accent === 'indigo'
      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
      : 'bg-blue-600 text-white shadow-sm shadow-blue-600/30';
  const focusRing =
    accent === 'indigo'
      ? 'focus:border-indigo-600 focus:ring-indigo-600/20'
      : 'focus:border-blue-600 focus:ring-blue-600/20';
  const todayRing =
    accent === 'indigo'
      ? 'ring-1 ring-indigo-500/50 text-indigo-600 dark:text-indigo-400'
      : 'ring-1 ring-blue-500/50 text-blue-600 dark:text-blue-400';

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white transition-colors hover:border-slate-400 dark:hover:border-slate-600 focus:outline-none focus:ring-2 ${focusRing} ${className}`}
      >
        <span className="truncate">{formatDisplayDate(value)}</span>
        <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
      </button>

      <FloatingPopover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        matchAnchorWidth={false}
        minWidth={288}
        estimatedHeight={340}
        className="p-3.5 w-[288px]"
      >
        <div role="dialog" aria-label={ariaLabel || 'Choose date'}>
          {/* Calendar Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goPrevMonth}
                disabled={!canGoPrev}
                aria-label="Previous month"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                disabled={!canGoNext}
                aria-label="Next month"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headings */}
          <div className="mt-2.5 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((wd) => (
              <span
                key={wd}
                className="py-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500"
              >
                {wd}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="mt-1 grid grid-cols-7 gap-1 text-center">
            {calendarDays.map((cell) => {
              const isSelected = cell.iso === value;
              const isToday = cell.iso === todayIso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={cell.disabled}
                  onClick={() => {
                    onChange(cell.iso);
                    setOpen(false);
                  }}
                  aria-label={cell.iso}
                  aria-pressed={isSelected}
                  className={`flex h-8 w-8 mx-auto items-center justify-center rounded-lg text-xs font-mono tabular-nums transition-all ${
                    isSelected
                      ? `${selectedBg} font-semibold`
                      : cell.disabled
                      ? 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
                      : cell.inCurrentMonth
                      ? `text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 ${
                          isToday ? todayRing : ''
                        }`
                      : 'text-slate-400 dark:text-slate-600 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={todayDisabled}
              onClick={() => {
                onChange(todayIso);
                setOpen(false);
              }}
              className={`font-semibold px-2 py-1 rounded-lg transition-colors disabled:opacity-40 ${
                accent === 'indigo'
                  ? 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50'
                  : 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-2 py-1 rounded-lg font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </FloatingPopover>
    </>
  );
}
