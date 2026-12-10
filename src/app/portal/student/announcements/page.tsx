'use client';

import React, { useState, useMemo } from 'react';
import { Bell, Filter, Calendar, AlertTriangle, Info } from 'lucide-react';
import { useMockStudentSession } from '@/lib/auth/client-session';
import { MOCK_STUDENTS, MOCK_ANNOUNCEMENTS } from '@/lib/mock-data/mock-portal-data';

export default function StudentAnnouncementsPage() {
  const { session, student } = useMockStudentSession();
  
  const announcements = MOCK_ANNOUNCEMENTS.filter(a => 
    a.is_published && (
      a.audience === 'all_portals' ||
      a.audience === 'students' ||
      a.audience === 'public' ||
      (a.audience === 'batch' && a.class_id === student.class_id && a.batch_id === student.batch_id)
    )
  ).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements.filter(a => {
      const matchesPriority = priorityFilter === 'ALL' || a.priority === priorityFilter;
      const matchesSearch = !q || a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q);
      return matchesPriority && matchesSearch;
    });
  }, [announcements, priorityFilter, search]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-700 border-red-200';
      case 'important': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="h-3.5 w-3.5" />;
      case 'important': return <Info className="h-3.5 w-3.5" />;
      default: return <Bell className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Announcements &amp; Notices</h1>
          <p className="mt-1 text-sm text-slate-600">
            {student.class_name} - Division {student.division} &middot; {student.student_code}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3"><Bell className="h-5 w-5 text-red-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Notices</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">{announcements.length}</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-3"><AlertTriangle className="h-5 w-5 text-amber-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Important/Urgent</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-700">{announcements.filter(a => a.priority !== 'normal').length}</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3"><Calendar className="h-5 w-5 text-blue-700" /></div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">This Month</div>
              <div className="mt-1 text-2xl font-extrabold text-blue-700">{announcements.filter(a => a.created_at.startsWith(new Date().toISOString().slice(0, 7))).length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-semibold text-slate-700">Filter by Priority:</span>
          </div>
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">
            <option value="ALL">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="important">Important</option>
            <option value="normal">Normal</option>
          </select>
          <div className="flex-1 min-w-[200px] ml-auto">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search announcements..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Announcements List */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">No announcements match the selected filters.</p>
            </div>
          ) : (
            filtered.map((ann) => (
              <div key={ann.id} className="p-5 hover:bg-slate-50 transition-colors">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${getPriorityColor(ann.priority)}`}>
                        {getPriorityIcon(ann.priority)}
                        {ann.priority.charAt(0).toUpperCase() + ann.priority.slice(1)}
                      </span>
                      <span className="text-xs text-slate-500">{new Date(ann.created_at).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</span>
                      {ann.class_id && (
                        <span className="text-xs text-slate-500 ml-2">&middot; Class: {ann.class_id}</span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg mb-1">{ann.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{ann.content}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${getPriorityColor(ann.priority)}`}>
                      {getPriorityIcon(ann.priority)}
                      {ann.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}