import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CLAIMS,
  INITIAL_FOUND_ITEMS,
  INITIAL_LOST_REPORTS,
  INITIAL_NOTIFICATIONS,
  SAMPLE_CAMPUS_BLOCKS,
} from '../services/mockData';
import type {
  CampusBlock,
  Claim,
  FoundItem,
  FoundItemStatus,
  LostReport,
  NotificationItem,
  PublicFoundItem,
  UserRole,
} from '../types';
import { sanitizePublicItem } from '../utils/verification';
import { apiClient } from '../services/api';
import { useAuth } from './AuthContext';

interface AppDataContextValue {
  isDemoData: boolean;
  campusBlocks: CampusBlock[];
  /** Admin-only items including secret verification answers */
  adminItems: FoundItem[];
  /** Public-safe items with secretAnswer strictly removed */
  publicItems: PublicFoundItem[];
  lostReports: LostReport[];
  claims: Claim[];
  notifications: NotificationItem[];

  addFoundItem: (item: Omit<FoundItem, 'id' | 'createdAt'>) => FoundItem;
  updateFoundItem: (id: string, patch: Partial<FoundItem>) => void;
  updateItemStatus: (id: string, status: FoundItemStatus) => void;
  deleteFoundItem: (id: string) => void;

  addLostReport: (report: Omit<LostReport, 'id' | 'createdAt' | 'status'>) => LostReport;
  deleteLostReport: (id: string) => void;

  submitClaim: (payload: {
    itemId: string;
    studentId: string;
    studentName: string;
    studentUsername: string;
    submittedAnswer: string;
  }) => Claim | null;
  withdrawClaim: (claimId: string) => void;
  reviewClaim: (
    claimId: string,
    decision: 'Approved' | 'Rejected',
    decisionNote: string
  ) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: UserRole, userId?: string) => void;
  resetDemoData: () => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

const STORAGE_PREFIX = 'foundit_state_v1_';
const DEMO_MODIFIED_KEY = `${STORAGE_PREFIX}demo_modified`;

function loadStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isDemoMode } = useAuth();
  const [adminItems, setAdminItems] = useState<FoundItem[]>(() =>
    loadStored('items', INITIAL_FOUND_ITEMS)
  );
  const [lostReports, setLostReports] = useState<LostReport[]>(() =>
    loadStored('reports', INITIAL_LOST_REPORTS)
  );
  const [claims, setClaims] = useState<Claim[]>(() => loadStored('claims', INITIAL_CLAIMS));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadStored('notifications', INITIAL_NOTIFICATIONS)
  );

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}items`, JSON.stringify(adminItems));
  }, [adminItems]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}reports`, JSON.stringify(lostReports));
  }, [lostReports]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}claims`, JSON.stringify(claims));
  }, [claims]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}notifications`, JSON.stringify(notifications));
  }, [notifications]);

  const [campusBlocksRemote, setCampusBlocksRemote] = useState<CampusBlock[]>(SAMPLE_CAMPUS_BLOCKS);

  useEffect(() => {
    let active = true;
    const unwrap = (value: any) => Array.isArray(value) ? value : value?.results ?? [];
    const loadRemoteData = async () => {
      if (isAuthenticated && !isDemoMode && typeof window !== 'undefined') {
        localStorage.removeItem(DEMO_MODIFIED_KEY);
      }
      try {
        const response = await apiClient.get('/api/items/');
        const remoteItems = unwrap(response.data) as FoundItem[];
        const hasDemoEdits =
          typeof window !== 'undefined' && localStorage.getItem(DEMO_MODIFIED_KEY) === '1';
        if (active && ((!isDemoMode && isAuthenticated) || (!hasDemoEdits && remoteItems.length > 0))) {
          setAdminItems(remoteItems);
        }
      } catch { /* Keep local demo data while the API is unavailable. */ }
      if (!isAuthenticated || isDemoMode) return;
      const requests = await Promise.allSettled([
        apiClient.get('/api/lost-reports/'), apiClient.get('/api/claims/'),
        apiClient.get('/api/notifications/'), apiClient.get('/api/blocks/'),
      ]);
      if (!active) return;
      if (requests[0].status === 'fulfilled') setLostReports(unwrap(requests[0].value.data));
      if (requests[1].status === 'fulfilled') setClaims(unwrap(requests[1].value.data));
      if (requests[2].status === 'fulfilled') setNotifications(unwrap(requests[2].value.data));
      if (requests[3].status === 'fulfilled' && unwrap(requests[3].value.data).length) setCampusBlocksRemote(unwrap(requests[3].value.data));
    };
    loadRemoteData();
    return () => { active = false; };
  }, [isAuthenticated, isDemoMode]);
  const publicItems: PublicFoundItem[] = adminItems.map(sanitizePublicItem);

  const pushNotification = (notif: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => {
    const entry: NotificationItem = {
      ...notif,
      id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [entry, ...prev]);
  };

  const addFoundItem = (itemData: Omit<FoundItem, 'id' | 'createdAt'>): FoundItem => {
    const nextNum = 1043 + adminItems.length;
    const created: FoundItem = {
      ...itemData,
      id: `FI-${nextNum}`,
      createdAt: new Date().toISOString(),
    };
    setAdminItems((prev) => [created, ...prev]);
    if (!isDemoMode) {
      apiClient
        .post('/api/items/', itemData)
        .then(({ data }) =>
          setAdminItems((prev) => prev.map((item) => (item.id === created.id ? data : item)))
        )
        .catch((err) => {
          console.error('Failed to save item to backend:', err);
        });
    } else if (typeof window !== 'undefined') {
      localStorage.setItem(DEMO_MODIFIED_KEY, '1');
    }

    // Check if any active lost report shares category & block to emit a match notification
    const matchedReport = lostReports.find(
      (r) =>
        r.category === created.category &&
        r.campusBlock.toLowerCase() === created.campusBlock.toLowerCase()
    );
    if (matchedReport) {
      pushNotification({
        userId: matchedReport.userId,
        roleTarget: 'student',
        title: 'A potential match has been found',
        message: `${created.name} logged at ${created.campusBlock} aligns with your lost report "${matchedReport.itemName}".`,
        type: 'match',
        linkTo: '/student/matches',
      });
    }

    return created;
  };

  const updateFoundItem = (id: string, patch: Partial<FoundItem>) => {
    if (!isDemoMode) {
      apiClient.patch(`/api/items/${id}/`, patch).catch((err) => {
        console.error('Failed to update item in backend:', err);
      });
    } else if (typeof window !== 'undefined') {
      localStorage.setItem(DEMO_MODIFIED_KEY, '1');
    }
    setAdminItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = patch.status ?? item.status;
        return {
          ...item,
          ...patch,
          returnedDate:
            nextStatus === 'Returned' && !item.returnedDate
              ? new Date().toISOString().slice(0, 10)
              : item.returnedDate,
        };
      })
    );
  };

  const updateItemStatus = (id: string, status: FoundItemStatus) => {
    const target = adminItems.find((i) => i.id === id);
    updateFoundItem(id, { status });

    if (status === 'Returned' && target) {
      const approvedClaim = claims.find((c) => c.itemId === id && c.status === 'Approved');
      if (approvedClaim) {
        pushNotification({
          userId: approvedClaim.studentId,
          roleTarget: 'student',
          title: 'Your item has been marked returned',
          message: `Handover completed for ${target.name} at ${target.campusBlock}.`,
          type: 'returned',
          linkTo: '/student/claims',
        });
      }
    }
  };

  const deleteFoundItem = (id: string) => {
    if (!isDemoMode) {
      apiClient.delete(`/api/items/${id}/`).catch((err) => {
        console.error('Failed to delete item in backend:', err);
      });
    } else if (typeof window !== 'undefined') {
      localStorage.setItem(DEMO_MODIFIED_KEY, '1');
    }
    setAdminItems((prev) => prev.filter((item) => item.id !== id));
  };

  const addLostReport = (
    reportData: Omit<LostReport, 'id' | 'createdAt' | 'status'>
  ): LostReport => {
    const created: LostReport = {
      ...reportData,
      id: `LR-${304 + lostReports.length}`,
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    setLostReports((prev) => [created, ...prev]);
    if (!isDemoMode) apiClient.post('/api/lost-reports/', reportData).then(({data}) => setLostReports(prev => prev.map(report => report.id === created.id ? data : report))).catch(() => {});

    const hasLikelyMatch = adminItems.some(
      (i) =>
        (i.status === 'Available' || i.status === 'Pending Claim') &&
        i.category === created.category &&
        (i.campusBlock === created.campusBlock ||
          i.colour.toLowerCase() === created.colour.toLowerCase())
    );

    if (hasLikelyMatch) {
      pushNotification({
        userId: created.userId,
        roleTarget: 'student',
        title: 'A potential match has been found',
        message: `FoundIt Smart Matching discovered campus items matching your report for "${created.itemName}".`,
        type: 'match',
        linkTo: '/student/matches',
      });
    }

    return created;
  };

  const deleteLostReport = (id: string) => {
    if (!isDemoMode) apiClient.delete(`/api/lost-reports/${id}/`).catch(() => {});
    setLostReports((prev) => prev.filter((r) => r.id !== id));
  };

  const submitClaim = (payload: {
    itemId: string;
    studentId: string;
    studentName: string;
    studentUsername: string;
    submittedAnswer: string;
  }): Claim | null => {
    const target = adminItems.find((i) => i.id === payload.itemId);
    if (!target) return null;

    const now = new Date().toISOString();
    const newClaim: Claim = {
      id: `CLM-${506 + claims.length}`,
      itemId: target.id,
      itemName: target.name,
      itemImage: target.imageUrl,
      itemCategory: target.category,
      campusBlock: target.campusBlock,
      studentId: payload.studentId,
      studentName: payload.studentName,
      studentUsername: payload.studentUsername,
      verificationQuestion: target.verificationQuestion,
      submittedAnswer: payload.submittedAnswer.trim(),
      status: 'Submitted',
      submittedAt: now,
      updatedAt: now,
    };

    setClaims((prev) => [newClaim, ...prev]);
    if (!isDemoMode) apiClient.post('/api/claims/', { itemId: Number(payload.itemId), submittedAnswer: payload.submittedAnswer.trim() }).then(({data}) => setClaims(prev => prev.map(claim => claim.id === newClaim.id ? data : claim))).catch(() => {});
    if (target.status === 'Available') {
      // Backend ClaimViewSet.perform_create updates item status server-side; update local state without a staff-only PATCH.
      setAdminItems((prev) =>
        prev.map((item) => (item.id === target.id ? { ...item, status: 'Pending Claim' } : item))
      );
    }

    pushNotification({
      userId: payload.studentId,
      roleTarget: 'student',
      title: 'Your claim has been submitted',
      message: `Claim ${newClaim.id} for ${target.name} is now under review by ${target.campusBlock} Desk.`,
      type: 'claim_submitted',
      linkTo: '/student/claims',
    });

    pushNotification({
      userId: 'usr-adm-01',
      roleTarget: 'admin',
      title: 'New verification claim submitted',
      message: `${payload.studentName} submitted claim ${newClaim.id} for ${target.name}.`,
      type: 'claim_submitted',
      linkTo: '/admin/claims',
    });

    return newClaim;
  };

  const withdrawClaim = (claimId: string) => {
    if (!isDemoMode) apiClient.post(`/api/claims/${claimId}/withdraw/`).catch(() => {});
    const targetClaim = claims.find((c) => c.id === claimId);
    setClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? {
              ...c,
              status: 'Withdrawn',
              decisionNote: 'Withdrawn by student prior to desk decision.',
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
    if (targetClaim) {
      const otherActiveClaims = claims.some(
        (c) => c.id !== claimId && c.itemId === targetClaim.itemId && c.status === 'Submitted'
      );
      if (!otherActiveClaims) {
        setAdminItems((prev) =>
          prev.map((item) =>
            item.id === targetClaim.itemId ? { ...item, status: 'Available' } : item
          )
        );
      }
    }
  };

  const reviewClaim = (
    claimId: string,
    decision: 'Approved' | 'Rejected',
    decisionNote: string
  ) => {
    const targetClaim = claims.find((c) => c.id === claimId);
    if (!targetClaim) return;
    if (!isDemoMode) apiClient.patch(`/api/claims/${claimId}/`, { status: decision, decisionNote }).catch(() => {});

    const note =
      decisionNote.trim() ||
      (decision === 'Approved'
        ? `Ownership verified. Bring your Student ID to ${targetClaim.campusBlock} Desk for pickup.`
        : 'Submitted verification answer did not match our desk inspection record.');

    setClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? {
              ...c,
              status: decision,
              decisionNote: note,
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );

    if (decision === 'Approved') {
      updateFoundItem(targetClaim.itemId, {
        status: 'Returned',
        returnedDate: new Date().toISOString().slice(0, 10),
      });
      pushNotification({
        userId: targetClaim.studentId,
        roleTarget: 'student',
        title: 'Your claim has been approved',
        message: `Claim ${targetClaim.id} for ${targetClaim.itemName} was approved. ${note}`,
        type: 'claim_approved',
        linkTo: '/student/claims',
      });
    } else {
      const hasOtherSubmitted = claims.some(
        (c) => c.id !== claimId && c.itemId === targetClaim.itemId && c.status === 'Submitted'
      );
      if (!hasOtherSubmitted) {
        updateFoundItem(targetClaim.itemId, { status: 'Available' });
      }
      pushNotification({
        userId: targetClaim.studentId,
        roleTarget: 'student',
        title: 'Claim review update',
        message: `Claim ${targetClaim.id} for ${targetClaim.itemName} was not approved. ${note}`,
        type: 'claim_rejected',
        linkTo: '/student/claims',
      });
    }
  };

  const markNotificationRead = (id: string) => {
    if (!isDemoMode) apiClient.post(`/api/notifications/${id}/read/`).catch(() => {});
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = (role: UserRole, userId?: string) => {
    if (!isDemoMode) apiClient.post('/api/notifications/read_all/').catch(() => {});
    setNotifications((prev) =>
      prev.map((n) =>
        n.roleTarget === role || n.roleTarget === 'all' || (userId && n.userId === userId)
          ? { ...n, read: true }
          : n
      )
    );
  };

  const resetDemoData = () => {
    if (typeof window !== 'undefined') localStorage.removeItem(DEMO_MODIFIED_KEY);
    setAdminItems(INITIAL_FOUND_ITEMS);
    setLostReports(INITIAL_LOST_REPORTS);
    setClaims(INITIAL_CLAIMS);
    setNotifications(INITIAL_NOTIFICATIONS);
  };

  return (
    <AppDataContext.Provider
      value={{
        isDemoData: isDemoMode,
        campusBlocks: campusBlocksRemote,
        adminItems,
        publicItems,
        lostReports,
        claims,
        notifications,
        addFoundItem,
        updateFoundItem,
        updateItemStatus,
        deleteFoundItem,
        addLostReport,
        deleteLostReport,
        submitClaim,
        withdrawClaim,
        reviewClaim,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
