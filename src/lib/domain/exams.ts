import type { ExamResultRecord } from '@/types/database';

export function percentageOf(obtained: number, max: number): number {
  if (!max || max <= 0) return 0;
  return Math.round((obtained / max) * 1000) / 10;
}

export interface ExamTrendPoint {
  examName: string;
  examDate: string;
  percentage: number;
  obtainedTotal: number;
  maxTotal: number;
  subjectCount: number;
}

export interface ExamSummary {
  totalPapers: number;
  averagePercentage: number;
  bestPercentage: number;
  latestResult: ExamResultRecord | null;
  latestExamName: string | null;
  latestExamDate: string | null;
  previousExamPercentage: number | null;
  latestExamPercentage: number | null;
  improvement: number | null;
}

export function sortResultsNewestFirst(results: ExamResultRecord[]): ExamResultRecord[] {
  return [...results].sort((a, b) => {
    const dateCompare = b.exam_date.localeCompare(a.exam_date);
    if (dateCompare !== 0) return dateCompare;
    return (b.created_at ?? '').localeCompare(a.created_at ?? '');
  });
}

export function buildExamTrend(results: ExamResultRecord[]): ExamTrendPoint[] {
  const groups = new Map<string, ExamTrendPoint>();

  for (const result of results) {
    const key = `${result.exam_name}__${result.exam_date}`;
    const percentage = percentageOf(result.obtained_marks, result.max_marks);
    const existing = groups.get(key);

    if (existing) {
      existing.obtainedTotal += Number(result.obtained_marks);
      existing.maxTotal += Number(result.max_marks);
      existing.subjectCount += 1;
      existing.percentage = percentageOf(existing.obtainedTotal, existing.maxTotal);
    } else {
      groups.set(key, {
        examName: result.exam_name,
        examDate: result.exam_date,
        percentage,
        obtainedTotal: Number(result.obtained_marks),
        maxTotal: Number(result.max_marks),
        subjectCount: 1,
      });
    }
  }

  return Array.from(groups.values()).sort((a, b) => a.examDate.localeCompare(b.examDate));
}

export function buildSubjectBreakdown(results: ExamResultRecord[]) {
  const bySubject = new Map<
    string,
    { subjectId: string; subjectName: string; obtained: number; max: number; papers: number }
  >();

  for (const result of results) {
    const name =
      result.subject_name ??
      (result as { subjects?: { name?: string } }).subjects?.name ??
      'Subject';
    const existing = bySubject.get(result.subject_id);

    if (existing) {
      existing.obtained += Number(result.obtained_marks);
      existing.max += Number(result.max_marks);
      existing.papers += 1;
    } else {
      bySubject.set(result.subject_id, {
        subjectId: result.subject_id,
        subjectName: name,
        obtained: Number(result.obtained_marks),
        max: Number(result.max_marks),
        papers: 1,
      });
    }
  }

  return Array.from(bySubject.values())
    .map((entry) => ({
      ...entry,
      percentage: percentageOf(entry.obtained, entry.max),
    }))
    .sort((a, b) => a.subjectName.localeCompare(b.subjectName));
}

export function computeExamSummary(results: ExamResultRecord[]): ExamSummary {
  if (results.length === 0) {
    return {
      totalPapers: 0,
      averagePercentage: 0,
      bestPercentage: 0,
      latestResult: null,
      latestExamName: null,
      latestExamDate: null,
      previousExamPercentage: null,
      latestExamPercentage: null,
      improvement: null,
    };
  }

  const sorted = sortResultsNewestFirst(results);
  const trend = buildExamTrend(results);
  const latest = sorted[0];

  let obtainedTotal = 0;
  let maxTotal = 0;
  let best = 0;

  for (const result of results) {
    obtainedTotal += Number(result.obtained_marks);
    maxTotal += Number(result.max_marks);
    const pct = percentageOf(result.obtained_marks, result.max_marks);
    if (pct > best) best = pct;
  }

  const latestPoint = trend[trend.length - 1] ?? null;
  const previousPoint = trend.length > 1 ? trend[trend.length - 2] : null;

  return {
    totalPapers: results.length,
    averagePercentage: percentageOf(obtainedTotal, maxTotal),
    bestPercentage: best,
    latestResult: latest,
    latestExamName: latestPoint?.examName ?? latest.exam_name,
    latestExamDate: latestPoint?.examDate ?? latest.exam_date,
    latestExamPercentage: latestPoint?.percentage ?? null,
    previousExamPercentage: previousPoint?.percentage ?? null,
    improvement:
      latestPoint && previousPoint
        ? Math.round((latestPoint.percentage - previousPoint.percentage) * 10) / 10
        : null,
  };
}
