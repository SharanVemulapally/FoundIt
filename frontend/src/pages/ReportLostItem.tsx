import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ITEM_CATEGORIES, ITEM_COLOURS } from '../services/mockData';
import type { ItemCategory } from '../types';
import { getLocalTodayIso } from '../utils/verification';
import { SmoothSelect } from '../components/common/SmoothSelect';
import { SmoothDatePicker } from '../components/common/SmoothDatePicker';

const STEPS = [
  { id: 1, title: 'Item Details' },
  { id: 2, title: 'Location & Date' },
  { id: 3, title: 'Description & Photo' },
  { id: 4, title: 'Review & Submit' },
];

export function ReportLostItem() {
  const { campusBlocks, addLostReport } = useAppData();
  const { user } = useAuth();
  const { addToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(1);
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  const [colour, setColour] = useState('Silver');
  const [brand, setBrand] = useState('');

  const todayIso = getLocalTodayIso();
  const [campusBlock, setCampusBlock] = useState(campusBlocks[0]?.name || 'Engineering Hall');
  const [lostLocation, setLostLocation] = useState('');
  const [lostDateStart, setLostDateStart] = useState(() => getLocalTodayIso());
  const [lostDateEnd, setLostDateEnd] = useState(() => getLocalTodayIso());

  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const validateStep = (targetStep: number) => {
    const next: Record<string, string> = {};
    if (targetStep === 1) {
      if (itemName.trim().length < 3) {
        next.itemName = 'Please enter a descriptive item name (at least 3 characters).';
      }
      if (!brand.trim()) {
        next.brand = 'Enter a brand or write "Unbranded".';
      }
    }
    if (targetStep === 2) {
      if (lostLocation.trim().length < 3) {
        next.lostLocation = 'Specify the room, floor, or area where it was last seen.';
      }
      if (!lostDateStart) {
        next.lostDateStart = 'Select the earliest possible date lost.';
      } else if (lostDateStart > todayIso) {
        next.lostDateStart = 'Lost start date cannot exceed the current date.';
      }
      if (lostDateEnd && lostDateEnd > todayIso) {
        next.lostDateEnd = 'Lost end date cannot exceed the current date.';
      } else if (lostDateEnd && lostDateStart && Date.parse(lostDateEnd) < Date.parse(lostDateStart)) {
        next.lostDateEnd = 'End date cannot be earlier than start date.';
      }
    }
    if (targetStep === 3) {
      if (description.trim().length < 10) {
        next.description = 'Add at least 10 characters describing unique marks or contents.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors({ image: 'Please upload a valid PNG, JPG, or WebP photograph.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy.image;
          return copy;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== 4) {
      handleNext();
      return;
    }
    const blockObj = campusBlocks.find((b) => b.name === campusBlock) || campusBlocks[0];
    const jitterLat = (Math.random() - 0.5) * 0.0008;
    const jitterLng = (Math.random() - 0.5) * 0.0008;

    const created = addLostReport({
      userId: user?.id || 'usr-stu-01',
      reporterName: user?.fullName || 'Maya Lin',
      itemName: itemName.trim(),
      category,
      colour,
      brand: brand.trim(),
      campusBlock,
      lostLocation: lostLocation.trim(),
      lostDateStart,
      lostDateEnd: lostDateEnd || lostDateStart,
      description: description.trim(),
      imageUrl: imagePreview || undefined,
      coordinates: [
        blockObj.coordinates[0] + jitterLat,
        blockObj.coordinates[1] + jitterLng,
      ],
    });

    setSubmittedId(created.id);
    addToast({
      type: 'success',
      title: `Lost report ${created.id} submitted`,
      description: 'Smart Matching is now scanning campus desk inventories for your item.',
    });
  };

  if (submittedId) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Lost Report Logged Successfully
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Reference <span className="font-mono font-semibold text-slate-900 dark:text-white">{submittedId}</span> for{' '}
          <strong className="text-slate-900 dark:text-white">{itemName}</strong> has been saved and
          indexed against all six campus desks.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/student/matches"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            Check AI Smart Matches
          </Link>
          <Link
            to="/student/reports"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            View My Lost Reports
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Report a Lost Item
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Provide accurate details so FoundIt&apos;s matching engine can pair your report with
          items logged at campus desks.
        </p>
      </div>

      {/* Step Progress Indicator */}
      <nav aria-label="Report progress" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STEPS.map((s) => {
          const isComplete = step > s.id;
          const isCurrent = step === s.id;
          return (
            <div
              key={s.id}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 transition-colors ${
                isCurrent
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                  : isComplete
                  ? 'border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/40 dark:bg-emerald-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : isComplete
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {isComplete ? <Check className="h-3.5 w-3.5" /> : s.id}
              </span>
              <span
                className={`text-xs font-semibold truncate ${
                  isCurrent
                    ? 'text-blue-700 dark:text-blue-300'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {s.title}
              </span>
            </div>
          );
        })}
      </nav>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8"
      >
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="space-y-5"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Step 1: Item Details
              </h2>

              <div>
                <label
                  htmlFor="lost-item-name"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Item Name
                </label>
                <input
                  id="lost-item-name"
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g. Silver MacBook Pro 14-inch or Navy Leather Wallet"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                {errors.itemName && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.itemName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="lost-category"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Category
                  </label>
                  <SmoothSelect
                    id="lost-category"
                    ariaLabel="Category"
                    value={category}
                    onChange={(val) => setCategory(val as ItemCategory)}
                    options={ITEM_CATEGORIES}
                    className="mt-1.5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lost-colour"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Primary Colour
                  </label>
                  <SmoothSelect
                    id="lost-colour"
                    ariaLabel="Primary Colour"
                    value={colour}
                    onChange={setColour}
                    options={ITEM_COLOURS}
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lost-brand"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Brand / Manufacturer
                </label>
                <input
                  id="lost-brand"
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Apple, Sony, Herschel, Hydro Flask, or Unbranded"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                {errors.brand && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.brand}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="space-y-5"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Step 2: Lost Location &amp; Date Window
              </h2>

              <div>
                <label
                  htmlFor="lost-block"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Campus Block
                </label>
                <SmoothSelect
                  id="lost-block"
                  ariaLabel="Campus Block"
                  value={campusBlock}
                  onChange={setCampusBlock}
                  options={campusBlocks.map((b) => ({
                    value: b.name,
                    label: `${b.name} (${b.code})`,
                  }))}
                  className="mt-1.5"
                />
              </div>

              <div>
                <label
                  htmlFor="lost-location"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Specific Lost Location
                </label>
                <input
                  id="lost-location"
                  type="text"
                  value={lostLocation}
                  onChange={(e) => setLostLocation(e.target.value)}
                  placeholder="e.g. Level 2 Quiet Reading Carrels near north windows"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                {errors.lostLocation && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.lostLocation}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="lost-date-start"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Lost Date (Start)
                  </label>
                  <SmoothDatePicker
                    id="lost-date-start"
                    ariaLabel="Lost Date (Start)"
                    max={todayIso}
                    value={lostDateStart}
                    onChange={(val) => {
                      setLostDateStart(val);
                      if (lostDateEnd && val > lostDateEnd) {
                        setLostDateEnd(val);
                      }
                    }}
                    className="mt-1.5"
                  />
                  {errors.lostDateStart && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.lostDateStart}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="lost-date-end"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Lost Date (End)
                  </label>
                  <SmoothDatePicker
                    id="lost-date-end"
                    ariaLabel="Lost Date (End)"
                    min={lostDateStart || undefined}
                    max={todayIso}
                    value={lostDateEnd}
                    onChange={setLostDateEnd}
                    className="mt-1.5"
                  />
                  {errors.lostDateEnd && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.lostDateEnd}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="space-y-5"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Step 3: Description &amp; Reference Photograph
              </h2>

              <div>
                <label
                  htmlFor="lost-description"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Detailed Description
                </label>
                <textarea
                  id="lost-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe stickers, engravings, case colour, contents inside, or anything that helps desk staff recognize your item..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.description}
                  </p>
                )}
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Reference Image (Optional)
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />

                {imagePreview ? (
                  <div className="mt-2 relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 max-w-sm">
                    <img
                      src={imagePreview}
                      alt="Uploaded item preview"
                      className="h-48 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImagePreview('')}
                      aria-label="Remove uploaded image"
                      className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950/75 text-white hover:bg-slate-950"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      handleFile(e.dataTransfer.files?.[0]);
                    }}
                    className={`mt-2 flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                      dragActive
                        ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                        : 'border-slate-300 dark:border-slate-700 hover:border-blue-500 bg-slate-50/60 dark:bg-slate-950/40'
                    }`}
                  >
                    <UploadCloud className="h-7 w-7 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                      Drag &amp; drop a photo here, or click to browse
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      PNG, JPG, or WebP up to 10MB
                    </p>
                  </button>
                )}
                {errors.image && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.image}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="space-y-5"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Step 4: Review &amp; Submit Report
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Confirm your lost item details below before submitting to the campus matching
                index.
              </p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-5 text-sm">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Item Name</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{itemName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Category</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{category}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Colour &amp; Brand</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {colour} · {brand}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Campus Block</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {campusBlock}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Lost Location</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {lostLocation}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Date Window</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    {lostDateStart} to {lostDateEnd || lostDateStart}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Description</dt>
                  <dd className="mt-0.5 text-slate-700 dark:text-slate-300">{description}</dd>
                </div>
              </dl>

              {imagePreview && (
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                    Attached Reference Photo
                  </p>
                  <img
                    src={imagePreview}
                    alt="Reference preview"
                    className="h-36 w-52 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                  />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wizard Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <span />
          )}

          {step < 4 ? (
            <button
              key="btn-next"
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              key="btn-submit"
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <CheckCircle2 className="h-4 w-4" />
              Submit Lost Report
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
