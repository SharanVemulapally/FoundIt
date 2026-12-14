import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { ITEM_CATEGORIES, ITEM_COLOURS } from '../services/mockData';
import type { ItemCategory } from '../types';
import { filterAndSortItems } from '../utils/verification';
import { ItemCard } from '../components/items/ItemCard';
import { EmptyState } from '../components/common/EmptyState';
import { SmoothSelect } from '../components/common/SmoothSelect';
import { SPRING_SNAPPY } from '../components/common/MotionPrimitives';

const ITEMS_PER_PAGE = 6;

export function ExploreItems({ embedded = false }: { embedded?: boolean }) {
  const { publicItems, campusBlocks } = useAppData();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ItemCategory | 'All'>('All');
  const [campusBlock, setCampusBlock] = useState('All');
  const [colour, setColour] = useState('All');
  const [dateRange, setDateRange] = useState<'all' | '7days' | '30days' | '90days'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);

  const filteredItems = useMemo(
    () =>
      filterAndSortItems(publicItems, {
        search,
        category,
        campusBlock,
        colour,
        dateRange,
        status: 'All',
        sortBy,
      }),
    [publicItems, search, category, campusBlock, colour, dateRange, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setCampusBlock('All');
    setColour('All');
    setDateRange('all');
    setSortBy('newest');
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(search) ||
    category !== 'All' ||
    campusBlock !== 'All' ||
    colour !== 'All' ||
    dateRange !== 'all';

  return (
    <div className={embedded ? 'space-y-6' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8'}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Explore Found Items
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Browse belongings turned in to campus desks. Answer the item&apos;s verification
            question to claim yours.
          </p>
        </div>
        <Link
          to="/student/matches"
          className="inline-flex items-center gap-2 rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/40 px-4 py-2.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-950/70 transition-colors whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Try AI Smart Matching
        </Link>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-1.5">
        {(['All', ...ITEM_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategory(cat);
              setPage(1);
            }}
            className={`relative rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'text-slate-900 dark:text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {category === cat && (
              <motion.span
                layoutId="explore-category-pill"
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{cat}</span>
          </button>
        ))}
      </div>

      {/* Search + Multi-Facet Filter Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Search found items"
              placeholder="Search by item name, brand, location..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="md:col-span-2">
            <SmoothSelect
              ariaLabel="Filter by campus block"
              value={campusBlock}
              onChange={(val) => {
                setCampusBlock(val);
                setPage(1);
              }}
              options={[
                { value: 'All', label: 'All Blocks' },
                ...campusBlocks.map((b) => ({ value: b.name, label: b.name })),
              ]}
            />
          </div>

          <div className="md:col-span-2">
            <SmoothSelect
              ariaLabel="Filter by colour"
              value={colour}
              onChange={(val) => {
                setColour(val);
                setPage(1);
              }}
              options={[
                { value: 'All', label: 'All Colours' },
                ...ITEM_COLOURS.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>

          <div className="md:col-span-3">
            <SmoothSelect
              ariaLabel="Filter by date"
              value={dateRange}
              onChange={(val) => {
                setDateRange(val as typeof dateRange);
                setPage(1);
              }}
              options={[
                { value: 'all', label: 'Any Date' },
                { value: '7days', label: 'Last 7 Days' },
                { value: '30days', label: 'Last 30 Days' },
                { value: '90days', label: 'Last 90 Days' },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="explore-sort" className="text-xs text-slate-500 dark:text-slate-400">
                Sort:
              </label>
              <SmoothSelect
                id="explore-sort"
                ariaLabel="Sort items"
                size="sm"
                value={sortBy}
                onChange={(val) => setSortBy(val as typeof sortBy)}
                options={[
                  { value: 'newest', label: 'Newest First' },
                  { value: 'oldest', label: 'Oldest First' },
                  { value: 'name_asc', label: 'Name (A–Z)' },
                  { value: 'name_desc', label: 'Name (Z–A)' },
                ]}
                className="min-w-[130px] font-medium"
              />
            </div>

            <div
              className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5"
              role="group"
              aria-label="Toggle item view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`relative flex h-7 w-8 items-center justify-center rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {viewMode === 'grid' && (
                  <motion.span
                    layoutId="explore-view-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-md bg-white dark:bg-slate-900 shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <LayoutGrid className="relative z-10 h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`relative flex h-7 w-8 items-center justify-center rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {viewMode === 'list' && (
                  <motion.span
                    layoutId="explore-view-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-md bg-white dark:bg-slate-900 shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <List className="relative z-10 h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {pageItems.length === 0 ? (
        <EmptyState
          title="No matching found items"
          description="Try broadening your filters or submit a lost item report so FoundIt alerts you the moment a matching item is logged."
          actionLabel="Reset All Filters"
          onAction={resetFilters}
        />
      ) : viewMode === 'grid' ? (
        <div
          key={`grid-${category}-${currentPage}`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {pageItems.map((item, idx) => (
            <ItemCard key={item.id} item={item} viewMode="grid" index={idx} />
          ))}
        </div>
      ) : (
        <div key={`list-${category}-${currentPage}`} className="space-y-4">
          {pageItems.map((item, idx) => (
            <ItemCard key={item.id} item={item} viewMode="list" index={idx} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6"
        >
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                aria-current={p === currentPage ? 'page' : undefined}
                className={`h-8 w-8 rounded-lg text-xs font-semibold font-mono tabular-nums transition-colors ${
                  p === currentPage
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
