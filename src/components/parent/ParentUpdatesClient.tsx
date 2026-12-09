'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CalendarCheck,
  CheckCheck,
  ClipboardList,
  FileText,
  Megaphone,
} from 'lucide-react';
import type { NotificationCategory, PortalNotification } from '@/types/database';

interface ParentUpdatesClientProps {
  notifications: PortalNotification[];
  initialReadKeys: string[];
  mode: 'live' | 'preview';
}

const PREVIEW_READ_KEY = 'plpc_parent_read_notifications';

const CATEGORY_CONFIG: Record<
  NotificationCategory,
  { label: string; icon: React.ComponentType<{ className?: string }>; className: string }
> = {
  attendance: {
    label: 'Attendance',
    icon: CalendarCheck,
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  result: {
    label: 'Results',
    icon: ClipboardList,
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  paper: {
    label: 'Test Paper',
    icon: FileText,
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  announcement: {
    label: 'Notice',
    icon: Megaphone,
    className: 'border-red-200 bg-red-50 text-red-700',
  },
};

export function ParentUpdatesClient({
  notifications,
  initialReadKeys,
  mode,
}: ParentUpdatesClientProps) {
  const [readKeys, setReadKeys] = useState<Set<string>>(new Set(initialReadKeys));
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [saving, setSaving] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- Merge preview read-state from localStorage after hydration. */
  useEffect(() => {
    if (mode !== 'preview') return;
    try {
      const stored = window.localStorage.getItem(PREVIEW_READ_KEY);
      if (!stored) return;
      const parsed = JSON.parse(stored) as string[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setReadKeys((current) => new Set([...current, ...parsed]));
      }
    } catch {
      // Ignore corrupt local state.
    }
  }, [mode]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readKeys.has(n.key)).length,
    [notifications, readKeys]
  );

  const visible = useMemo(
    () => (filter === 'unread' ? notifications.filter((n) => !readKeys.has(n.key)) : notifications),
    [notifications, readKeys, filter]
  );

  async function persistRead(keys: string[]) {
    if (keys.length === 0) return;
    setReadKeys((current) => new Set([...current, ...keys]));

    if (mode === 'preview') {
      try {
        const stored = window.localStorage.getItem(PREVIEW_READ_KEY);
        const existing = stored ? (JSON.parse(stored) as string[]) : [];
        window.localStorage.setItem(
          PREVIEW_READ_KEY,
          JSON.stringify(Array.from(new Set([...existing, ...keys])))
        );
      } catch {
        // Non-critical in preview mode.
      }
      return;
    }

    setSaving(true);
    try {
      await fetch('/api/parent/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keys }),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Important Updates</h1>
          <p className="mt-1 text-sm text-slate-600">
            Academic notices, published results, attendance updates, and new test papers for your
            child.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-bold text-red-700">
            {unreadCount} unread
          </span>
          <button
            type="button"
            onClick={() => persistRead(notifications.map((n) => n.key))}
            disabled={unreadCount === 0 || saving}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all as read
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            filter === 'all' ? 'bg-slate-900 text-white' : 'border border-slate-300 bg-white text-slate-700'
          }`}
        >
          All Updates
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            filter === 'unread'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-300 bg-white text-slate-700'
          }`}
        >
          Unread Only
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          {filter === 'unread' ? 'You are all caught up — no unread updates.' : 'No updates yet.'}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((item) => {
            const cfg = CATEGORY_CONFIG[item.category];
            const Icon = cfg.icon;
            const isUnread = !readKeys.has(item.key);

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => persistRead([item.key])}
                className={`block rounded-xl border p-4 transition-colors ${
                  isUnread
                    ? 'border-red-200 bg-white shadow-xs hover:border-red-300'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${cfg.className}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cfg.className}`}
                      >
                        {cfg.label}
                      </span>
                      {isUnread && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-red-700">
                          <Bell className="h-3 w-3" /> New
                        </span>
                      )}
                      <span className="text-[10px] text-slate-500">
                        {new Date(item.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-slate-900">{item.title}</div>
                    <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{item.content}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
