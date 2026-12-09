'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, Calendar, ExternalLink, Clock, AlertCircle, FileText, Users } from 'lucide-react';
import type { AnnouncementRecord } from '@/types/database';

interface NoticesAnnouncementsProps {
  announcements: AnnouncementRecord[];
}

const priorityConfig = {
  urgent: { label: 'URGENT', className: 'bg-red-100 text-red-800 border-red-200', icon: AlertCircle, iconColor: 'text-red-600' },
  important: { label: 'IMPORTANT', className: 'bg-amber-100 text-amber-900 border-amber-200', icon: Bell, iconColor: 'text-amber-600' },
  normal: { label: 'NOTICE', className: 'bg-slate-100 text-slate-700 border-slate-200', icon: FileText, iconColor: 'text-slate-600' },
};

const audienceLabels: Record<string, string> = {
  public: 'Public',
  all_portals: 'All Portals',
  students: 'Students Only',
  teachers: 'Faculty Only',
  batch: 'Specific Batch',
};

function EmptyState() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-12 sm:p-16 text-center">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 mb-6">
        <Bell className="h-8 w-8 text-slate-400" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">No Announcements Yet</h3>
      <p className="text-slate-600 mb-6 max-w-md mx-auto">
        The administration hasn&apos;t posted any public notices. Check back soon for updates on
        admissions, exams, and events.
      </p>
      <div className="flex items-center justify-center gap-4 text-sm text-slate-500">
        <span className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4" />
          Updated daily
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4" />
          Real-time sync
        </span>
      </div>
    </div>
  );
}

function AnnouncementsGrid({ announcements }: { announcements: AnnouncementRecord[] }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {announcements.map((ann, i) => {
        const config = priorityConfig[ann.priority as keyof typeof priorityConfig] || priorityConfig.normal;
        const PriorityIcon = config.icon;
        return (
          <article 
            key={ann.id} 
            className="group relative rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-red-100/50 to-transparent rounded-tr-2xl rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Header with Priority & Date */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <PriorityIcon className={`h-4 w-4 ${config.iconColor}`} />
                <span className={`inline-flex px-2.5 py-0.5 rounded text-[11px] font-bold uppercase border ${config.className}`}>
                  {config.label}
                </span>
              </div>
              <span className="flex-shrink-0 text-xs text-slate-500 whitespace-nowrap">
                {new Date(ann.created_at).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>

            {/* Audience Badge */}
            <div className="mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600">
                <Users className="h-3 w-3" />
                {audienceLabels[ann.audience] || ann.audience}
              </span>
            </div>

            {/* Title */}
            <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-red-700 transition-colors">
              {ann.title}
            </h3>

            {/* Content */}
            <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-3">
              {ann.content}
            </p>

            {/* Expiry & Action */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              {ann.expires_at && (
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  Expires: {new Date(ann.expires_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              )}
              <Link
                href={`/notices/${ann.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 hover:text-red-800 transition-colors"
              >
                Read More
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function QuickLinksSection() {
  return (
    <div className="mt-16 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 p-8 sm:p-10 text-white relative overflow-hidden">
      <div 
        className="absolute inset-0 opacity-50" 
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 36v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 6V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px',
        }} 
      />
      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold mb-2">Stay Updated Instantly</h3>
          <p className="text-slate-300">Get important notifications directly on your preferred channel</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => window.open('https://wa.me/919921750166', '_blank')}
            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 transition-colors"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.454.13-.606.149-.15.298-.3.446-.5.605-.149.149-.1.298-.198.446-.098.15-.051.199-.2.1-.25-.099-1.438-.894-1.744-1.07-.247-.15-2.715-1.33-2.765-2.19-.048-.887.293-1.955.877-2.587.568-.617 1.202-1.034 1.842-1.22.639-.185 1.362-.212 2.09-.195.727.017 1.48.052 2.128.223.905.24 1.865.887 2.47 1.784.605.896.797 1.862.793 1.947-.003.1-.2.172-.402.348-.202.176-.47.48-.548.547-.078.067-.175.1-.3.125-.148.033-.347-.05-.548-.3-.2-.25-.59-.897-.968-1.44-.38-.537-.565-.952-.574-1.013-.01-.066-.12-.047-.173.066-.052.113-.198.34-.318.54-.12.2-.26.404-.293.449-.15.198-.626.757-.968 1.477-.342.72-.378.77-.378 1.268 0 .49.08.95.263 1.248.203.33.48.648.862.97.415.355.845.69 1.15.987.304.297.535.5.693.564.146.058.26.077.402.036.133-.04.297-.158.413-.334.117-.176.197-.44.16-.605-.036-.158-.302-.455-.55-.927-.145-.27-.29-.585-.363-.824-.074-.24-.105-.442-.12-.526-.015-.085-.01-.15.015-.216.025-.066.145-.13.263-.26.118-.13.19-.276.213-.434.023-.158-.032-.338-.172-.52-.14-.18-.5-.558-.96-.916z" />
            </svg>
            WhatsApp Channel
          </button>
          <Link
            href="/login/parent"
            className="inline-flex items-center gap-2 rounded-lg border-2 border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            <Bell className="h-5 w-5" />
            Parent Portal
          </Link>
          <a
            href="/notices"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 transition-colors"
          >
            <FileText className="h-5 w-5" />
            All Notices Archive
          </a>
        </div>
      </div>
    </div>
  );
}

export function NoticesAnnouncements({ announcements }: NoticesAnnouncementsProps) {
  const latestAnnouncements = announcements.slice(0, 6);
  const hasMore = announcements.length > 6;

  return (
    <section id="announcements" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 mb-4">
              <Bell className="h-4 w-4" />
              Institute Notice Board
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-2">
              Latest Announcements &{' '}
              <span className="text-red-700">Circulars</span>
            </h2>
            <p className="text-slate-600">Important updates for students, parents, and faculty</p>
          </div>
          {hasMore && (
            <Link
              href="/notices"
              className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-6 py-3 text-sm font-semibold text-white hover:bg-red-800 hover:shadow-lg transition-all shadow-sm self-end"
            >
              View All Notices
              <ExternalLink className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Announcements Content */}
        {announcements.length === 0 ? <EmptyState /> : <AnnouncementsGrid announcements={latestAnnouncements} />}

        {/* Quick Links */}
        <QuickLinksSection />
      </div>
    </section>
  );
}