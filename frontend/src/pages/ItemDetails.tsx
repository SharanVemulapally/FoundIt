import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Palette,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ItemImage } from '../components/common/ItemImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { ClaimModal } from '../components/claims/ClaimModal';
import { ItemCard } from '../components/items/ItemCard';

export function ItemDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { publicItems, campusBlocks, submitClaim } = useAppData();
  const { user, loginAsDemo } = useAuth();
  const { addToast } = useToast();
  const [claimOpen, setClaimOpen] = useState(false);

  // Strictly uses publicItems which strip secretAnswer
  const item = publicItems.find((i) => i.id === id);

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Item Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          This listing may have been removed or the reference ID is invalid.
        </p>
        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Found Items
        </Link>
      </div>
    );
  }

  const blockInfo = campusBlocks.find((b) => b.name === item.campusBlock);
  const relatedItems = publicItems
    .filter((i) => i.id !== item.id && i.category === item.category)
    .slice(0, 3);

  const canClaim = item.status === 'Available' || item.status === 'Pending Claim';

  const handleClaimClick = async () => {
    if (!user) {
      await loginAsDemo('student');
      addToast({
        type: 'info',
        title: 'Signed into Demo Student Session',
        description: 'You can now submit your ownership claim directly.',
      });
    }
    setClaimOpen(true);
  };

  const handleConfirmClaim = (submittedAnswer: string) => {
    const activeUser = user || {
      id: 'usr-stu-01',
      fullName: 'Maya Lin',
      username: 'maya.lin',
    };

    const created = submitClaim({
      itemId: item.id,
      studentId: activeUser.id,
      studentName: activeUser.fullName,
      studentUsername: activeUser.username,
      submittedAnswer,
    });

    if (created) {
      addToast({
        type: 'success',
        title: `Claim ${created.id} submitted`,
        description: `${item.campusBlock} Desk will review your verification answer shortly.`,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to listings
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Large Item Image */}
        <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <ItemImage
            src={item.imageUrl}
            alt={item.name}
            category={item.category}
            aspectClass="aspect-[4/3]"
          />
        </div>

        {/* Details & Verification */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {item.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{item.id}</span>
              </div>
              <StatusBadge status={item.status} size="md" />
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {item.name}
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {item.description}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-5 text-sm">
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Campus Block
              </dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-white">
                {item.campusBlock}
              </dd>
              <dd className="text-xs text-slate-500 dark:text-slate-400">{item.locationDetail}</dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Found Date
              </dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                {item.foundDate}
              </dd>
              {blockInfo && (
                <dd className="text-xs text-slate-500 dark:text-slate-400">
                  Held at {blockInfo.deskLocation}
                </dd>
              )}
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                Colour
              </dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{item.colour}</dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                Brand
              </dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{item.brand}</dd>
            </div>
          </dl>

          {/* Public Verification Question (Never exposes secret answer) */}
          <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/70 bg-blue-50/50 dark:bg-blue-950/30 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Ownership Verification Question</span>
            </div>
            <p className="mt-2 text-sm font-medium text-slate-900 dark:text-white">
              {item.verificationQuestion}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              To protect rightful owners, the verified reference answer is encrypted and visible
              only to Campus Desk Administrators.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {canClaim ? (
              <button
                type="button"
                onClick={handleClaimClick}
                className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Claim This Item
              </button>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/70 px-5 py-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                This item is marked as {item.status} and is no longer open for claims.
              </div>
            )}

            <Link
              to="/map"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Locate Desk on Map
            </Link>
          </div>
        </div>
      </div>

      {/* Related Items */}
      {relatedItems.length > 0 && (
        <section className="border-t border-slate-200 dark:border-slate-800 pt-10">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            More in {item.category}
          </h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedItems.map((rel) => (
              <ItemCard key={rel.id} item={rel} />
            ))}
          </div>
        </section>
      )}

      <ClaimModal
        open={claimOpen}
        onClose={() => setClaimOpen(false)}
        item={item}
        onSubmitClaim={handleConfirmClaim}
      />
    </div>
  );
}
