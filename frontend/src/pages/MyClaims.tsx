import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, ShieldCheck, Undo2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Claim, ClaimStatus } from '../types';
import { ItemImage } from '../components/common/ItemImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { ClaimDetailModal } from '../components/claims/ClaimDetailModal';
import { Modal } from '../components/common/Modal';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/common/MotionPrimitives';

const CLAIM_TABS: Array<ClaimStatus | 'All'> = [
  'All',
  'Submitted',
  'Approved',
  'Rejected',
  'Withdrawn',
];

export function MyClaims() {
  const { user } = useAuth();
  const { claims, withdrawClaim } = useAppData();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<ClaimStatus | 'All'>('All');
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<Claim | null>(null);

  const myClaims = useMemo(
    () => claims.filter((c) => !user || c.studentId === user.id),
    [claims, user]
  );

  const filtered = useMemo(
    () => (activeTab === 'All' ? myClaims : myClaims.filter((c) => c.status === activeTab)),
    [myClaims, activeTab]
  );

  const countByStatus = (status: ClaimStatus | 'All') =>
    status === 'All' ? myClaims.length : myClaims.filter((c) => c.status === status).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            My Claims
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track submitted ownership verifications, desk decisions, and pickup instructions.
          </p>
        </div>
        <Link
          to="/student/explore"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          Explore Found Items
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5">
        {CLAIM_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`relative rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === tab
                ? 'text-slate-900 dark:text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {activeTab === tab && (
              <motion.span
                layoutId="claims-status-pill"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">
              {tab} ({countByStatus(tab)})
            </span>
          </button>
        ))}
      </div>

      {/* Claim Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={`No ${activeTab === 'All' ? '' : activeTab.toLowerCase()} claims`}
          description="When you verify ownership of a found campus item, your claim status and desk notes will appear here."
          actionLabel={activeTab !== 'All' ? 'Show All Claims' : undefined}
          onAction={activeTab !== 'All' ? () => setActiveTab('All') : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filtered.map((claim, idx) => (
            <motion.article
              key={claim.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, delay: Math.min(idx * 0.045, 0.22), ease: EASE_OUT_EXPO }}
              whileHover={{ y: -2 }}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col md:flex-row gap-5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-shadow"
            >
              <div className="w-full md:w-44 shrink-0 overflow-hidden rounded-xl">
                <ItemImage
                  src={claim.itemImage}
                  alt={claim.itemName}
                  category={claim.itemCategory}
                />
              </div>

              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>{claim.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {claim.submittedAt.slice(0, 10)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{claim.campusBlock}</span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {claim.itemName}
                    </h2>
                  </div>
                  <StatusBadge status={claim.status} size="md" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-3.5 text-xs">
                  <div>
                    <p className="font-semibold text-slate-500 dark:text-slate-400">
                      Verification Question
                    </p>
                    <p className="mt-1 text-slate-800 dark:text-slate-200">
                      {claim.verificationQuestion}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-500 dark:text-slate-400">
                      Your Submitted Answer
                    </p>
                    <p className="mt-1 font-medium text-slate-900 dark:text-white">
                      {claim.submittedAnswer}
                    </p>
                  </div>
                </div>

                {claim.decisionNote && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      Decision Note:
                    </strong>{' '}
                    {claim.decisionNote}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedClaim(claim)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Details
                  </button>
                  {claim.status === 'Submitted' && (
                    <button
                      type="button"
                      onClick={() => setWithdrawTarget(claim)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 dark:border-rose-900/70 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      Withdraw Claim
                    </button>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <ClaimDetailModal claim={selectedClaim} onClose={() => setSelectedClaim(null)} />

      <Modal
        open={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        title="Withdraw Claim?"
        description="Withdrawing releases the item back to available desk inventory."
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to withdraw claim{' '}
          <strong className="font-mono text-slate-900 dark:text-white">
            {withdrawTarget?.id}
          </strong>{' '}
          for <strong className="text-slate-900 dark:text-white">{withdrawTarget?.itemName}</strong>?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setWithdrawTarget(null)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Keep Claim
          </button>
          <button
            type="button"
            onClick={() => {
              if (withdrawTarget) {
                withdrawClaim(withdrawTarget.id);
                addToast({
                  type: 'info',
                  title: `Claim ${withdrawTarget.id} withdrawn`,
                });
              }
              setWithdrawTarget(null);
            }}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Confirm Withdraw
          </button>
        </div>
      </Modal>
    </div>
  );
}
