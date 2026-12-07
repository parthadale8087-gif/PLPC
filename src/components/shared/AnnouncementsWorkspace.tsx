'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Bell, Loader2, Megaphone, Trash2 } from 'lucide-react';
import type { AnnouncementRecord, BatchRecord, ClassRecord } from '@/types/database';

interface AnnouncementsWorkspaceProps {
  role: 'admin' | 'teacher';
  mode: 'live' | 'preview';
  announcements: AnnouncementRecord[];
  classes: ClassRecord[];
  batches: BatchRecord[];
  teacherBatchIds?: string[];
}

export function AnnouncementsWorkspace({
  role,
  mode,
  announcements,
  classes,
  batches,
  teacherBatchIds = [],
}: AnnouncementsWorkspaceProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState(role === 'admin' ? 'all_portals' : 'batch');
  const [priority, setPriority] = useState('normal');
  const [batchId, setBatchId] = useState(teacherBatchIds[0] ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const permittedBatches =
    role === 'teacher' ? batches.filter((b) => teacherBatchIds.includes(b.id)) : batches;

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'preview') {
      setError('Publishing announcements requires Supabase Cloud connection.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const selectedBatch = batches.find((b) => b.id === batchId);
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          audience,
          priority,
          batchId: audience === 'batch' && batchId ? batchId : null,
          classId: audience === 'batch' && selectedBatch ? selectedBatch.class_id : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not publish announcement.');
        return;
      }

      setTitle('');
      setContent('');
      router.refresh();
    } catch {
      setError('Network error while publishing.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (mode === 'preview') return;
    const res = await fetch(`/api/announcements?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Announcements & Circulars</h1>
        <p className="mt-1 text-sm text-slate-600">
          {role === 'admin'
            ? 'Publish notices for the public homepage, students, teachers, or specific batches.'
            : 'Publish permitted classroom updates and test announcements for your assigned batches.'}
        </p>
      </div>

      <form
        onSubmit={handlePublish}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="font-bold text-slate-900 flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-red-700" />
          Publish New Announcement
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Headline *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Major Test Series Schedule — Sunday 8:00 AM"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="normal">Normal</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Audience
            </label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {role === 'admin' && <option value="public">Public Homepage + All</option>}
              {role === 'admin' && <option value="all_portals">All Portals (Students & Teachers)</option>}
              <option value="students">All Students</option>
              {role === 'admin' && <option value="teachers">All Teachers</option>}
              <option value="batch">Specific Batch</option>
            </select>
          </div>

          {audience === 'batch' && (
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Target Batch
              </label>
              <select
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {permittedBatches.map((b) => {
                  const clsName = classes.find((c) => c.id === b.class_id)?.name ?? '';
                  return (
                    <option key={b.id} value={b.id}>
                      {clsName} · {b.name}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Message Content *
            </label>
            <textarea
              required
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the full circular or instructions..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Publish Notice
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {announcements.map((ann) => (
          <div
            key={ann.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex items-start justify-between gap-4"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <Bell className="h-3.5 w-3.5 text-red-700" />
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                  {ann.audience.replace('_', ' ')}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    ann.priority === 'urgent'
                      ? 'bg-red-100 text-red-800'
                      : ann.priority === 'important'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {ann.priority}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(ann.created_at).toLocaleDateString('en-IN')}
                </span>
              </div>
              <h3 className="font-bold text-slate-900">{ann.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{ann.content}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(ann.id)}
              disabled={mode === 'preview'}
              className="rounded-md border border-red-200 p-2 text-red-700 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
              aria-label="Delete Announcement"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
