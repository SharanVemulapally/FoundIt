import type {
  FoundItem,
  ItemCategory,
  LostReport,
  MatchReason,
  MatchResult,
  PublicFoundItem,
} from '../types';

const CATEGORY_SYNONYMS: Record<ItemCategory, string[]> = {
  Electronics: [
    'electronics',
    'laptop',
    'macbook',
    'computer',
    'headphones',
    'earbuds',
    'airpods',
    'phone',
    'iphone',
    'tablet',
    'ipad',
    'charger',
    'calculator',
    'watch',
    'camera',
  ],
  'Bags & Wallets': [
    'bag',
    'bags',
    'backpack',
    'rucksack',
    'tote',
    'wallet',
    'purse',
    'cardholder',
    'pouch',
    'satchel',
    'briefcase',
  ],
  'Books & Stationery': [
    'book',
    'books',
    'textbook',
    'notebook',
    'journal',
    'pen',
    'fountain',
    'binder',
    'folder',
    'stationery',
    'planner',
  ],
  Clothing: [
    'clothing',
    'jacket',
    'coat',
    'hoodie',
    'sweater',
    'scarf',
    'cap',
    'hat',
    'umbrella',
    'glasses',
    'denim',
    'fleece',
  ],
  'Sports Gear': [
    'sports',
    'bottle',
    'flask',
    'water',
    'racket',
    'tennis',
    'badminton',
    'gym',
    'ball',
    'yoga',
    'helmet',
    'cleats',
  ],
};

function normalize(value: string | undefined): string {
  return (value ?? '').trim().toLowerCase();
}

function isWithinDateWindow(
  foundDate: string,
  lostStart: string,
  lostEnd: string
): boolean {
  const foundTs = Date.parse(foundDate);
  const startTs = Date.parse(lostStart);
  const endTs = Date.parse(lostEnd || lostStart);
  if (Number.isNaN(foundTs) || Number.isNaN(startTs)) return false;
  const effectiveEnd = Number.isNaN(endTs) ? startTs : Math.max(startTs, endTs);
  const oneDayMs = 86_400_000;
  // Found up to 1 day before (timezone/reporting slack) or up to 7 days after lost end
  return foundTs >= startTs - oneDayMs && foundTs <= effectiveEnd + 7 * oneDayMs;
}

export function getMatchTierLabel(score: number): MatchResult['tierLabel'] {
  if (score >= 5) return '5/5 Excellent Match';
  if (score === 4) return '4/5 Strong Match';
  if (score === 3) return '3/5 Possible Match';
  return '2/5 Weak Match';
}

export function sanitizeItemForMatching(item: FoundItem | PublicFoundItem): PublicFoundItem {
  const copy = { ...item } as FoundItem;
  delete copy.secretAnswer;
  return copy;
}

/**
 * Computes structured attribute match score (1–5) between a LostReport and a FoundItem.
 * Designed as an isolated frontend service so it can be replaced later by
 * GET /api/lost-reports/<id>/matches/ from Django REST Framework.
 */
export function scoreItemAgainstReport(
  report: LostReport,
  rawItem: FoundItem | PublicFoundItem
): MatchResult {
  const item = sanitizeItemForMatching(rawItem);

  const categoryMatches = normalize(report.category) === normalize(item.category);
  const blockMatches = normalize(report.campusBlock) === normalize(item.campusBlock);
  const dateMatches = isWithinDateWindow(
    item.foundDate,
    report.lostDateStart,
    report.lostDateEnd
  );
  const colourMatches =
    Boolean(normalize(report.colour)) &&
    (normalize(report.colour) === normalize(item.colour) ||
      normalize(item.colour).includes(normalize(report.colour)) ||
      normalize(report.colour).includes(normalize(item.colour)));
  const brandMatches =
    Boolean(normalize(report.brand)) &&
    (normalize(report.brand) === normalize(item.brand) ||
      normalize(item.brand).includes(normalize(report.brand)) ||
      normalize(report.brand).includes(normalize(item.brand)));

  const reasons: MatchReason[] = [
    { attribute: 'Category', label: 'Category matches', matched: categoryMatches },
    { attribute: 'Campus Block', label: 'Campus block matches', matched: blockMatches },
    { attribute: 'Date Window', label: 'Date window matches', matched: dateMatches },
    { attribute: 'Colour', label: 'Colour matches', matched: colourMatches },
    { attribute: 'Brand', label: 'Brand matches', matched: brandMatches },
  ];

  const matchedCount = reasons.filter((r) => r.matched).length;
  // Boost gently if item name shares significant tokens with report item name
  const reportWords = normalize(report.itemName)
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  const itemText = `${normalize(item.name)} ${normalize(item.description)}`;
  const keywordHits = reportWords.filter((w) => itemText.includes(w)).length;
  const keywordBonus = keywordHits > 0 && matchedCount < 5 ? 0.5 : 0;

  const rawScore = Math.min(5, Math.max(1, Math.round(matchedCount + keywordBonus)));
  const percentage = Math.min(99, Math.max(24, Math.round((matchedCount / 5) * 92 + (keywordHits > 0 ? 7 : 0))));

  return {
    item,
    score: rawScore,
    percentage,
    tierLabel: getMatchTierLabel(rawScore),
    reasons,
  };
}

export function findMatchesForReport(
  report: LostReport,
  foundItems: Array<FoundItem | PublicFoundItem>,
  minScore = 3
): MatchResult[] {
  return foundItems
    .filter((item) => item.status === 'Available' || item.status === 'Pending Claim')
    .map((item) => scoreItemAgainstReport(report, item))
    .filter((result) => result.score >= minScore)
    .sort((a, b) => b.score - a.score || b.percentage - a.percentage);
}

/**
 * AI-style natural language search across found items.
 * Extracts inferred category, campus block, colour, brand, and keyword signals from free text.
 */
export function matchNaturalLanguageQuery(
  query: string,
  foundItems: Array<FoundItem | PublicFoundItem>
): MatchResult[] {
  const cleaned = normalize(query);
  if (!cleaned) {
    return [];
  }

  const tokens = cleaned
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  // Detect inferred categories from query synonyms
  const inferredCategories = new Set<ItemCategory>();
  (Object.keys(CATEGORY_SYNONYMS) as ItemCategory[]).forEach((cat) => {
    const words = CATEGORY_SYNONYMS[cat];
    if (words.some((w) => cleaned.includes(w))) {
      inferredCategories.add(cat);
    }
  });

  const results: MatchResult[] = [];

  for (const rawItem of foundItems) {
    if (rawItem.status === 'Disposed' || rawItem.status === 'Returned') continue;
    const item = sanitizeItemForMatching(rawItem);

    const categoryMatched =
      inferredCategories.has(item.category) ||
      cleaned.includes(normalize(item.category));

    const blockTokens = normalize(item.campusBlock)
      .split(/\s+/)
      .filter((w) => w.length >= 3 && w !== 'block' && w !== 'hall');
    const blockMatched =
      cleaned.includes(normalize(item.campusBlock)) ||
      blockTokens.some((bt) => tokens.includes(bt)) ||
      normalize(item.locationDetail)
        .split(/\s+/)
        .filter((w) => w.length >= 4)
        .some((lt) => tokens.includes(lt));

    const colourMatched = normalize(item.colour)
      .split(/[\s/&,-]+/)
      .filter((c) => c.length >= 3)
      .some((c) => tokens.includes(c) || cleaned.includes(c));

    const brandMatched =
      Boolean(normalize(item.brand)) &&
      normalize(item.brand) !== 'unbranded' &&
      normalize(item.brand)
        .split(/\s+/)
        .some((b) => b.length >= 3 && (tokens.includes(b) || cleaned.includes(b)));

    const searchableText = normalize(
      `${item.name} ${item.description} ${item.locationDetail} ${item.category} ${item.colour} ${item.brand}`
    );
    const matchingKeywords = tokens.filter(
      (t) =>
        t.length >= 3 &&
        !['lost', 'item', 'near', 'with', 'from', 'have', 'left', 'found', 'yesterday', 'today', 'campus', 'block', 'the', 'and', 'my'].includes(
          t
        ) &&
        searchableText.includes(t)
    );
    const keywordMatched = matchingKeywords.length > 0;

    // Date hint check ("today", "yesterday", "week", "recent")
    const dateHintMatched =
      cleaned.includes('today') ||
      cleaned.includes('yesterday') ||
      cleaned.includes('week') ||
      cleaned.includes('recent');

    const signals = [
      categoryMatched,
      blockMatched,
      dateHintMatched || keywordMatched,
      colourMatched,
      brandMatched,
    ];
    const positiveCount = signals.filter(Boolean).length;

    if (positiveCount === 0 && !keywordMatched) {
      continue;
    }

    // Weighted score from 3 to 5 when strong semantic hits exist
    let score = positiveCount;
    if (keywordMatched && matchingKeywords.length >= 2 && score < 5) {
      score = Math.min(5, score + 1);
    }
    score = Math.max(2, Math.min(5, score));

    const percentage = Math.min(
      98,
      Math.max(42, Math.round((score / 5) * 88 + Math.min(10, matchingKeywords.length * 4)))
    );

    const reasons: MatchReason[] = [
      { attribute: 'Category', label: 'Category matches', matched: categoryMatched },
      { attribute: 'Campus Block', label: 'Campus block matches', matched: blockMatched },
      {
        attribute: 'Date Window',
        label: dateHintMatched ? 'Date window matches' : 'Recent catalog match',
        matched: dateHintMatched || keywordMatched,
      },
      { attribute: 'Colour', label: 'Colour matches', matched: colourMatched },
      { attribute: 'Brand', label: 'Brand matches', matched: brandMatched },
    ];

    results.push({
      item,
      score,
      percentage,
      tierLabel: getMatchTierLabel(score),
      reasons,
    });
  }

  return results.sort((a, b) => b.score - a.score || b.percentage - a.percentage);
}
