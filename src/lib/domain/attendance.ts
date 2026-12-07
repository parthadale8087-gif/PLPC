import type { AttendanceStatus } from '@/types/database';

export interface AttendanceStats {
  totalClassesHeld: number;
  classesAttended: number;
  classesMissed: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  onLeaveCount: number;
  attendancePercentage: number;
}

export interface AttendanceSessionItem {
  id: string;
  session_date: string;
  subject_id: string;
  subject_name: string;
  topic: string | null;
  status: AttendanceStatus;
  remarks: string | null;
}

export function isAttendedStatus(status: AttendanceStatus): boolean {
  return status === 'present' || status === 'late';
}

export function calculateAttendanceStats(statuses: AttendanceStatus[]): AttendanceStats {
  let presentCount = 0;
  let lateCount = 0;
  let absentCount = 0;
  let onLeaveCount = 0;

  for (const status of statuses) {
    if (status === 'present') presentCount += 1;
    else if (status === 'late') lateCount += 1;
    else if (status === 'absent') absentCount += 1;
    else if (status === 'on_leave') onLeaveCount += 1;
  }

  const totalClassesHeld = statuses.length;
  const classesAttended = presentCount + lateCount;
  const classesMissed = absentCount + onLeaveCount;
  const attendancePercentage =
    totalClassesHeld > 0 ? Math.round((classesAttended / totalClassesHeld) * 1000) / 10 : 0;

  return {
    totalClassesHeld,
    classesAttended,
    classesMissed,
    presentCount,
    lateCount,
    absentCount,
    onLeaveCount,
    attendancePercentage,
  };
}

export function buildSubjectBreakdown(items: AttendanceSessionItem[]) {
  const bySubject = new Map<string, { subjectName: string; statuses: AttendanceStatus[] }>();

  for (const item of items) {
    const existing = bySubject.get(item.subject_id);
    if (existing) {
      existing.statuses.push(item.status);
    } else {
      bySubject.set(item.subject_id, {
        subjectName: item.subject_name,
        statuses: [item.status],
      });
    }
  }

  return Array.from(bySubject.entries()).map(([subjectId, entry]) => ({
    subjectId,
    subjectName: entry.subjectName,
    ...calculateAttendanceStats(entry.statuses),
  }));
}

export interface CalendarCell {
  dateISO: string | null;
  dayNumber: number | null;
  entries: AttendanceSessionItem[];
}

export function buildMonthlyCalendarGrid(
  year: number,
  monthZeroIndexed: number,
  items: AttendanceSessionItem[]
): CalendarCell[] {
  const firstDay = new Date(year, monthZeroIndexed, 1);
  const daysInMonth = new Date(year, monthZeroIndexed + 1, 0).getDate();
  const leadingBlanks = firstDay.getDay(); // 0 (Sun) - 6 (Sat)

  const byDate = new Map<string, AttendanceSessionItem[]>();
  for (const item of items) {
    const list = byDate.get(item.session_date) ?? [];
    list.push(item);
    byDate.set(item.session_date, list);
  }

  const cells: CalendarCell[] = [];
  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push({ dateISO: null, dayNumber: null, entries: [] });
  }

  const monthStr = String(monthZeroIndexed + 1).padStart(2, '0');
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateISO = `${year}-${monthStr}-${String(day).padStart(2, '0')}`;
    cells.push({
      dateISO,
      dayNumber: day,
      entries: byDate.get(dateISO) ?? [],
    });
  }

  return cells;
}

export const ATTENDANCE_STATUS_CONFIG: Record<
  AttendanceStatus,
  { label: string; short: string; badgeClass: string; dotClass: string }
> = {
  present: {
    label: 'Present',
    short: 'P',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
  absent: {
    label: 'Absent',
    short: 'A',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-600',
  },
  late: {
    label: 'Late',
    short: 'L',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  on_leave: {
    label: 'On Leave',
    short: 'OL',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-600',
  },
};
