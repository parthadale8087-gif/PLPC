'use client';

import React from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { downloadCsvFile, downloadTableReportPdf } from '@/lib/exports/csv-pdf';
import { FEE_STATUS_LABELS, formatINR } from '@/lib/domain/fees';
import { calculateAttendanceStats } from '@/lib/domain/attendance';
import type {
  AdmissionApplicationRecord,
  AttendanceStatus,
  BatchRecord,
  ClassRecord,
  StudentFeeRecord,
  StudentRecord,
} from '@/types/database';

interface AdminReportsClientProps {
  admissions: AdmissionApplicationRecord[];
  students: StudentRecord[];
  classes: ClassRecord[];
  batches: BatchRecord[];
  studentFees: Array<
    StudentFeeRecord & {
      students?: { student_code: string; full_name: string };
    }
  >;
  attendanceRecords: Array<{
    student_id: string;
    status: AttendanceStatus;
  }>;
}

export function AdminReportsClient({
  admissions,
  students,
  classes,
  batches,
  studentFees,
  attendanceRecords,
}: AdminReportsClientProps) {
  function handleExportAdmissionsCsv() {
    downloadCsvFile(
      'PLPC_Admissions_Report.csv',
      ['Ref #', 'Applicant', 'Mobile', 'Parent', 'Class', 'Preferred Batch', 'Status', 'Applied On'],
      admissions.map((a) => [
        a.application_number ?? a.id,
        a.student_full_name,
        a.mobile,
        a.parent_name,
        a.class_standard,
        a.preferred_batch,
        a.status,
        a.created_at.slice(0, 10),
      ])
    );
  }

  function handleExportFeesPdf() {
    downloadTableReportPdf({
      filename: 'PLPC_Financial_Summary_Report.pdf',
      title: 'Institute Fee Collection Summary',
      subtitle: `Generated ${new Date().toLocaleDateString('en-IN')}`,
      headers: ['Student ID', 'Name', 'Total', 'Concession', 'Verified Paid', 'Remaining', 'Status'],
      rows: studentFees.map((sf) => [
        sf.students?.student_code ?? '',
        sf.students?.full_name ?? '',
        formatINR(sf.total_fees),
        formatINR(sf.approved_adjustments),
        formatINR(sf.verified_payments),
        formatINR(sf.remaining_fees),
        FEE_STATUS_LABELS[sf.status].label,
      ]),
    });
  }

  function handleExportAttendancePdf() {
    downloadTableReportPdf({
      filename: 'PLPC_Attendance_Summary_Report.pdf',
      title: 'Institute Attendance Summary',
      subtitle: `Generated ${new Date().toLocaleDateString('en-IN')}`,
      headers: ['Student ID', 'Name', 'Class', 'Batch', 'Held', 'Attended', 'Percentage'],
      rows: students.map((s) => {
        const recs = attendanceRecords.filter((r) => r.student_id === s.id);
        const st = calculateAttendanceStats(recs.map((r) => r.status));
        return [
          s.student_code,
          s.full_name,
          classes.find((c) => c.id === s.class_id)?.name ?? '',
          batches.find((b) => b.id === s.batch_id)?.name ?? '',
          st.totalClassesHeld,
          st.classesAttended,
          `${st.attendancePercentage}%`,
        ];
      }),
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Reports & Exports Center</h1>
        <p className="mt-1 text-sm text-slate-600">
          Download structured CSV spreadsheets and formatted PDF institutional reports.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">Admissions Pipeline Report</h2>
          <p className="text-xs text-slate-600">
            Includes {admissions.length} admission applications (Pending, Approved, Rejected).
          </p>
          <button
            type="button"
            onClick={handleExportAdmissionsCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" /> Download CSV
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">Fee Ledger & Dues Report</h2>
          <p className="text-xs text-slate-600">
            Verified payments, concessions, remaining fees, and overdue status across{' '}
            {studentFees.length} student ledgers.
          </p>
          <button
            type="button"
            onClick={handleExportFeesPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Download PDF
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-bold text-slate-900">Student Attendance Report</h2>
          <p className="text-xs text-slate-600">
            Calculated live from recorded classroom sessions across {students.length} enrolled
            students.
          </p>
          <button
            type="button"
            onClick={handleExportAttendancePdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-bold text-white hover:bg-red-800 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}
