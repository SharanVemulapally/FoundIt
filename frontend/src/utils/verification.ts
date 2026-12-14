import type {
  Claim,
  FoundItem,
  ItemCategory,
  PublicFoundItem,
} from '../types';

export interface ItemFilterCriteria {
  search: string;
  category: ItemCategory | 'All';
  campusBlock: string;
  colour: string;
  dateRange: 'all' | '7days' | '30days' | '90days';
  status?: FoundItem['status'] | 'All';
  sortBy: 'newest' | 'oldest' | 'name_asc' | 'name_desc';
}

export function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeAnswerText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Evaluates a student's verification answer against the admin's secret verification answer.
 * Supports exact normalized equality or strong keyword overlap (>= 65% of secret answer tokens).
 */
export function evaluateVerificationAnswer(
  submittedAnswer: string,
  secretAnswer?: string
): 'matches' | 'does_not_match' {
  const normSubmitted = normalizeAnswerText(submittedAnswer);
  const normSecret = normalizeAnswerText(secretAnswer ?? '');

  if (!normSubmitted || !normSecret) {
    return 'does_not_match';
  }

  if (normSubmitted === normSecret || normSubmitted.includes(normSecret)) {
    return 'matches';
  }

  const secretTokens = normSecret.split(' ').filter((w) => w.length >= 2);
  const submittedTokens = new Set(normSubmitted.split(' ').filter((w) => w.length >= 2));

  if (secretTokens.length === 0) {
    return 'does_not_match';
  }

  const matchedTokens = secretTokens.filter((token) => submittedTokens.has(token));
  const overlapRatio = matchedTokens.length / secretTokens.length;

  return overlapRatio >= 0.65 ? 'matches' : 'does_not_match';
}

/**
 * Strips the secret verification answer before passing an item to public/student views.
 */
export function sanitizePublicItem(item: FoundItem): PublicFoundItem {
  const { secretAnswer: _secret, ...publicItem } = item;
  return publicItem;
}

export function filterAndSortItems<T extends PublicFoundItem>(
  items: T[],
  criteria: ItemFilterCriteria,
  referenceDateIso = getLocalTodayIso()
): T[] {
  const query = criteria.search.trim().toLowerCase();
  const refTs = Date.parse(referenceDateIso);

  const filtered = items.filter((item) => {
    if (criteria.status && criteria.status !== 'All' && item.status !== criteria.status) {
      return false;
    }

    if (criteria.category !== 'All' && item.category !== criteria.category) {
      return false;
    }

    if (criteria.campusBlock !== 'All' && item.campusBlock !== criteria.campusBlock) {
      return false;
    }

    if (
      criteria.colour !== 'All' &&
      !item.colour.toLowerCase().includes(criteria.colour.toLowerCase())
    ) {
      return false;
    }

    if (criteria.dateRange !== 'all') {
      const itemTs = Date.parse(item.foundDate);
      if (!Number.isNaN(itemTs) && !Number.isNaN(refTs)) {
        const diffDays = (refTs - itemTs) / 86_400_000;
        const limit =
          criteria.dateRange === '7days' ? 7 : criteria.dateRange === '30days' ? 30 : 90;
        if (diffDays > limit) return false;
      }
    }

    if (query) {
      const haystack = `${item.name} ${item.brand} ${item.colour} ${item.category} ${item.campusBlock} ${item.locationDetail} ${item.description}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sortBy) {
      case 'oldest':
        return Date.parse(a.foundDate) - Date.parse(b.foundDate);
      case 'name_asc':
        return a.name.localeCompare(b.name);
      case 'name_desc':
        return b.name.localeCompare(a.name);
      case 'newest':
      default:
        return Date.parse(b.foundDate) - Date.parse(a.foundDate);
    }
  });
}

export interface AdminDashboardMetrics {
  totalItemsLogged: number;
  pendingClaims: number;
  itemsReturned: number;
  itemsDisposed: number;
  returnRate: number;
  avgDaysToReturn: number;
}

export function computeAdminMetrics(
  items: FoundItem[],
  claims: Claim[]
): AdminDashboardMetrics {
  const totalItemsLogged = items.length;
  const pendingClaims = claims.filter((c) => c.status === 'Submitted').length;
  const returnedItems = items.filter((i) => i.status === 'Returned');
  const itemsReturned = returnedItems.length;
  const itemsDisposed = items.filter((i) => i.status === 'Disposed').length;

  const returnRate =
    totalItemsLogged > 0 ? Math.round((itemsReturned / totalItemsLogged) * 100) : 0;

  const returnDurations = returnedItems
    .map((item) => {
      if (!item.returnedDate) return null;
      const diff = (Date.parse(item.returnedDate) - Date.parse(item.foundDate)) / 86_400_000;
      return Number.isNaN(diff) ? null : Math.max(0.5, diff);
    })
    .filter((d): d is number => d !== null);

  const avgDaysToReturn =
    returnDurations.length > 0
      ? Number(
          (
            returnDurations.reduce((acc, v) => acc + v, 0) / returnDurations.length
          ).toFixed(1)
        )
      : 1.8;

  return {
    totalItemsLogged,
    pendingClaims,
    itemsReturned,
    itemsDisposed,
    returnRate,
    avgDaysToReturn,
  };
}
