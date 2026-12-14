import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import type { PublicFoundItem } from '../../types';
import { ItemImage } from '../common/ItemImage';
import { StatusBadge } from '../common/StatusBadge';
import { EASE_OUT_EXPO } from '../common/MotionPrimitives';

interface ItemCardProps {
  item: PublicFoundItem;
  viewMode?: 'grid' | 'list';
  index?: number;
}

export function ItemCard({ item, viewMode = 'grid', index = 0 }: ItemCardProps) {
  const entranceDelay = Math.min(index * 0.045, 0.25);

  if (viewMode === 'list') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: entranceDelay, ease: EASE_OUT_EXPO }}
        whileHover={{ y: -2 }}
        className="group flex flex-col sm:flex-row gap-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-300 dark:hover:border-blue-700/80 hover:shadow-md transition-shadow"
      >
        <div className="w-full sm:w-48 shrink-0 overflow-hidden rounded-lg">
          <ItemImage src={item.imageUrl} alt={item.name} category={item.category} />
        </div>
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {item.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{item.brand}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{item.id}</span>
              </div>
              <StatusBadge status={item.status} />
            </div>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
              {item.name}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
              {item.description}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {item.campusBlock}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {item.foundDate}
              </span>
            </div>
            <Link
              to={`/items/${item.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-white hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: entranceDelay, ease: EASE_OUT_EXPO }}
      whileHover={{ y: -4 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-700/80 hover:shadow-lg transition-shadow"
    >
      <Link to={`/items/${item.id}`} className="block overflow-hidden">
        <ItemImage src={item.imageUrl} alt={item.name} category={item.category} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
              {item.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums shrink-0">{item.foundDate}</span>
          </div>
          <StatusBadge status={item.status} />
        </div>

        <h3 className="mt-2.5 font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
          <Link to={`/items/${item.id}`}>{item.name}</Link>
        </h3>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
          {item.campusBlock} — {item.locationDetail}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 mt-4">
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {item.colour} · {item.brand}
          </span>
          <Link
            to={`/items/${item.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
