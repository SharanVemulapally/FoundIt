import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  FileCheck2,
  PackageCheck,
  Sparkles,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { NotificationItem } from '../../types';
import { EmptyState } from '../common/EmptyState';

const TYPE_ICONS: Record<NotificationItem['type'], React.ComponentType<{ className?: string }>> = {
  match: Sparkles,
  claim_submitted: FileCheck2,
  claim_approved: CheckCircle2,
  claim_rejected: FileCheck2,
  returned: PackageCheck,
  system: Bell,
};

export function NotificationsView() {
  const { user } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();
  const { addToast } = useToast();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  if (!user) return null;

  const userNotifs = notifications.filter(
    (n) => n.roleTarget === 'all' || n.roleTarget === user.role || n.userId === user.id
  );
  const unreadCount = userNotifs.filter((n) => !n.read).length;
  const displayed = filter === 'unread' ? userNotifs.filter((n) => !n.read) : userNotifs;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Notification Center
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track smart match alerts, claim status updates, and desk handover confirmations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({userNotifs.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filter === 'unread'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => {
                markAllNotificationsRead(user.role, user.id);
                addToast({ type: 'success', title: 'All notifications marked as read' });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <CheckCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Mark all read
            </button>
          )}
        </div>
      </div>

      {displayed.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}
          description={
            filter === 'unread'
              ? 'There are no unread notifications in your inbox.'
              : 'Updates on potential matches, claims, and returned items will appear here.'
          }
          actionLabel={filter === 'unread' ? 'View all history' : undefined}
          onAction={filter === 'unread' ? () => setFilter('all') : undefined}
        />
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {displayed.map((notif) => {
            const Icon = TYPE_ICONS[notif.type] || Bell;
            return (
              <div
                key={notif.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 transition-colors ${
                  notif.read
                    ? 'bg-white dark:bg-slate-900'
                    : 'bg-blue-50/40 dark:bg-blue-950/20'
                }`}
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 text-blue-600 dark:text-blue-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {notif.title}
                      </h2>
                      <span className="text-xs text-slate-400 font-mono tabular-nums">
                        ·{' '}
                        {new Date(notif.createdAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {!notif.read && (
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                          · Unread
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {notif.message}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 sm:pl-4">
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(notif.id)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      Mark as read
                    </button>
                  )}
                  {notif.linkTo && (
                    <Link
                      to={notif.linkTo}
                      onClick={() => markNotificationRead(notif.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white px-3.5 py-1.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors whitespace-nowrap"
                    >
                      View
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
