import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Lock, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import type { Claim, ClaimStatus } from '../types';
import { evaluateVerificationAnswer } from '../utils/verification';
import { ItemImage } from '../components/common/ItemImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { Modal } from '../components/common/Modal';
import { ClaimDetailModal } from '../components/claims/ClaimDetailModal';
import { EmptyState } from '../components/common/EmptyState';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/common/MotionPrimitives';

export function AdminClaims() {
  const { adminItems, claims, reviewClaim } = useAppData();
  const { addToast } = useToast();

  const [statusFilter, setStatusFilter] = useState<ClaimStatus | 'All'>('All');
  const [detailClaim, setDetailClaim] = useState<Claim | null>(null);
  const [actionModal, setActionModal] = useState<{
    claim: Claim;
    decision: 'Approved' | 'Rejected';
  } | null>(null);
  const [decisionNote, setDecisionNote] = useState('');

  const filteredClaims = useMemo(
    () =>
      statusFilter === 'All' ? claims : claims.filter((c) => c.status === statusFilter),
    [claims, statusFilter]
  );

  const openDecision = (claim: Claim, decision: 'Approved' | 'Rejected') => {
    setActionModal({ claim, decision });
    setDecisionNote(
      decision === 'Approved'
        ? `Ownership verified. Bring your Student ID to ${claim.campusBlock} Desk to collect your item.`
        : 'Submitted verification answer does not match our recorded desk inspection.'
    );
  };

  const confirmDecision = () => {
    if (!actionModal) return;
    reviewClaim(actionModal.claim.id, actionModal.decision, decisionNote);
    addToast({
      type: actionModal.decision === 'Approved' ? 'success' : 'info',
      title: `Claim ${actionModal.claim.id} ${actionModal.decision.toLowerCase()}`,
      description: `${actionModal.claim.studentName} has been notified automatically.`,
    });
    setActionModal(null);
    setDecisionNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Admin Claim Review
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Compare student verification answers against private desk keys before approving item
            handovers.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5">
        {(['All', 'Submitted', 'Approved', 'Rejected', 'Withdrawn'] as const).map((st) => {
          const count =
            st === 'All' ? claims.length : claims.filter((c) => c.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`relative rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {statusFilter === st && (
                <motion.span
                  layoutId="admin-claims-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">
                {st} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Claims Review List */}
      {filteredClaims.length === 0 ? (
        <EmptyState
          title="No claims in this status"
          description="Switch filter tabs to inspect other claim submissions."
          actionLabel="Show All Claims"
          onAction={() => setStatusFilter('All')}
        />
      ) : (
        <div className="space-y-4">
          {filteredClaims.map((claim, idx) => {
            const matchedItem = adminItems.find((i) => i.id === claim.itemId);
            const verificationResult = evaluateVerificationAnswer(
              claim.submittedAnswer,
              matchedItem?.secretAnswer
            );
            const isMatch = verificationResult === 'matches';

            return (
              <motion.article
                key={claim.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: Math.min(idx * 0.045, 0.22), ease: EASE_OUT_EXPO }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-col lg:flex-row gap-5 justify-between">
                  <div className="flex flex-col sm:flex-row gap-4 min-w-0">
                    <div className="w-full sm:w-36 shrink-0 overflow-hidden rounded-xl">
                      <ItemImage
                        src={claim.itemImage}
                        alt={claim.itemName}
                        category={claim.itemCategory}
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                          {claim.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{claim.campusBlock}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {claim.submittedAt.slice(0, 10)}
                        </span>
                      </div>
                      <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {claim.itemName}
                      </h2>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        Claimant:{' '}
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {claim.studentName}
                        </strong>{' '}
                        <span className="text-slate-500">(@{claim.studentUsername})</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap lg:flex-col items-start lg:items-end justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        status={isMatch ? 'Matches' : 'Does Not Match'}
                        size="md"
                      />
                      <StatusBadge status={claim.status} size="md" />
                    </div>
                  </div>
                </div>

                {/* Comparison Grid (Admin sees secret answer securely) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 text-xs">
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
                      Student&apos;s Submitted Answer
                    </p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                      {claim.submittedAnswer}
                    </p>
                  </div>
                  <div>
                    <p className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Desk Secret Answer (Admin Only)
                    </p>
                    <p className="mt-1 font-mono font-semibold text-slate-900 dark:text-white">
                      {matchedItem?.secretAnswer || 'Not set'}
                    </p>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {claim.decisionNote && (
                      <span>
                        <strong className="text-slate-700 dark:text-slate-300">Note:</strong>{' '}
                        {claim.decisionNote}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDetailClaim(claim)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </button>

                    {claim.status === 'Submitted' && (
                      <>
                        <button
                          type="button"
                          onClick={() => openDecision(claim, 'Rejected')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/40 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 transition-colors"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject Claim
                        </button>
                        <button
                          type="button"
                          onClick={() => openDecision(claim, 'Approved')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve Claim
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Confirm Approve / Reject Modal */}
      <Modal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={
          actionModal?.decision === 'Approved'
            ? `Approve Claim ${actionModal.claim.id}?`
            : `Reject Claim ${actionModal?.claim.id}?`
        }
        description={
          actionModal?.decision === 'Approved'
            ? 'Approving marks the item as returned and sends pickup instructions to the student.'
            : 'Rejecting releases the item back to available desk inventory and notifies the student.'
        }
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="admin-decision-note"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Decision Note for Student
            </label>
            <textarea
              id="admin-decision-note"
              rows={3}
              value={decisionNote}
              onChange={(e) => setDecisionNote(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setActionModal(null)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDecision}
              className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors ${
                actionModal?.decision === 'Approved'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              Confirm {actionModal?.decision === 'Approved' ? 'Approval' : 'Rejection'}
            </button>
          </div>
        </div>
      </Modal>

      <ClaimDetailModal claim={detailClaim} onClose={() => setDetailClaim(null)} />
    </div>
  );
}
