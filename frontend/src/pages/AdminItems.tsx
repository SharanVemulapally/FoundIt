import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ITEM_CATEGORIES, ITEM_COLOURS } from '../services/mockData';
import type { FoundItem, FoundItemStatus, ItemCategory } from '../types';
import { ItemImage } from '../components/common/ItemImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { SmoothSelect } from '../components/common/SmoothSelect';
import { SmoothDatePicker } from '../components/common/SmoothDatePicker';
import { getLocalTodayIso } from '../utils/verification';

interface AdminItemsProps {
  defaultOpenAdd?: boolean;
  filterReturnedOnly?: boolean;
}

const STATUS_OPTIONS: FoundItemStatus[] = [
  'Available',
  'Pending Claim',
  'Returned',
  'Disposed',
];

export function AdminItems({
  defaultOpenAdd = false,
  filterReturnedOnly = false,
}: AdminItemsProps) {
  const {
    adminItems,
    campusBlocks,
    addFoundItem,
    updateFoundItem,
    updateItemStatus,
    deleteFoundItem,
  } = useAppData();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FoundItemStatus | 'All'>(
    filterReturnedOnly ? 'Returned' : 'All'
  );
  const [modalOpen, setModalOpen] = useState(defaultOpenAdd);
  const [editingItem, setEditingItem] = useState<FoundItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FoundItem | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  const [colour, setColour] = useState('Silver');
  const [brand, setBrand] = useState('');
  const todayIso = getLocalTodayIso();
  const [campusBlock, setCampusBlock] = useState(campusBlocks[0]?.name || 'Engineering Hall');
  const [locationDetail, setLocationDetail] = useState('');
  const [foundDate, setFoundDate] = useState(() => getLocalTodayIso());
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<FoundItemStatus>('Available');
  const [verificationQuestion, setVerificationQuestion] = useState('');
  const [secretAnswer, setSecretAnswer] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [formError, setFormError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (defaultOpenAdd) {
      resetForm();
      setModalOpen(true);
    }
  }, [defaultOpenAdd]);

  useEffect(() => {
    setStatusFilter(filterReturnedOnly ? 'Returned' : 'All');
  }, [filterReturnedOnly]);

  const resetForm = () => {
    setEditingItem(null);
    setName('');
    setCategory('Electronics');
    setColour('Silver');
    setBrand('');
    setCampusBlock(campusBlocks[0]?.name || 'Engineering Hall');
    setLocationDetail('');
    setFoundDate(getLocalTodayIso());
    setDescription('');
    setStatus('Available');
    setVerificationQuestion('');
    setSecretAnswer('');
    setShowSecret(false);
    setImageUrl('');
    setFormError('');
  };

  const openEdit = (item: FoundItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setColour(item.colour);
    setBrand(item.brand);
    setCampusBlock(item.campusBlock);
    setLocationDetail(item.locationDetail);
    setFoundDate(item.foundDate);
    setDescription(item.description);
    setStatus(item.status);
    setVerificationQuestion(item.verificationQuestion);
    setSecretAnswer(item.secretAnswer || '');
    setShowSecret(false);
    setImageUrl(item.imageUrl || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleImageUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const currentToday = getLocalTodayIso();
    if (
      name.trim().length < 3 ||
      !locationDetail.trim() ||
      !verificationQuestion.trim() ||
      !secretAnswer.trim()
    ) {
      setFormError(
        'Item name, location detail, verification question, and secret verification answer are required.'
      );
      return;
    }
    if (!foundDate || foundDate > currentToday) {
      setFormError('Found date cannot exceed the current date.');
      return;
    }

    const blockObj = campusBlocks.find((b) => b.name === campusBlock) || campusBlocks[0];

    if (editingItem) {
      updateFoundItem(editingItem.id, {
        name: name.trim(),
        category,
        colour,
        brand: brand.trim() || 'Unbranded',
        campusBlock,
        locationDetail: locationDetail.trim(),
        foundDate,
        description: description.trim(),
        status,
        verificationQuestion: verificationQuestion.trim(),
        secretAnswer: secretAnswer.trim(),
        imageUrl: imageUrl || undefined,
      });
      addToast({ type: 'success', title: `Updated ${editingItem.id}` });
    } else {
      const created = addFoundItem({
        name: name.trim(),
        category,
        colour,
        brand: brand.trim() || 'Unbranded',
        campusBlock,
        locationDetail: locationDetail.trim(),
        foundDate,
        description: description.trim() || 'Logged intact at campus operations desk.',
        status,
        verificationQuestion: verificationQuestion.trim(),
        secretAnswer: secretAnswer.trim(),
        imageUrl: imageUrl || undefined,
        loggedBy: user?.fullName || 'Desk Administrator',
        coordinates: [
          blockObj.coordinates[0] + (Math.random() - 0.5) * 0.0006,
          blockObj.coordinates[1] + (Math.random() - 0.5) * 0.0006,
        ],
      });
      addToast({
        type: 'success',
        title: `Logged new found item ${created.id}`,
        description: 'Visible in Explore Items with secret verification answer securely hidden.',
      });
    }

    setModalOpen(false);
    resetForm();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminItems.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return `${item.id} ${item.name} ${item.brand} ${item.campusBlock} ${item.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [adminItems, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {filterReturnedOnly ? 'Returned Items Archive' : 'Manage Found Items'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {filterReturnedOnly
              ? 'Verified campus belongings handed back to rightful student owners.'
              : 'Log found belongings, update holding status, and secure private verification keys.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Add New Found Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search inventory items"
            placeholder="Search by ID, item name, brand, or block..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-600 focus:outline-none"
          />
        </div>

        {!filterReturnedOnly && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...STATUS_OPTIONS] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Inventory Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No inventory items match your filter"
          description="Try clearing the search query or log a newly turned-in campus item."
          actionLabel="Add New Found Item"
          onAction={() => {
            resetForm();
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Item</th>
                  <th className="px-5 py-3.5">Campus Block</th>
                  <th className="px-5 py-3.5">Found Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Secret Key</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg">
                          <ItemImage
                            src={item.imageUrl}
                            alt={item.name}
                            category={item.category}
                            aspectClass="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate max-w-[230px]">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono">{item.id}</span> · {item.category} ·{' '}
                            {item.colour}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {item.campusBlock}
                      </p>
                      <p className="text-xs text-slate-500 truncate max-w-[190px]">
                        {item.locationDetail}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {item.foundDate}
                    </td>
                    <td className="px-5 py-3.5">
                      <SmoothSelect
                        ariaLabel={`Change status for ${item.name}`}
                        size="sm"
                        accent="indigo"
                        value={item.status}
                        onChange={(val) => {
                          const next = val as FoundItemStatus;
                          updateItemStatus(item.id, next);
                          addToast({
                            type: 'success',
                            title: `${item.id} marked as ${next}`,
                          });
                        }}
                        options={STATUS_OPTIONS}
                        className="font-semibold min-w-[135px]"
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        Protected
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/70 px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Item Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit Item ${editingItem.id}` : 'Log New Found Item'}
        description="The secret verification answer is stored privately and never exposed on public item pages."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="admin-item-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Item Name
              </label>
              <input
                id="admin-item-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. AirPods Pro (2nd Gen) in Navy Case"
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-item-category"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Category
              </label>
              <SmoothSelect
                id="admin-item-category"
                ariaLabel="Category"
                accent="indigo"
                value={category}
                onChange={(val) => setCategory(val as ItemCategory)}
                options={ITEM_CATEGORIES}
                className="mt-1"
              />
            </div>

            <div>
              <label
                htmlFor="admin-item-colour"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Colour
              </label>
              <SmoothSelect
                id="admin-item-colour"
                ariaLabel="Colour"
                accent="indigo"
                value={colour}
                onChange={setColour}
                options={ITEM_COLOURS}
                className="mt-1"
              />
            </div>

            <div>
              <label
                htmlFor="admin-item-brand"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Brand
              </label>
              <input
                id="admin-item-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Apple, Sony, Bellroy"
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="admin-item-date"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Found Date
              </label>
              <SmoothDatePicker
                id="admin-item-date"
                ariaLabel="Found Date"
                accent="indigo"
                max={todayIso}
                value={foundDate}
                onChange={setFoundDate}
                className="mt-1"
              />
            </div>

            <div>
              <label
                htmlFor="admin-item-block"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Campus Block
              </label>
              <SmoothSelect
                id="admin-item-block"
                ariaLabel="Campus Block"
                accent="indigo"
                value={campusBlock}
                onChange={setCampusBlock}
                options={campusBlocks.map((b) => ({ value: b.name, label: b.name }))}
                className="mt-1"
              />
            </div>

            <div>
              <label
                htmlFor="admin-item-location"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Exact Found Location
              </label>
              <input
                id="admin-item-location"
                type="text"
                value={locationDetail}
                onChange={(e) => setLocationDetail(e.target.value)}
                placeholder="e.g. Lecture Hall 204, Row C"
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="admin-item-desc"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Public Description
              </label>
              <textarea
                id="admin-item-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="General condition without revealing the secret verification clue..."
                className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            {/* Verification Question + Secret Answer (Password style!) */}
            <div className="sm:col-span-2 rounded-xl border border-indigo-200/80 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-3">
              <div>
                <label
                  htmlFor="admin-verify-q"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Public Verification Question
                </label>
                <input
                  id="admin-verify-q"
                  type="text"
                  value={verificationQuestion}
                  onChange={(e) => setVerificationQuestion(e.target.value)}
                  placeholder="e.g. What engraving or sticker is inside the case?"
                  className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-secret-answer"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  <Lock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  Secret Verification Answer (Hidden from Public)
                </label>
                <div className="relative mt-1">
                  <input
                    id="admin-secret-answer"
                    type={showSecret ? 'text' : 'password'}
                    value={secretAnswer}
                    onChange={(e) => setSecretAnswer(e.target.value)}
                    placeholder="Stored privately for admin claim comparison"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 pr-10 text-sm text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    aria-label={showSecret ? 'Hide secret answer' : 'Reveal secret answer'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Item Photo Upload */}
            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Item Photograph
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e.target.files?.[0])}
              />
              <div className="flex items-center gap-4">
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Item preview"
                    className="h-16 w-20 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                  />
                )}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <UploadCloud className="h-4 w-4" />
                  {imageUrl ? 'Replace Photo' : 'Upload Photograph'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              {editingItem ? 'Save Changes' : 'Log Found Item'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Found Item?"
        description="This permanently removes the catalog entry from desk inventory."
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3.5 text-sm">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{deleteTarget?.name}</p>
              <p className="text-xs text-slate-500 font-mono">{deleteTarget?.id}</p>
            </div>
            {deleteTarget && <StatusBadge status={deleteTarget.status} />}
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteTarget) {
                  deleteFoundItem(deleteTarget.id);
                  addToast({ type: 'info', title: `Deleted ${deleteTarget.id}` });
                }
                setDeleteTarget(null);
              }}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
