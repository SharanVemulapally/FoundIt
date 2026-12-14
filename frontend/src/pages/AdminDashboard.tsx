import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  Clock,
  ClipboardCheck,
  Package,
  PackageCheck,
  PlusCircle,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppData } from '../context/AppDataContext';
import { ITEM_CATEGORIES, SEVEN_DAY_ACTIVITY } from '../services/mockData';
import { computeAdminMetrics, evaluateVerificationAnswer } from '../utils/verification';
import { StatCard } from '../components/dashboard/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';

const CATEGORY_COLORS = ['#2563EB', '#6366F1', '#0EA5E9', '#10B981', '#F59E0B'];

export function AdminDashboard() {
  const { adminItems, claims, campusBlocks } = useAppData();

  const metrics = useMemo(() => computeAdminMetrics(adminItems, claims), [adminItems, claims]);

  const categoryData = useMemo(
    () =>
      ITEM_CATEGORIES.map((cat) => ({
        name: cat,
        value: adminItems.filter((i) => i.category === cat).length,
      })).filter((d) => d.value > 0),
    [adminItems]
  );

  const blockStats = useMemo(
    () =>
      campusBlocks.map((b) => ({
        block: b.code,
        fullName: b.name,
        items: adminItems.filter((i) => i.campusBlock === b.name).length,
        returned: adminItems.filter(
          (i) => i.campusBlock === b.name && i.status === 'Returned'
        ).length,
      })),
    [campusBlocks, adminItems]
  );

  const claimBreakdown = useMemo(
    () => [
      { status: 'Submitted' as const, count: claims.filter((c) => c.status === 'Submitted').length },
      { status: 'Approved' as const, count: claims.filter((c) => c.status === 'Approved').length },
      { status: 'Rejected' as const, count: claims.filter((c) => c.status === 'Rejected').length },
      { status: 'Withdrawn' as const, count: claims.filter((c) => c.status === 'Withdrawn').length },
    ],
    [claims]
  );

  const pendingClaims = useMemo(
    () => claims.filter((c) => c.status === 'Submitted'),
    [claims]
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Desk Administrator Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real-time inventory telemetry, pending verification claims, and campus block recovery
            metrics.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/admin/claims"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <ClipboardCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Review Claims ({pendingClaims.length})
          </Link>
          <Link
            to="/admin/add-item"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
          >
            <PlusCircle className="h-4 w-4" />
            Add Found Item
          </Link>
        </div>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          index={0}
          label="Total Items Logged"
          value={metrics.totalItemsLogged}
          sublabel="Across 6 campus desks"
          icon={Package}
        />
        <StatCard
          index={1}
          label="Pending Claims"
          value={metrics.pendingClaims}
          sublabel="Awaiting verification review"
          icon={ClipboardCheck}
          accentClass="text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60"
        />
        <StatCard
          index={2}
          label="Items Returned"
          value={metrics.itemsReturned}
          sublabel="Completed student handovers"
          icon={PackageCheck}
          accentClass="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60"
        />
        <StatCard
          index={3}
          label="Items Disposed"
          value={metrics.itemsDisposed}
          sublabel="Past holding policy window"
          icon={Archive}
          accentClass="text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800"
        />
        <StatCard
          index={4}
          label="Return Rate"
          value={metrics.returnRate}
          suffix="%"
          sublabel="Share of logged items returned"
          icon={TrendingUp}
          accentClass="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60"
        />
        <StatCard
          index={5}
          label="Avg. Days to Return"
          value={metrics.avgDaysToReturn}
          decimals={1}
          suffix=" d"
          sublabel="Logged to verified pickup"
          icon={Clock}
          accentClass="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60"
        />
      </div>

      {/* Charts Row 1: 7-Day Activity + Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Seven-Day Desk Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Found items logged, claims filed, and successful handovers
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SEVEN_DAY_ACTIVITY} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="admLogged" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="admReturned" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Area type="monotone" dataKey="logged" name="Logged" stroke="#2563EB" strokeWidth={2} animationDuration={260} fill="url(#admLogged)" />
                <Area type="monotone" dataKey="returned" name="Returned" stroke="#10B981" strokeWidth={2} animationDuration={260} fill="url(#admReturned)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Category Distribution
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Share of currently cataloged belongings
          </p>
          <div className="h-52 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  animationDuration={260}
                >
                  {categoryData.map((entry, idx) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-auto space-y-1.5 pt-2">
            {categoryData.map((entry, idx) => (
              <div key={entry.name} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                  />
                  {entry.name}
                </span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                  {entry.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Campus Block Statistics + Claim Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Campus Block Statistics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
            Items logged per campus building desk
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={blockStats} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="block" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="items" name="Logged Items" fill="#2563EB" radius={[6, 6, 0, 0]} animationDuration={260} />
                <Bar dataKey="returned" name="Returned" fill="#10B981" radius={[6, 6, 0, 0]} animationDuration={260} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Claim Status Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Distribution across all verification outcomes
            </p>
            <div className="mt-5 space-y-4">
              {claimBreakdown.map((row) => {
                const pct = claims.length > 0 ? Math.round((row.count / claims.length) * 100) : 0;
                return (
                  <div key={row.status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <StatusBadge status={row.status} />
                      <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Total claims recorded</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
              {claims.length}
            </span>
          </div>
        </div>
      </div>

      {/* Pending Claim Queue Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Pending Claim Queue
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Immediate verification comparisons against hidden desk answers
            </p>
          </div>
          <Link
            to="/admin/claims"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
          >
            Open Claim Review
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3">Claim</th>
                <th className="px-6 py-3">Student</th>
                <th className="px-6 py-3">Item</th>
                <th className="px-6 py-3">Verification Check</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pendingClaims.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                    All pending claims have been reviewed.
                  </td>
                </tr>
              ) : (
                pendingClaims.map((claim) => {
                  const foundItem = adminItems.find((i) => i.id === claim.itemId);
                  const check = evaluateVerificationAnswer(
                    claim.submittedAnswer,
                    foundItem?.secretAnswer
                  );
                  return (
                    <tr
                      key={claim.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {claim.id}
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {claim.studentName}
                        </p>
                        <p className="text-xs text-slate-500">@{claim.studentUsername}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-slate-900 dark:text-white line-clamp-1">
                          {claim.itemName}
                        </p>
                        <p className="text-xs text-slate-500">{claim.campusBlock}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge
                          status={check === 'matches' ? 'Matches' : 'Does Not Match'}
                        />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          to="/admin/claims"
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors whitespace-nowrap"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
