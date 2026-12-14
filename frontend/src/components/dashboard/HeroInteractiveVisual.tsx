import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../common/MotionPrimitives';

interface HeroScenario {
  id: string;
  itemId: string;
  label: string;
  lostBy: string;
  foundAt: string;
  itemTitle: string;
  image: string;
  score: string;
  attributes: string[];
  handoverTime: string;
}

const SCENARIOS: HeroScenario[] = [
  {
    id: 'macbook',
    itemId: 'FI-1042',
    label: 'MacBook Pro',
    lostBy: 'Student Report · Engineering Hall',
    foundAt: 'Logged by East Lobby Desk',
    itemTitle: 'MacBook Pro 14-inch (M3)',
    image: '/src/assets/images/item_macbook_pro_1796628549468.jpg',
    score: '5/5 Excellent Match',
    attributes: ['Electronics', 'Engineering Hall', 'Silver', 'Apple', 'Date Window'],
    handoverTime: 'Matched in 18 mins',
  },
  {
    id: 'headphones',
    itemId: 'FI-1041',
    label: 'Headphones',
    lostBy: 'Student Report · Central Library',
    foundAt: 'Logged by Ground Info Desk',
    itemTitle: 'Wireless Noise-Cancelling Headphones',
    image: '/src/assets/images/item_sony_headphones_1796628551063.jpg',
    score: '5/5 Excellent Match',
    attributes: ['Electronics', 'Central Library', 'Navy Blue', 'Sony', 'Date Window'],
    handoverTime: 'Matched in 24 mins',
  },
  {
    id: 'backpack',
    itemId: 'FI-1040',
    label: 'Backpack',
    lostBy: 'Student Report · Student Union',
    foundAt: 'Logged by Welcome Concierge',
    itemTitle: 'Canvas & Leather Commuter Backpack',
    image: '/src/assets/images/item_leather_backpack_1796628550777.jpg',
    score: '4/5 Strong Match',
    attributes: ['Bags & Wallets', 'Student Union', 'Navy Blue', 'Date Window'],
    handoverTime: 'Matched in 35 mins',
  },
];

export function HeroInteractiveVisual() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SCENARIOS[activeIndex];

  return (
    <div className="relative flex h-full flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xl shadow-slate-900/[0.04] dark:shadow-none">
      {/* Interactive scenario switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Live Match Preview
        </span>
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1"
          role="tablist"
          aria-label="Preview campus recovery examples"
        >
          {SCENARIOS.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              onClick={() => setActiveIndex(idx)}
              className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                activeIndex === idx
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {activeIndex === idx && (
                <motion.span
                  layoutId="hero-scenario-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-md bg-white dark:bg-slate-900 shadow-xs"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{sc.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Animated connecting showcase */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 flex-1 flex flex-col justify-between gap-5"
        >
          <div className="relative overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800 aspect-[16/10] bg-slate-100 dark:bg-slate-800">
            <motion.img
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              src={current.image}
              alt={current.itemTitle}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-4 text-white">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-200">{current.foundAt}</p>
                  <p className="font-display text-base font-semibold text-white">
                    {current.itemTitle}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                  {current.score}
                </span>
              </div>
            </div>
          </div>

          {/* Connection pipeline connecting Lost Owner <-> Desk Item */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5">
              <p className="font-medium text-slate-500 dark:text-slate-400">Owner Report</p>
              <p className="mt-1 font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="truncate">{current.lostBy}</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5">
              <p className="font-medium text-slate-500 dark:text-slate-400">Ownership Guard</p>
              <p className="mt-1 font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">Private Secret Verification</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
              {current.attributes.map((attr) => (
                <span key={attr} className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  {attr}
                </span>
              ))}
            </div>
            <Link
              to={`/items/${current.itemId}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Inspect Item
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
