import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePlus2,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { SEVEN_DAY_ACTIVITY } from '../services/mockData';
import { findMatchesForReport } from '../utils/matchingEngine';
import { StatCard } from '../components/dashboard/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { ItemCard } from '../components/items/ItemCard';
import { ItemImage } from '../components/common/ItemImage';

export function StudentDashboard() {
  const { user } = useAuth();
  const { publicItems, lostReports, claims } = useAppData();

  const myReports = useMemo(
    () => lostReports.filter((r) => !user || r.userId === user.id),
    [lostReports, user]
  );

  const myClaims = useMemo(
    () => claims.filter((c) => !user || c.studentId === user.id),
    [claims, user]
  );

  const potentialMatches = useMemo(() => {
    const seen = new Set<string>();
    const results = [];
    for (const report of myReports) {
      for (const m of findMatchesForReport(report, publicItems, 3)) {
        if (!seen.has(m.item.id)) {
          seen.add(m.item.id);
          results.push(m);
        }
      }
    }
    return results.sort((a, b) => b.score - a.score);
  }, [myReports, publicItems]);

  const activeClaimsCount = myClaims.filter((c) => c.status === 'Submitted').length;
  const returnedCount = myClaims.filter((c) => c.status === 'Approved').length;

  const recentFound = publicItems
    .filter((i) => i.status === 'Available' || i.status === 'Pending Claim')
    .slice(0, 3);

  const timelineEvents = useMemo(() => {
    const events = [
      ...myClaims.slice(0, 3).map((c) => ({
        id: c.id,
        title: `Claim ${c.status}: ${c.itemName}`,
        meta: `${c.campusBlock} · ${c.updatedAt.slice(0, 10)}`,
        status: c.status,
      })),
      ...myReports.slice(0, 2).map((r) => ({
        id: r.id,
        title: `Lost Report Filed: ${r.itemName}`,
        meta: `${r.campusBlock} · ${r.createdAt.slice(0, 10)}`,
        status: r.status,
      })),
    ];
    return events.slice(0, 5);
  }, [myClaims, myReports]);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div>
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Student Workspace · {user?.department || 'Campus Member'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.fullName.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            You have{' '}
            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
              {potentialMatches.length} potential matches
            </span>{' '}
            and{' '}
            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
              {activeClaimsCount} active {activeClaimsCount === 1 ? 'claim' : 'claims'}
            </span>{' '}
            under desk review.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/student/matches"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            AI Smart Matches
          </Link>
          <Link
            to="/student/report-lost"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            Report Lost Item
          </Link>
        </div>
      </div>

      {/* 4 KPI Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          index={0}
          label="Total Lost Reports"
          value={myReports.length}
          sublabel="Active & matched reports"
          icon={ClipboardList}
        />
        <StatCard
          index={1}
          label="Potential Matches"
          value={potentialMatches.length}
          sublabel="High-confidence desk items"
          icon={Sparkles}
          accentClass="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60"
        />
        <StatCard
          index={2}
          label="Active Claims"
          value={activeClaimsCount}
          sublabel="Awaiting verification check"
          icon={ShieldCheck}
          accentClass="text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60"
        />
        <StatCard
          index={3}
          label="Successfully Returned"
          value={returnedCount}
          sublabel="Verified campus handovers"
          icon={PackageCheck}
          accentClass="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60"
        />
      </div>

      {/* Main Analytics + Potential Matches Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Campus Recovery Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Campus Recovery Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Items logged vs. successfully returned across the last 7 days
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" aria-hidden="true" />
                Logged
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500" aria-hidden="true" />
                Returned
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SEVEN_DAY_ACTIVITY} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="studentLoggedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="studentReturnedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="logged"
                  name="Items Logged"
                  stroke="#2563EB"
                  strokeWidth={2}
                  animationDuration={260}
                  fill="url(#studentLoggedGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="returned"
                  name="Items Returned"
                  stroke="#6366F1"
                  strokeWidth={2}
                  animationDuration={260}
                  fill="url(#studentReturnedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Potential Matches Preview */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Suggested Matches
            </h2>
            <Link
              to="/student/matches"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {potentialMatches.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No suggested matches yet. Submit a lost report or run AI Smart Search.
              </p>
            ) : (
              potentialMatches.slice(0, 3).map((match) => (
                <Link
                  key={match.item.id}
                  to={`/items/${match.item.id}`}
                  className="flex items-center gap-3.5 rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-400 dark:hover:border-blue-600 transition-colors"
                >
                  <div className="h-14 w-16 shrink-0 rounded-lg overflow-hidden">
                    <ItemImage
                      src={match.item.imageUrl}
                      alt={match.item.name}
                      category={match.item.category}
                      aspectClass="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {match.item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {match.item.campusBlock} · {match.item.foundDate}
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                      {match.tierLabel} ({match.percentage}%)
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Claim Status Overview + Recent Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Claim Status Overview
            </h2>
            <Link
              to="/student/claims"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Manage claims
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {myClaims.slice(0, 4).map((claim) => (
              <div key={claim.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {claim.itemName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {claim.id} · {claim.campusBlock}
                  </p>
                </div>
                <StatusBadge status={claim.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
            Recent Activity Timeline
          </h2>
          <ol className="space-y-4">
            {timelineEvents.map((ev) => (
              <li key={ev.id} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400">
                  {ev.status === 'Approved' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {ev.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {ev.meta}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Recently Found Items */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Recently Found on Campus
          </h2>
          <Link
            to="/student/explore"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Explore all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentFound.map((item, idx) => (
            <ItemCard key={item.id} item={item} index={idx} />
          ))}
        </div>
      </section>
    </div>
  );
}
