import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ClipboardCheck,
  FilePlus2,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CAMPUS_FAQS } from '../services/mockData';
import { EASE_OUT_EXPO, FadeInView } from '../components/common/MotionPrimitives';

const WORKFLOW_STEPS = [
  {
    num: '01',
    role: 'Campus Desk Staff',
    title: 'Desk Staff Logs Found Belongings',
    desc: 'Security and operations desks photograph every turned-in item, pin its campus block on the map, and record a private verification question and secret answer.',
    icon: ClipboardCheck,
    accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60',
  },
  {
    num: '02',
    role: 'Student',
    title: 'Browse Live Inventory or File a Lost Report',
    desc: 'Students search found desk inventories by category, colour, block, or natural language—or submit a structured lost report with a date window.',
    icon: FilePlus2,
    accent: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
  },
  {
    num: '03',
    role: 'Smart Matching Engine',
    title: 'Five-Attribute Smart Matching',
    desc: 'FoundIt compares every active lost report against desk inventories across category, campus block, date window, colour, and brand—explaining why each match fits.',
    icon: Sparkles,
    accent: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60',
  },
  {
    num: '04',
    role: 'Verified Handover',
    title: 'Answer Verification & Collect with ID',
    desc: 'Claimants answer the item’s verification prompt. Desk Administrators compare the answer against the hidden secret key, approve the claim, and hand over the item.',
    icon: ShieldCheck,
    accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
  },
];

const MATCH_SIGNALS = [
  {
    signal: 'Item Category',
    weight: 'Primary Signal',
    detail: 'Matches Electronics, Bags & Wallets, Books & Stationery, Clothing, or Sports Gear.',
  },
  {
    signal: 'Campus Block',
    weight: 'High Signal',
    detail: 'Prioritizes items logged in or adjacent to the building where you last saw yours.',
  },
  {
    signal: 'Found Date Window',
    weight: 'Temporal Signal',
    detail: 'Aligns desk intake dates with the start and end dates on your lost report.',
  },
  {
    signal: 'Colour & Brand',
    weight: 'Physical Signals',
    detail: 'Cross-checks finish, primary colour, and manufacturer for high-confidence ranking.',
  },
];

export function HowItWorks() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="overflow-x-clip">
      {/* Page Hero */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-slate-50/90 via-white to-white dark:from-slate-900/60 dark:via-slate-950 dark:to-slate-950 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
            className="max-w-3xl"
          >
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
              How FoundIt Works
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.12]">
              From Campus Desk Intake to Verified Owner Handover
            </h1>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Every found item follows a transparent, security-checked four-step chain of custody so
              students recover belongings quickly while high-value items stay protected.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Explore Found Items
              </Link>
              <Link
                to="/student/report-lost"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Report Lost Item
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Four-Step Workflow */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Four-Step Recovery Process
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Designed for campus security desks and students across all six connected buildings.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {WORKFLOW_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.article
                  key={step.num}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.32, delay: i * 0.06, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 hover:border-blue-300 dark:hover:border-blue-700/80 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${step.accent}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                      STEP {step.num} · {step.role.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {step.desc}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Smart Matching + Security */}
      <section className="py-16 lg:py-20 bg-slate-50/70 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <FadeInView className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
                How Smart Matching Scores Items
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Instead of relying on exact titles, FoundIt scores candidate matches across multiple
                physical and campus-location signals.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {MATCH_SIGNALS.map((sig) => (
                  <div
                    key={sig.signal}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                        {sig.signal}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-blue-600 dark:text-blue-400">
                        {sig.weight}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {sig.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/student/matches"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Open AI Smart Matching
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  View Campus Desks Map
                </Link>
              </div>
            </FadeInView>

            <FadeInView
              delay={0.08}
              className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white p-7 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold text-white">
                  Ownership Protection
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Every claim requires proving details only the true owner would know before desk
                  pickup is authorized.
                </p>

                <ul className="mt-6 space-y-4 text-sm text-slate-200">
                  <li className="flex items-start gap-3">
                    <Lock className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-white">Write-Only Secret Keys:</strong>{' '}
                      Secret answers are never returned in public API listings.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <UserCheck className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-white">Staff-Verified Approval:</strong>{' '}
                      Desk Administrators review every claim and attach pickup notes.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-white">Student ID Handover:</strong>{' '}
                      Approved claimants bring their Student ID to the listed campus desk.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <Link
                  to="/register"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-slate-100 transition-colors"
                >
                  Create Student Account
                </Link>
              </div>
            </FadeInView>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Common Questions
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Quick answers about lost reports, claim verification, and desk pickups.
            </p>
          </div>

          <div className="mt-10 divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            {CAMPUS_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
