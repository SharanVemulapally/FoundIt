import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { findMatchesForReport, matchNaturalLanguageQuery } from '../utils/matchingEngine';
import { ItemImage } from '../components/common/ItemImage';
import { EmptyState } from '../components/common/EmptyState';
import { SmoothSelect } from '../components/common/SmoothSelect';

const SAMPLE_PROMPTS = [
  'Silver Apple MacBook lost in Engineering Hall',
  'Navy wireless Sony headphones Central Library',
  'Brown leather wallet Student Union',
  'Blue water bottle and tennis racket Athletics',
];

export function SuggestedMatches({ adminView = false }: { adminView?: boolean }) {
  const { user } = useAuth();
  const { publicItems, lostReports } = useAppData();
  const [searchParams] = useSearchParams();
  const initialReportId = searchParams.get('reportId');

  const relevantReports = useMemo(
    () =>
      adminView
        ? lostReports
        : lostReports.filter((r) => !user || r.userId === user.id),
    [adminView, lostReports, user]
  );

  const [mode, setMode] = useState<'report' | 'query'>(initialReportId ? 'report' : 'report');
  const [selectedReportId, setSelectedReportId] = useState<string>(
    initialReportId || relevantReports[0]?.id || ''
  );
  const [nlQuery, setNlQuery] = useState('');

  const selectedReport =
    relevantReports.find((r) => r.id === selectedReportId) || relevantReports[0];

  const matches = useMemo(() => {
    if (mode === 'query') {
      return nlQuery.trim() ? matchNaturalLanguageQuery(nlQuery, publicItems) : [];
    }
    if (!selectedReport) return [];
    return findMatchesForReport(selectedReport, publicItems, 2);
  }, [mode, nlQuery, selectedReport, publicItems]);

  const handleNaturalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (nlQuery.trim()) {
      setMode('query');
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white via-blue-50/40 to-indigo-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 p-6 sm:p-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>FoundIt Smart Matching Engine · Sample Mode Ready for Django API</span>
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Your Lost Item Might Be Waiting for You.
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Describe your lost belonging in plain language or select an existing lost report to
            inspect attribute-by-attribute match confidence.
          </p>
        </div>

        {/* Natural Language AI Search Bar */}
        <form onSubmit={handleNaturalSearch} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={nlQuery}
              onChange={(e) => {
                setNlQuery(e.target.value);
                if (e.target.value.trim()) setMode('query');
              }}
              aria-label="Natural language lost item search"
              placeholder='Try: "Silver Apple MacBook left in Engineering Hall yesterday"'
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-11 pr-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Find Matches
          </button>
        </form>

        {/* Quick Natural Language Examples */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Quick prompts:</span>
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                setNlQuery(prompt);
                setMode('query');
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Switcher & Report Picker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setMode('report')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'report'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Match by Lost Report ({relevantReports.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('query')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'query'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Natural Language Query
          </button>
        </div>

        {mode === 'report' && relevantReports.length > 0 && (
          <div className="flex items-center gap-2.5">
            <label
              htmlFor="match-report-select"
              className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap"
            >
              Active Report:
            </label>
            <SmoothSelect
              id="match-report-select"
              ariaLabel="Active Report"
              size="sm"
              value={selectedReport?.id || ''}
              onChange={setSelectedReportId}
              options={relevantReports.map((r) => ({
                value: r.id,
                label: `${r.id}: ${r.itemName} (${r.campusBlock})`,
              }))}
              className="min-w-[230px] font-semibold"
            />
          </div>
        )}
      </div>

      {/* Match Cards */}
      {matches.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={
            mode === 'query' && !nlQuery.trim()
              ? 'Enter a description to search'
              : 'No high-confidence matches found'
          }
          description={
            mode === 'query'
              ? 'Try including item category, colour, brand, or campus building—for example, "navy headphones central library".'
              : 'No available desk items currently match this report. You will be notified as soon as new items are logged.'
          }
          actionLabel="Explore All Found Items"
          onAction={() => {
            setNlQuery(SAMPLE_PROMPTS[0]);
            setMode('query');
          }}
        />
      ) : (
        <div className="space-y-5">
          {matches.map((match, idx) => {
            const barColor =
              match.score >= 5
                ? 'bg-emerald-600'
                : match.score === 4
                ? 'bg-blue-600'
                : 'bg-amber-500';
            const scoreTextColor =
              match.score >= 5
                ? 'text-emerald-700 dark:text-emerald-400'
                : match.score === 4
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-amber-700 dark:text-amber-400';

            return (
              <motion.article
                key={match.item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.05 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-4 overflow-hidden rounded-xl">
                    <ItemImage
                      src={match.item.imageUrl}
                      alt={match.item.name}
                      category={match.item.category}
                    />
                  </div>

                  <div className="md:col-span-8 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {match.item.category} · {match.item.foundDate} ·{' '}
                          <span className="font-mono">{match.item.id}</span>
                        </p>
                        <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                          {match.item.name}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {match.item.campusBlock} — {match.item.locationDetail}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className={`font-display text-sm font-bold ${scoreTextColor}`}>
                          {match.tierLabel}
                        </p>
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {match.percentage}% confidence
                        </p>
                      </div>
                    </div>

                    {/* Animated Confidence Meter */}
                    <div className="space-y-1.5">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${match.percentage}%` }}
                          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                          className={`h-full rounded-full ${barColor}`}
                        />
                      </div>
                    </div>

                    {/* Why this item matched */}
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        Why this item matched
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {match.reasons.map((reason) => (
                          <div
                            key={reason.attribute}
                            className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                              reason.matched
                                ? 'border-emerald-200/80 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 font-medium'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {reason.matched ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                            <span className="truncate">{reason.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {match.item.colour} · {match.item.brand}
                      </span>
                      <Link
                        to={`/items/${match.item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
                      >
                        View Details &amp; Claim
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
