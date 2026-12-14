import React from 'react';
import { motion } from 'motion/react';
import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';
import { EASE_OUT_EXPO } from '../common/MotionPrimitives';

interface StatCardProps {
  label: string;
  value: number;
  suffix?: string;
  sublabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass?: string;
  decimals?: number;
  index?: number;
}

export function StatCard({
  label,
  value,
  suffix = '',
  sublabel,
  icon: Icon,
  accentClass = 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
  decimals = 0,
  index = 0,
}: StatCardProps) {
  const scaledTarget = decimals > 0 ? Math.round(value * Math.pow(10, decimals)) : value;
  const animated = useAnimatedCounter(scaledTarget, 750);
  const formatted =
    decimals > 0
      ? (animated / Math.pow(10, decimals)).toFixed(decimals)
      : animated.toLocaleString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.05, 0.2), ease: EASE_OUT_EXPO }}
      whileHover={{ y: -2 }}
      className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {formatted}
            {suffix}
          </p>
          {sublabel && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sublabel}</p>
          )}
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${accentClass}`}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
