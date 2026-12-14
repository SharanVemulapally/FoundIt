import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { PublicFoundItem } from '../../types';
import { Modal } from '../common/Modal';

interface ClaimModalProps {
  open: boolean;
  onClose: () => void;
  item: PublicFoundItem;
  onSubmitClaim: (answer: string) => void;
}

export function ClaimModal({ open, onClose, item, onSubmitClaim }: ClaimModalProps) {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim().length < 2) {
      setError('Please enter a specific verification detail to prove ownership.');
      return;
    }
    setError('');
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 320));
    onSubmitClaim(answer.trim());
    setSubmitting(false);
    setAnswer('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Verify Ownership & Submit Claim"
      description={`Answer the verification prompt logged by ${item.campusBlock} Desk.`}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Item being claimed
          </p>
          <p className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-white">
            {item.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {item.campusBlock} · Found {item.foundDate} · {item.id}
          </p>
        </div>

        <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/70 bg-blue-50/60 dark:bg-blue-950/40 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Verification Question</span>
          </div>
          <p className="mt-1.5 text-sm font-medium text-slate-900 dark:text-white">
            {item.verificationQuestion}
          </p>
        </div>

        <div>
          <label
            htmlFor="claim-verification-answer"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Your Verification Answer
          </label>
          <textarea
            id="claim-verification-answer"
            rows={3}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (error) setError('');
            }}
            placeholder="Describe the identifying mark, contents, or detail known only to the owner..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {error && (
            <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Submitting Claim...' : 'Confirm & Submit Claim'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
