import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { useAnimatedCounter } from '../hooks/useAnimatedCounter';
import { CAMPUS_FAQS, CAMPUS_TESTIMONIALS } from '../services/mockData';
import { HeroInteractiveVisual } from '../components/dashboard/HeroInteractiveVisual';
import { ItemCard } from '../components/items/ItemCard';
import { EASE_OUT_EXPO, FadeInView } from '../components/common/MotionPrimitives';

function AnimatedStat({
  value,
  suffix = '',
  label,
  detail,
}: {
  value: number;
  suffix?: string;
  label: string;
  detail: string;
}) {
  const count = useAnimatedCounter(value, 1000);
  return (
    <div className="py-2 sm:px-6 first:sm:pl-0 last:sm:pr-0">
      <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
        {count.toLocaleString()}
        {suffix}
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</p>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{detail}</p>
    </div>
  );
}

const STEPS = [
  {
    num: '01.',
    title: 'Desk Staff Logs Found Belongings',
    desc: 'Campus security desks photograph each found item, pin its campus block, and set a private ownership verification question.',
  },
  {
    num: '02.',
    title: 'Report or Search in Natural Language',
    desc: 'Students browse live found listings or submit a structured lost report with location, date window, brand, and colour.',
  },
  {
    num: '03.',
    title: 'Five-Attribute Smart Matching',
    desc: 'FoundIt scores candidate matches across category, block, date window, colour, and brand—highlighting why each item fits.',
  },
  {
    num: '04.',
    title: 'Verified Campus Handover',
    desc: 'Answer the verification prompt to submit a claim. Once Desk Admins confirm a match, pick up your item with Student ID.',
  },
];

export function Home() {
  const { publicItems } = useAppData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  const recentAvailable = publicItems
    .filter((i) => i.status === 'Available' || i.status === 'Pending Claim')
    .slice(0, 6);

  return (
    <div className="overflow-x-clip">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-slate-50/90 via-white to-white dark:from-slate-900/60 dark:via-slate-950 dark:to-slate-950 pt-10 pb-14 lg:pt-14 lg:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                FoundIt · Smart Campus Lost &amp; Found
              </p>
              <h1
                className="mt-4 font-display font-bold tracking-tight text-slate-950 dark:text-white leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.6rem)' }}
              >
                Lost Something on Campus? Let&apos;s Find It Together.
              </h1>
              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                A smarter way to reconnect lost belongings with their rightful owners. Search
                verified desk inventories across every campus building, match items in seconds,
                and recover what matters safely.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Explore Found Items
                </Link>
                <Link
                  to="/student/report-lost"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-3.5 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Report Lost Item
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
                Six connected campus desks · Zero public exposure of secret verification answers ·
                Student &amp; Desk Administrator portals
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <HeroInteractiveVisual />
            </motion.div>
          </div>

          {/* Full-width 4-column animated statistics row */}
          <FadeInView className="mt-12 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 sm:p-7">
            <AnimatedStat
              value={1842}
              suffix="+"
              label="Items Found"
              detail="Logged across 6 campus desks"
            />
            <AnimatedStat
              value={1594}
              suffix="+"
              label="Items Returned"
              detail="86.5% verified campus return rate"
            />
            <AnimatedStat
              value={12400}
              suffix="+"
              label="Active Students"
              detail="Protected across all faculties"
            />
            <AnimatedStat
              value={96}
              suffix="%"
              label="Successful Matches"
              detail="Within 48 hours of reporting"
            />
          </FadeInView>
        </div>
      </section>

      {/* Recently Found Items */}
      <section className="py-16 lg:py-24 border-t border-slate-100 dark:border-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Recently Found Items
              </h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Freshly cataloged belongings currently held safely at campus operations desks.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Browse full catalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentAvailable.map((item, idx) => (
              <ItemCard key={item.id} item={item} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* How FoundIt Works */}
      <section
        id="how-it-works"
        className="py-16 lg:py-24 bg-slate-50/70 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              How FoundIt Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              A transparent four-step chain of custody from discovery to verified student return.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.32, delay: i * 0.06 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
              >
                <span className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {step.num}
                </span>
                <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Smart Matching Technology + Campus Safety Asymmetric Bento */}
      <section id="about" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Smart Matching Feature Card (col-span-7) */}
            <FadeInView className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Smart Matching Technology
                </h2>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400">
                  Describe what you lost in everyday language or compare against your submitted
                  reports. FoundIt scores every desk item transparently across five weighted
                  signals so you immediately know why a match appeared.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {[
                    { tier: '5/5 Excellent Match', note: 'Category, block, date, colour & brand aligned' },
                    { tier: '4/5 Strong Match', note: 'Four key physical & campus signals confirmed' },
                    { tier: '3/5 Possible Match', note: 'Worth reviewing for adjacent campus buildings' },
                    { tier: 'Natural Language', note: 'Search “silver laptop engineering hall” directly' },
                  ].map((item) => (
                    <div
                      key={item.tier}
                      className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5"
                    >
                      <p className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                        {item.tier}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {item.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/student/matches"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Open AI Smart Matching
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <MapPin className="h-4 w-4" />
                  View Interactive Campus Map
                </Link>
              </div>
            </FadeInView>

            {/* Campus Safety Card (col-span-5) */}
            <FadeInView delay={0.08} className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-900 text-white p-8 flex flex-col justify-between">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold text-white">
                  Campus Safety First
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Built with campus security standards so high-value electronics, wallets, and
                  academic documents never fall into the wrong hands.
                </p>

                <ul className="mt-6 space-y-4 text-sm text-slate-200">
                  <li className="flex items-start gap-3">
                    <Lock className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-white">Hidden Verification Keys:</strong>{' '}
                      Secret verification answers remain strictly invisible on public item pages.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <UserCheck className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-white">Role-Gated Administration:</strong>{' '}
                      Public sign-up is strictly Student-only; Desk Administrators are provisioned
                      by Campus Operations.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-white">Audited Claim Decisions:</strong>{' '}
                      Every approval, rejection, and physical handover is logged with timestamps
                      and desk notes.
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

      {/* Testimonials */}
      <section className="py-16 lg:py-24 bg-slate-50/70 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Trusted Across Campus
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Real recovery stories from students and campus operations leaders.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {CAMPUS_TESTIMONIALS.map((t, i) => (
              <motion.figure
                key={t.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.34, delay: i * 0.07, ease: EASE_OUT_EXPO }}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
              >
                <blockquote className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.role} · <span className="font-medium text-blue-600 dark:text-blue-400">{t.outcome}</span>
                  </p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Everything you need to know about reporting, matching, and claiming campus items.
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
