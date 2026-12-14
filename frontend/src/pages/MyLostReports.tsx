import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, ClipboardList, FilePlus2, MapPin, Sparkles, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { findMatchesForReport } from '../utils/matchingEngine';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { EASE_OUT_EXPO } from '../components/common/MotionPrimitives';

export function MyLostReports() {
  const { user } = useAuth();
  const { lostReports, publicItems, deleteLostReport } = useAppData();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const myReports = lostReports.filter((r) => !user || r.userId === user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            My Lost Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Active lost reports are continuously compared against newly logged campus desk items.
          </p>
        </div>
        <Link
          to="/student/report-lost"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          New Lost Report
        </Link>
      </div>

      {myReports.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No lost reports submitted"
          description="File a lost report with location and colour details to enable automatic match alerts."
          actionLabel="Report Lost Item"
          onAction={() => navigate('/student/report-lost')}
        />
      ) : (
        <div className="space-y-4">
          {myReports.map((report, idx) => {
            const matchCount = findMatchesForReport(report, publicItems, 3).length;
            return (
              <motion.article
                key={report.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: Math.min(idx * 0.045, 0.22), ease: EASE_OUT_EXPO }}
                whileHover={{ y: -2 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-shadow"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {report.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{report.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {report.colour} {report.brand}
                    </span>
                    <StatusBadge status={matchCount > 0 ? 'Matched' : report.status} />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {report.itemName}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {report.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {report.campusBlock} — {report.lostLocation}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {report.lostDateStart} to {report.lostDateEnd}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    to={`/student/matches?reportId=${report.id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 px-4 py-2.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950 transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {matchCount} Potential {matchCount === 1 ? 'Match' : 'Matches'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(report.id)}
                    aria-label={`Delete report ${report.itemName}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        title="Remove Lost Report?"
        description="This stops automatic smart-matching notifications for this lost report."
      >
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setConfirmDeleteId(null)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirmDeleteId) {
                deleteLostReport(confirmDeleteId);
                addToast({ type: 'info', title: 'Lost report removed' });
              }
              setConfirmDeleteId(null);
            }}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Remove Report
          </button>
        </div>
      </Modal>
    </div>
  );
}
