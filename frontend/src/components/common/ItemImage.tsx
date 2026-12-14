import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Dumbbell,
  Laptop,
  Package,
  Shirt,
} from 'lucide-react';
import type { ItemCategory } from '../../types';

interface ItemImageProps {
  src?: string;
  alt: string;
  category: ItemCategory;
  className?: string;
  aspectClass?: string;
}

const CATEGORY_ICONS: Record<ItemCategory, React.ComponentType<{ className?: string }>> = {
  Electronics: Laptop,
  'Bags & Wallets': Briefcase,
  'Books & Stationery': BookOpen,
  Clothing: Shirt,
  'Sports Gear': Dumbbell,
};

export function ItemImage({
  src,
  alt,
  category,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ItemImageProps) {
  const [failed, setFailed] = useState(false);
  const Icon = CATEGORY_ICONS[category] || Package;

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 dark:from-slate-800/90 dark:via-slate-900 dark:to-indigo-950/60 flex flex-col items-center justify-center p-6 text-center ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/90 dark:bg-slate-900/90 text-blue-600 dark:text-blue-400 shadow-xs"
          aria-hidden="true"
        >
          <Icon className="h-6 w-6" />
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-1 max-w-[180px]">
          {category}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 ${aspectClass} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}
