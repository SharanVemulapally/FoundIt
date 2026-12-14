import { apiClient } from './api';
import {
  INITIAL_FOUND_ITEMS,
  INITIAL_LOST_REPORTS,
  SAMPLE_CAMPUS_BLOCKS,
} from './mockData';
import type {
  CampusBlock,
  FoundItem,
  LostReport,
  MatchResult,
  PublicFoundItem,
} from '../types';
import { findMatchesForReport, matchNaturalLanguageQuery } from '../utils/matchingEngine';
import { sanitizePublicItem } from '../utils/verification';

/**
 * Isolated item & lost-report service layer ready for Django REST Framework endpoints:
 * - GET/POST /api/items/
 * - GET/PATCH/DELETE /api/items/<id>/
 * - GET /api/items/<id>/matches/
 * - GET/POST /api/lost-reports/
 * - GET /api/lost-reports/<id>/matches/
 * - GET /api/blocks/
 *
 * Gracefully falls back to local sample data when the backend is offline.
 */
export const itemService = {
  async listItems(includeAdminSecrets = false): Promise<{
    data: FoundItem[] | PublicFoundItem[];
    fromDemo: boolean;
  }> {
    try {
      const response = await apiClient.get('/api/items/');
      const raw = Array.isArray(response.data) ? response.data : response.data?.results ?? [];
      return {
        data: includeAdminSecrets ? raw : raw.map(sanitizePublicItem),
        fromDemo: false,
      };
    } catch {
      return {
        data: includeAdminSecrets
          ? INITIAL_FOUND_ITEMS
          : INITIAL_FOUND_ITEMS.map(sanitizePublicItem),
        fromDemo: true,
      };
    }
  },

  async getItemById(id: string, includeAdminSecrets = false): Promise<{
    data: FoundItem | PublicFoundItem | null;
    fromDemo: boolean;
  }> {
    try {
      const response = await apiClient.get(`/api/items/${id}/`);
      const item = response.data;
      return {
        data: includeAdminSecrets ? item : sanitizePublicItem(item),
        fromDemo: false,
      };
    } catch {
      const found = INITIAL_FOUND_ITEMS.find((i) => i.id === id) ?? null;
      return {
        data: found ? (includeAdminSecrets ? found : sanitizePublicItem(found)) : null,
        fromDemo: true,
      };
    }
  },

  async createItem(payload: Omit<FoundItem, 'id' | 'createdAt'>): Promise<{
    endpoint: string;
    fromDemo: boolean;
  }> {
    try {
      await apiClient.post('/api/items/', payload);
      return { endpoint: '/api/items/', fromDemo: false };
    } catch {
      return { endpoint: '/api/items/', fromDemo: true };
    }
  },

  async updateItem(id: string, payload: Partial<FoundItem>): Promise<{ fromDemo: boolean }> {
    try {
      await apiClient.patch(`/api/items/${id}/`, payload);
      return { fromDemo: false };
    } catch {
      return { fromDemo: true };
    }
  },

  async deleteItem(id: string): Promise<{ fromDemo: boolean }> {
    try {
      await apiClient.delete(`/api/items/${id}/`);
      return { fromDemo: false };
    } catch {
      return { fromDemo: true };
    }
  },

  async getItemMatches(id: string, allReports: LostReport[]): Promise<{
    fromDemo: boolean;
    endpoint: string;
    relatedReports: LostReport[];
  }> {
    const endpoint = `/api/items/${id}/matches/`;
    try {
      const response = await apiClient.get(endpoint);
      return { fromDemo: false, endpoint, relatedReports: response.data ?? [] };
    } catch {
      return { fromDemo: true, endpoint, relatedReports: allReports };
    }
  },

  async listLostReports(): Promise<{ data: LostReport[]; fromDemo: boolean }> {
    try {
      const response = await apiClient.get('/api/lost-reports/');
      return { data: response.data ?? [], fromDemo: false };
    } catch {
      return { data: INITIAL_LOST_REPORTS, fromDemo: true };
    }
  },

  async createLostReport(payload: Omit<LostReport, 'id' | 'createdAt'>): Promise<{ fromDemo: boolean }> {
    try {
      await apiClient.post('/api/lost-reports/', payload);
      return { fromDemo: false };
    } catch {
      return { fromDemo: true };
    }
  },

  async getLostReportMatches(
    report: LostReport,
    availableFoundItems: FoundItem[]
  ): Promise<{ matches: MatchResult[]; fromDemo: boolean; endpoint: string }> {
    const endpoint = `/api/lost-reports/${report.id}/matches/`;
    try {
      const response = await apiClient.get(endpoint);
      return { matches: response.data ?? [], fromDemo: false, endpoint };
    } catch {
      return {
        matches: findMatchesForReport(report, availableFoundItems, 2),
        fromDemo: true,
        endpoint,
      };
    }
  },

  searchSmartMatches(query: string, availableFoundItems: FoundItem[]): MatchResult[] {
    return matchNaturalLanguageQuery(query, availableFoundItems);
  },

  async listBlocks(): Promise<{ data: CampusBlock[]; fromDemo: boolean }> {
    try {
      const response = await apiClient.get('/api/blocks/');
      return { data: response.data ?? [], fromDemo: false };
    } catch {
      return { data: SAMPLE_CAMPUS_BLOCKS, fromDemo: true };
    }
  },
};
