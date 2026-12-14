import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import { ITEM_CATEGORIES, SEVEN_DAY_ACTIVITY } from '../services/mockData';
import { computeAdminMetrics } from '../utils/verification';

export function AdminAnalytics() {
  const { adminItems, claims, campusBlocks } = useAppData();
  const { addToast } = useToast();

  const metrics = useMemo(() => computeAdminMetrics(adminItems, claims), [adminItems, claims]);

  const categoryBreakdown = useMemo(
    () =>
      ITEM_CATEGORIES.map((category) => {
        const total = adminItems.filter((i) => i.category === category).length;
        const returned = adminItems.filter(
          (i) => i.category === category && i.status === 'Returned'
        ).length;
        return { category, total, returned };
      }),
    [adminItems]
  );

  const exportCsv = () => {
    const header = 'ID,Name,Category,CampusBlock,FoundDate,Status';
    const rows = adminItems.map(
      (i) =>
        `"${i.id}","${i.name.replace(/"/g, '""')}","${i.category}","${i.campusBlock}","${i.foundDate}","${i.status}"`
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foundit-campus-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Campus inventory CSV exported' });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Campus Operations Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track turnaround times, high-volume campus blocks, and recovery performance.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV Report
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Return Rate', value: `${metrics.returnRate}%` },
          { label: 'Avg. Days to Return', value: `${metrics.avgDaysToReturn} days` },
          { label: 'Active Campus Desks', value: `${campusBlocks.length}` },
          { label: 'Claims Processed', value: `${claims.filter((c) => c.status !== 'Submitted').length}` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Claims vs. Returns Trend (7 Days)
          </h2>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={SEVEN_DAY_ACTIVITY} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Line type="monotone" dataKey="claims" name="Claims Filed" stroke="#6366F1" strokeWidth={2.5} dot={{ r: 3 }} animationDuration={260} />
                <Line type="monotone" dataKey="returned" name="Returned" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} animationDuration={260} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Recovery by Category
          </h2>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="total" name="Total Logged" fill="#2563EB" radius={[6, 6, 0, 0]} animationDuration={260} />
                <Bar dataKey="returned" name="Returned" fill="#10B981" radius={[6, 6, 0, 0]} animationDuration={260} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
