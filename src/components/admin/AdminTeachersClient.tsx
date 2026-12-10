'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Copy,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
  UserCheck,
  UserPlus,
  X,
  Printer,
  Download,
  Building2,
  Award,
} from 'lucide-react';
import type {
  BatchRecord,
  ClassRecord,
  SubjectRecord,
  TeacherAssignmentRecord,
  TeacherRecord,
} from '@/types/database';
import { MOCK_TEACHERS, MOCK_CLASSES, MOCK_BATCHES, MOCK_SUBJECTS, getNextTeacherCode } from '@/lib/mock-data/mock-portal-data';

interface TeacherWithAssignments extends TeacherRecord {
  class_id?: string;
  class_name?: string;
  division?: string;
  batch_id?: string;
  batch_name?: string;
  subject_id?: string;
  subject_name?: string;
  teacher_assignments?: Array<
    TeacherAssignmentRecord & {
      classes?: { name?: string };
      batches?: { name?: string };
      subjects?: { name?: string };
    }
  >;
  assignments?: Array<
    TeacherAssignmentRecord & {
      classes?: { name?: string };
      batches?: { name?: string };
      subjects?: { name?: string };
    }
  >;
}

interface AdminTeachersClientProps {
  mode: 'live' | 'preview';
  teachers: TeacherWithAssignments[];
  classes: ClassRecord[];
  batches: BatchRecord[];
  subjects: SubjectRecord[];
}

interface AssignmentDraft {
  classId: string;
  batchId: string;
  subjectId: string;
}

export function AdminTeachersClient({
  mode,
  teachers: initialTeachers,
  classes,
  batches,
  subjects,
}: AdminTeachersClientProps) {
  const router = useRouter();
  const [showAddForm, setShowAddForm] = useState(false);
  const [teachers, setTeachers] = useState<TeacherWithAssignments[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('plpc_mock_teachers');
      if (saved) {
        try { return JSON.parse(saved); } catch { return initialTeachers; }
      }
    }
    return initialTeachers;
  });

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('plpc_mock_teachers', JSON.stringify(teachers));
    }
  }, [teachers]);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [teacherCode, setTeacherCode] = useState('');
  const [qualification, setQualification] = useState('');
  const [password, setPassword] = useState('');
  const [assignments, setAssignments] = useState<AssignmentDraft[]>([
    { classId: classes[0]?.id ?? '', batchId: '', subjectId: subjects[0]?.id ?? '' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{
    fullName: string;
    teacherCode: string;
    temporaryPassword: string;
    dispatchSummary: string;
  } | null>(null);

  function addAssignmentRow() {
    const defaultClass = classes[0]?.id ?? '';
    const defaultBatch = batches.find((b) => b.class_id === defaultClass)?.id ?? '';
    setAssignments((prev) => [
      ...prev,
      { classId: defaultClass, batchId: defaultBatch, subjectId: subjects[0]?.id ?? '' },
    ]);
  }

  function updateAssignmentRow(idx: number, patch: Partial<AssignmentDraft>) {
    setAssignments((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        if (patch.classId) {
          const matchingBatch = batches.find((b) => b.class_id === patch.classId);
          next.batchId = matchingBatch?.id ?? '';
        }
        return next;
      })
    );
  }

  function generateTempPassword(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
    const array = new Uint32Array(12);
    crypto.getRandomValues(array);
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(array[i] % chars.length);
    }
    return password;
  }

  function generateId(prefix: string): string {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }

  async function handleCreateTeacher(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'preview') {
      setError('Creating teacher accounts requires Supabase Cloud connection.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const temporaryPassword = password || generateTempPassword();
      const finalTeacherCode = teacherCode || getNextTeacherCode();

      const teacherId = generateId('tch');
      const assignmentDetails = assignments.map((a, idx) => {
        const cls = classes.find(c => c.id === a.classId);
        const bat = batches.find(b => b.id === a.batchId);
        const sub = subjects.find(s => s.id === a.subjectId);
        return {
          id: generateId(`ta-${idx}`),
          teacher_id: teacherId,
          class_id: a.classId,
          batch_id: a.batchId,
          subject_id: a.subjectId,
          class_name: cls?.name,
          batch_name: bat?.name,
          subject_name: sub?.name,
        };
      });

      const newTeacher: TeacherWithAssignments = {
        id: teacherId,
        teacher_code: finalTeacherCode,
        full_name: fullName,
        mobile,
        email,
        qualification,
        is_active: true,
        created_at: new Date().toISOString(),
        profile_id: generateId('profile'),
        class_id: assignments[0].classId,
        class_name: classes.find(c => c.id === assignments[0].classId)?.name ?? '',
        division: batches.find(b => b.id === assignments[0].batchId)?.name?.split(' ')[1] ?? 'A',
        batch_id: assignments[0].batchId,
        batch_name: batches.find(b => b.id === assignments[0].batchId)?.name ?? '',
        subject_id: assignments[0].subjectId,
        subject_name: subjects.find(s => s.id === assignments[0].subjectId)?.name ?? '',
        assignments: assignmentDetails,
        teacher_assignments: assignmentDetails,
      };

      setTeachers(prev => [...prev, newTeacher]);

      setCreatedCredentials({
        fullName,
        teacherCode: finalTeacherCode,
        temporaryPassword,
        dispatchSummary: `Teacher assigned to: ${assignmentDetails.map(a => `${a.class_name} ${a.batch_name} - ${a.subject_name}`).join(', ')}`,
      });

      // Reset form
      setFullName('');
      setMobile('');
      setEmail('');
      setTeacherCode('');
      setQualification('');
      setPassword('');
      setAssignments([{ classId: classes[0]?.id ?? '', batchId: '', subjectId: subjects[0]?.id ?? '' }]);
      setShowAddForm(false);
      setSubmitting(false);
      router.refresh();
    } catch {
      setError('Network error while creating teacher.');
      setSubmitting(false);
    }
  }

  function handleToggleActive(teacher: TeacherWithAssignments) {
    if (mode === 'preview') return;
    setTeachers(prev => prev.map(t => t.id === teacher.id ? { ...t, is_active: !t.is_active } : t));
  }

  function handleResetPassword(teacher: TeacherWithAssignments) {
    if (mode === 'preview') return;
    const temporaryPassword = generateTempPassword();
    setCreatedCredentials({
      fullName: teacher.full_name,
      teacherCode: teacher.teacher_code,
      temporaryPassword,
      dispatchSummary: 'Password reset by Admin. Share securely with teacher.',
    });
  }

  function printCredentials() {
    if (!createdCredentials) return;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Teacher Credentials - ${createdCredentials.fullName}</title>
            <style>
              body { font-family: monospace; padding: 20px; }
              .card { border: 2px solid #dc2626; border-radius: 8px; padding: 20px; max-width: 400px; margin: 0 auto; }
              .logo { text-align: center; color: #dc2626; font-weight: bold; margin-bottom: 10px; }
              .line { margin: 8px 0; }
              .label { font-weight: bold; }
              .note { margin-top: 15px; color: #666; font-size: 12px; text-align: center; }
              @media print { body { padding: 0; } .no-print { display: none; } }
            </style>
          </head>
          <body>
            <div class="card">
              <div class="logo">PRIME LATUR PATTERN CLASSES (PLPC)</div>
              <div class="logo">Gevrai, Dist. Beed, Maharashtra</div>
              <hr />
              <div class="line"><span class="label">Teacher Name:</span> ${createdCredentials.fullName}</div>
              <div class="line"><span class="label">Teacher ID:</span> ${createdCredentials.teacherCode}</div>
              <div class="line"><span class="label">Password:</span> ${createdCredentials.temporaryPassword}</div>
              <hr />
              <div class="note">Please change password on first login.<br />Login at: /login/teacher</div>
              <button class="no-print" onclick="window.print()" style="margin-top: 15px; padding: 8px 16px; background: #dc2626; color: white; border: none; border-radius: 4px; cursor: pointer;">Print</button>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Faculty & Teacher Accounts</h1>
          <p className="mt-1 text-sm text-slate-600">
            Admin-only teacher provisioning. Public teacher registration is strictly disabled.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          Create New Teacher
        </button>
      </div>

      {createdCredentials && (
        <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="font-bold text-emerald-900 flex items-center gap-2">
              <KeyRound className="h-5 w-5" />
              Teacher Credentials Generated (Shown Once)
            </div>
            <button type="button" onClick={() => setCreatedCredentials(null)} className="text-xs font-semibold underline text-emerald-800">Dismiss</button>
          </div>
          
          <div className="rounded-xl bg-white border border-emerald-200 p-4 space-y-3">
            <div className="text-center border-b border-emerald-200 pb-3">
              <div className="font-bold text-emerald-900">PRIME LATUR PATTERN CLASSES (PLPC)</div>
              <div className="text-xs text-emerald-700">Gevrai, Dist. Beed, Maharashtra</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-slate-500">Teacher Name:</span> <span className="font-bold text-slate-900 ml-1">{createdCredentials.fullName}</span></div>
              <div><span className="text-slate-500">Teacher ID:</span> <span className="font-mono font-bold text-red-700 ml-1">{createdCredentials.teacherCode}</span></div>
              <div><span className="text-slate-500">Password:</span> <span className="font-mono font-bold text-slate-900 ml-1 flex items-center gap-1">{createdCredentials.temporaryPassword} <button onClick={() => copyToClipboard(createdCredentials.temporaryPassword)} className="text-emerald-700 hover:text-emerald-900"><Copy className="h-3 w-3" /></button></span></div>
              <div><span className="text-slate-500">Assignment:</span> <span className="font-bold text-slate-900 ml-1">{createdCredentials.dispatchSummary}</span></div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <button onClick={printCredentials} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"><Printer className="h-3 w-3" /> Print Card</button>
              <button onClick={() => copyToClipboard(`Teacher ID: ${createdCredentials.teacherCode}\nPassword: ${createdCredentials.temporaryPassword}\nLogin: /login/teacher`)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Copy className="h-3 w-3" /> Copy Login Details</button>
            </div>
            <p className="text-[11px] text-emerald-800 text-center">Share securely with teacher. Password must be changed on first login.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Create Teacher Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-red-700" />
                Create New Teacher Account
              </h2>
              <button onClick={() => setShowAddForm(false)} className="text-slate-500 hover:text-slate-700"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleCreateTeacher} className="p-6 space-y-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-slate-600 mb-1">Teacher Name *</label>
                  <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="e.g. Prof. Mahesh Deshpande" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-slate-600 mb-1">Teacher ID *</label>
                  <input type="text" required value={teacherCode} onChange={e => setTeacherCode(e.target.value.toUpperCase())} placeholder="e.g. PLPC-TCH-2026-0001" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-slate-600 mb-1">Mobile Number *</label>
                  <input type="tel" maxLength={10} required value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-slate-600 mb-1">Email Address *</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="faculty@plpc.edu.in" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-slate-600 mb-1">Qualification (Optional)</label>
                  <input type="text" value={qualification} onChange={e => setQualification(e.target.value)} placeholder="e.g. M.Tech IIT / M.Sc. Physics" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-slate-600 mb-1">Password (Leave blank to auto-generate)</label>
                  <input type="text" value={password} onChange={e => setPassword(e.target.value)} placeholder="Auto-generated secure password if empty" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-700">Assigned Classes, Batches & Subjects *</span>
                  <button type="button" onClick={addAssignmentRow} className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"><Plus className="h-3.5 w-3.5" /> Add Assignment Slot</button>
                </div>

                {assignments.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <select value={row.classId} onChange={e => updateAssignmentRow(idx, { classId: e.target.value })} className="sm:col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-xs">
                      {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select value={row.batchId} onChange={e => updateAssignmentRow(idx, { batchId: e.target.value })} className="sm:col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-xs">
                      {batches.filter(b => b.class_id === row.classId).map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                    <select value={row.subjectId} onChange={e => updateAssignmentRow(idx, { subjectId: e.target.value })} className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-2 text-xs">
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <button type="button" disabled={assignments.length === 1} onClick={() => setAssignments(prev => prev.filter((_, i) => i !== idx))} className="sm:col-span-1 flex justify-center text-red-600 disabled:opacity-30 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer">{submitting && <Loader2 className="h-4 w-4 animate-spin" />} Create & Activate Teacher Account</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Teachers Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Teacher ID</th>
                <th className="px-5 py-3">Faculty Details</th>
                <th className="px-5 py-3">Assigned Classes & Subjects</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">No teachers provisioned yet. Click &ldquo;Create New Teacher&rdquo; above to create one.</td></tr>
              ) : (
                teachers.map((t) => {
                  const list = t.teacher_assignments ?? t.assignments ?? [];
                  return (
                    <tr key={t.id}>
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-red-700">{t.teacher_code}</td>
                      <td className="px-5 py-3.5 text-xs">
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5"><UserCheck className="h-3.5 w-3.5 text-slate-500" /> {t.full_name}</div>
                        <div className="text-slate-600">{t.mobile} · {t.email}</div>
                        {t.qualification && <div className="text-slate-500">{t.qualification}</div>}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {list.map((a) => (
                            <span key={a.id} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700">
                              {a.subjects?.name ?? a.subject_name ?? 'Subject'} · {a.classes?.name ?? a.class_name ?? ''} ({a.batches?.name ?? a.batch_name ?? ''})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${t.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{t.is_active ? 'Active' : 'Inactive'}</span></td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button onClick={() => handleResetPassword(t)} disabled={mode === 'preview'} className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">Reset Password</button>
                        <button onClick={() => handleToggleActive(t)} disabled={mode === 'preview'} className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">{t.is_active ? 'Deactivate' : 'Activate'}</button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}