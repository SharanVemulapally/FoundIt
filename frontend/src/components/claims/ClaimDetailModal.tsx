import React from 'react';
import { Calendar, MapPin, ShieldQuestion, UserCheck } from 'lucide-react';
import type { Claim } from '../../types';
import { ItemImage } from '../common/ItemImage';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';

interface ClaimDetailModalProps {
  claim: Claim | null;
  onClose: () => void;
}

export function ClaimDetailModal({ claim, onClose }: ClaimDetailModalProps) {
  if (!claim) return null;

  return (
    <Modal
      open={Boolean(claim)}
      onClose={onClose}
      title={`Claim ${claim.id}`}
      description={`Submitted on ${new Date(claim.submittedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })}`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <div className="w-full sm:w-36 shrink-0 rounded-xl overflow-hidden">
            <ItemImage
              src={claim.itemImage}
              alt={claim.itemName}
              category={claim.itemCategory}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {claim.itemId}
              </span>
              <StatusBadge status={claim.status} />
            </div>
            <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-white">
              {claim.itemName}
            </h3>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {claim.campusBlock}
              </span>
              <span className="inline-flex items-center gap-1">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {claim.studentName} (@{claim.studentUsername})
              </span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {claim.submittedAt.slice(0, 10)}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <ShieldQuestion className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Verification Question
            </p>
            <p className="mt-1 text-sm text-slate-900 dark:text-white">
              {claim.verificationQuestion}
            </p>
          </div>
          <div className="border-t border-slate-200/80 dark:border-slate-700/80 pt-3">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Submitted Answer
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
              {claim.submittedAnswer}
            </p>
          </div>
          {claim.decisionNote && (
            <div className="border-t border-slate-200/80 dark:border-slate-700/80 pt-3">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Desk Decision Note
              </p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                {claim.decisionNote}
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
