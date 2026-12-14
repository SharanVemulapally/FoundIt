import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scoreItemAgainstReport,
  findMatchesForReport,
  matchNaturalLanguageQuery,
} from './matchingEngine';
import {
  evaluateVerificationAnswer,
  sanitizePublicItem,
  filterAndSortItems,
  computeAdminMetrics,
} from './verification';
import type { Claim, FoundItem, LostReport } from '../types';

const sampleFoundItems: FoundItem[] = [
  {
    id: 'item-1',
    name: 'MacBook Pro 14-inch (M3)',
    category: 'Electronics',
    colour: 'Silver',
    brand: 'Apple',
    campusBlock: 'Engineering Hall',
    locationDetail: 'Floor 3 Quiet Study Lab',
    foundDate: '2026-12-04',
    description: 'Silver 14-inch aluminum laptop with a small blue campus robotics sticker.',
    status: 'Available',
    verificationQuestion: 'What sticker is placed near the trackpad or lid?',
    secretAnswer: 'Blue campus robotics club sticker',
    loggedBy: 'Desk Admin',
    coordinates: [37.4275, -122.1697],
    createdAt: '2026-12-04T10:30:00Z',
  },
  {
    id: 'item-2',
    name: 'Canvas Commuter Backpack',
    category: 'Bags & Wallets',
    colour: 'Navy Blue',
    brand: 'Herschel',
    campusBlock: 'Central Library',
    locationDetail: 'Level 2 Reading Commons',
    foundDate: '2026-12-02',
    description: 'Navy canvas backpack with cognac leather buckle straps.',
    status: 'Returned',
    returnedDate: '2026-12-04',
    verificationQuestion: 'What keychain is clipped to the front zipper?',
    secretAnswer: 'Brass compass keychain',
    loggedBy: 'Desk Admin',
    coordinates: [37.4282, -122.1665],
    createdAt: '2026-12-02T14:00:00Z',
  },
];

const sampleReport: LostReport = {
  id: 'rep-1',
  userId: 'stu-1',
  reporterName: 'Aarav Patel',
  itemName: 'Silver MacBook Pro 14',
  category: 'Electronics',
  colour: 'Silver',
  brand: 'Apple',
  campusBlock: 'Engineering Hall',
  lostLocation: '3rd Floor Study Carrel',
  lostDateStart: '2026-12-03',
  lostDateEnd: '2026-12-04',
  description: 'Left my silver MacBook Pro after robotics club.',
  status: 'Active',
  coordinates: [37.4275, -122.1697],
  createdAt: '2026-12-04T15:00:00Z',
};

test('scoreItemAgainstReport computes 5/5 Excellent Match when all 5 attributes align', () => {
  const result = scoreItemAgainstReport(sampleReport, sampleFoundItems[0]);
  assert.equal(result.score, 5);
  assert.equal(result.tierLabel, '5/5 Excellent Match');
  assert.equal(result.reasons.filter((r) => r.matched).length, 5);
  assert.equal('secretAnswer' in result.item, false);
});

test('findMatchesForReport excludes returned items and returns high-confidence matches', () => {
  const matches = findMatchesForReport(sampleReport, sampleFoundItems, 3);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].item.id, 'item-1');
});

test('matchNaturalLanguageQuery parses free-text queries accurately', () => {
  const matches = matchNaturalLanguageQuery('silver apple laptop engineering hall', sampleFoundItems);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].item.id, 'item-1');
  assert.ok(matches[0].score >= 4);
});

test('evaluateVerificationAnswer handles case-insensitivity and token overlap safely', () => {
  assert.equal(
    evaluateVerificationAnswer('blue campus robotics sticker', 'Blue campus robotics club sticker'),
    'matches'
  );
  assert.equal(
    evaluateVerificationAnswer('red skateboard sticker', 'Blue campus robotics club sticker'),
    'does_not_match'
  );
  assert.equal(evaluateVerificationAnswer('', 'Blue campus robotics club sticker'), 'does_not_match');
});

test('sanitizePublicItem strips secretAnswer from public item payloads', () => {
  const pub = sanitizePublicItem(sampleFoundItems[0]);
  assert.equal('secretAnswer' in pub, false);
  assert.equal(pub.verificationQuestion, sampleFoundItems[0].verificationQuestion);
});

test('filterAndSortItems filters by search, category, and sorts properly', () => {
  const results = filterAndSortItems(
    sampleFoundItems,
    {
      search: 'macbook',
      category: 'Electronics',
      campusBlock: 'All',
      colour: 'All',
      dateRange: '7days',
      status: 'All',
      sortBy: 'newest',
    },
    '2026-12-06'
  );
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'item-1');
});

test('computeAdminMetrics calculates return rate and average return days', () => {
  const claims: Claim[] = [
    {
      id: 'clm-1',
      itemId: 'item-1',
      itemName: 'MacBook Pro',
      itemCategory: 'Electronics',
      campusBlock: 'Engineering Hall',
      studentId: 'stu-1',
      studentName: 'Aarav Patel',
      studentUsername: 'aarav.patel',
      verificationQuestion: 'Sticker?',
      submittedAnswer: 'Blue robotics sticker',
      status: 'Submitted',
      submittedAt: '2026-12-05T09:00:00Z',
      updatedAt: '2026-12-05T09:00:00Z',
    },
  ];
  const metrics = computeAdminMetrics(sampleFoundItems, claims);
  assert.equal(metrics.totalItemsLogged, 2);
  assert.equal(metrics.pendingClaims, 1);
  assert.equal(metrics.itemsReturned, 1);
  assert.equal(metrics.returnRate, 50);
  assert.equal(metrics.avgDaysToReturn, 2);
});
