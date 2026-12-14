import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, CheckCircle2, FileCheck2, PackageCheck, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import type { NotificationItem } from '../../types';
import { EASE_OUT_EXPO } from '../common/MotionPrimitives';

const TYPE_ICONS: Record<NotificationItem['type'], React.ComponentType<{ className?: string }>> = {
  match: Sparkles,
  claim_submitted: FileCheck2,
  claim_approved: CheckCircle2,
  claim_rejected: FileCheck2,
  returned: PackageCheck,
  system: Bell,
};

export function NotificationDropdown() {
  const { user } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const userNotifs = notifications.filter(
    (n) =>
      n.roleTarget === 'all' ||
      (user && (n.roleTarget === user.role || n.userId === user.id))
  );
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!user) return null;
  const allNotifsPath = user.role === 'admin' ? '/admin/notifications' : '/student/notifications';

  return (
    <div ref={containerRef} className="relative">
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              key={unreadCount}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
              className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 font-mono text-[10px] font-semibold text-white tabular-nums"
            >
              {unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="absolute right-0 mt-2 w-80 sm:w-96 origin-top-right rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-50 overflow-hidden"
          >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-4 py-3">
            <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Notifications
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllNotificationsRead(user.role, user.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {userNotifs.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No notifications yet.
              </p>
            ) : (
              userNotifs.slice(0, 6).map((item) => {
                const Icon = TYPE_ICONS[item.type] || Bell;
                return (
                  <div
                    key={item.id}
                    className={`flex gap-3 px-4 py-3.5 transition-colors ${
                      item.read
                        ? 'bg-white dark:bg-slate-900'
                        : 'bg-blue-50/50 dark:bg-blue-950/25'
                    }`}
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                        {!item.read && (
                          <button
                            type="button"
                            onClick={() => markNotificationRead(item.id)}
                            className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {item.message}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono tabular-nums">
                          {new Date(item.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        {item.linkTo && (
                          <Link
                            to={item.linkTo}
                            onClick={() => {
                              markNotificationRead(item.id);
                              setOpen(false);
                            }}
                            className="font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600"
                          >
                            Open
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 px-4 py-2.5 text-center">
            <Link
              to={allNotifsPath}
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View full notification history
            </Link>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
