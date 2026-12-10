'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Building2, Copy, GraduationCap, KeyRound, Loader2, Plus, UserPlus, UserCheck, X, Printer, Download, Eye, EyeOff } from 'lucide-react';
import type { BatchRecord, ClassRecord, StudentRecord } from '@/types/database';
import { MOCK_STUDENTS, MOCK_CLASSES, MOCK_BATCHES, getNextStudentCode, isRollNumberAvailable } from '@/lib/mock-data/mock-portal-data';

interface StudentRow extends StudentRecord {
  classes?: { name?: string };
  batches?: { name?: string };
  division: string;
  roll_number: number;
  school_name: string;
}

interface AdminStudentsClientProps {
  mode: 'live' | 'preview';
  students: StudentRow[];
  classes: ClassRecord[];
  batches: BatchRecord[];
}

export function AdminStudentsClient({
  mode,
  students: initialStudents,
  classes,
  batches,
}: AdminStudentsClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [divisionFilter, setDivisionFilter] = useState('ALL');
  const [resetResult, setResetResult] = useState<{
    studentCode: string;
    fullName: string;
    temporaryPassword: string;
  } | null>(null);
  
  // Create Student Form State
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createdStudent, setCreatedStudent] = useState<{
    student: StudentRow;
    temporaryPassword: string;
    credentialsCard: string;
  } | null>(null);
  
  // Auto-generated values for form preview
  const [previewStudentCode, setPreviewStudentCode] = useState('');
  const [previewTempPassword, setPreviewTempPassword] = useState('');
  
  // Form fields
  const [formData, setFormData] = useState({
    full_name: '',
    mobile: '',
    parent_name: '',
    parent_mobile: '',
    email: '',
    address: '',
    school_name: '',
    class_id: '',
    division: '',
    roll_number: '',
    date_of_birth: '',
    academic_year: '2026-27',
    batch_id: '',
    photograph: '',
  });

  // Merge initial students with any newly created ones from sessionStorage
  const [students, setStudents] = useState<StudentRow[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('plpc_mock_students');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return initialStudents;
        }
      }
    }
    return initialStudents;
  });

  // Persist students to sessionStorage
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('plpc_mock_students', JSON.stringify(students));
    }
  }, [students]);

  const classDivisions = useMemo(() => {
    const map: Record<string, string[]> = {};
    students.forEach(s => {
      if (!map[s.class_id]) map[s.class_id] = [];
      if (!map[s.class_id].includes(s.division)) map[s.class_id].push(s.division);
    });
    return map;
  }, [students]);

  const divisionsForClass = classDivisions[classFilter] || [];
  const showDivisionFilter = classFilter !== 'ALL' && divisionsForClass.length > 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesClass = classFilter === 'ALL' || s.class_id === classFilter;
      const matchesDivision = !showDivisionFilter || divisionFilter === 'ALL' || s.division === divisionFilter;
      const matchesSearch =
        !q ||
        s.full_name.toLowerCase().includes(q) ||
        s.student_code.toLowerCase().includes(q) ||
        s.mobile.includes(q) ||
        s.parent_mobile.includes(q) ||
        s.roll_number.toString().includes(q);
      return matchesClass && matchesDivision && matchesSearch;
    });
  }, [students, search, classFilter, divisionFilter, showDivisionFilter]);

  // Generate a strong temporary password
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

  function generateStudentCode(): string {
    const maxSeq = Math.max(0, ...students.map(s => parseInt(s.student_code.split('-')[3]) || 0));
    return `PLPC-STU-2026-${String(maxSeq + 1).padStart(4, '0')}`;
  }

  function handleCreateStudent(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    
    // Validation
    const requiredFields = ['full_name', 'mobile', 'parent_name', 'parent_mobile', 'school_name', 'class_id', 'division', 'roll_number', 'date_of_birth', 'academic_year'];
    for (const field of requiredFields) {
      if (!formData[field as keyof typeof formData]) {
        setCreateError(`${field.replace(/_/g, ' ')} is required`);
        return;
      }
    }

    // Validate mobile numbers
    if (formData.mobile.length !== 10 || !/^\d{10}$/.test(formData.mobile)) {
      setCreateError('Student mobile must be 10 digits');
      return;
    }
    if (formData.parent_mobile.length !== 10 || !/^\d{10}$/.test(formData.parent_mobile)) {
      setCreateError('Parent mobile must be 10 digits');
      return;
    }

    // Validate roll number uniqueness
    const rollNum = parseInt(formData.roll_number);
    if (!isRollNumberAvailable(formData.class_id, formData.division, rollNum)) {
      setCreateError(`Roll number ${rollNum} already exists in this class and division`);
      return;
    }

    setCreating(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const studentCode = generateStudentCode();
      const temporaryPassword = generateTempPassword();
      const classInfo = classes.find(c => c.id === formData.class_id);
      const batchInfo = batches.find(b => b.id === formData.batch_id);
      const divisionName = formData.division;

      const newStudent: StudentRow = {
        id: `stu-${Date.now()}`,
        student_code: studentCode,
        full_name: formData.full_name,
        date_of_birth: formData.date_of_birth,
        mobile: formData.mobile,
        parent_name: formData.parent_name,
        parent_mobile: formData.parent_mobile,
        email: formData.email || `${formData.full_name.toLowerCase().replace(/\s+/g, '.')}@student.plpc.in`,
        address: formData.address,
        school_name: formData.school_name,
        class_id: formData.class_id,
        class_name: classInfo?.name || formData.class_id,
        division: formData.division,
        roll_number: rollNum,
        batch_id: formData.batch_id,
        batch_name: batchInfo?.name || formData.batch_id,
        academic_year: formData.academic_year,
        is_active: true,
        admitted_at: new Date().toISOString().split('T')[0],
        profile_id: `profile-${Date.now()}`,
        admission_application_id: null,
      };

      setStudents(prev => [...prev, newStudent]);
      setCreatedStudent({
        student: newStudent,
        temporaryPassword,
        credentialsCard: `
PRIME LATUR PATTERN CLASSES (PLPC)
Gevrai, Dist. Beed, Maharashtra

STUDENT CREDENTIAL CARD
-------------------------
Student Name: ${newStudent.full_name}
Student ID: ${newStudent.student_code}
Temporary Password: ${temporaryPassword}
Standard: ${newStudent.class_name}
Division: ${newStudent.division}
Roll Number: ${newStudent.roll_number}
School: ${newStudent.school_name}
Academic Year: ${newStudent.academic_year}
-------------------------
Please change password on first login.
Login at: /login/student
        `.trim(),
      });
      setShowCreateForm(false);
      setCreating(false);
      
      // Reset form
      setFormData({
        full_name: '',
        mobile: '',
        parent_name: '',
        parent_mobile: '',
        email: '',
        address: '',
        school_name: '',
        class_id: '',
        division: '',
        roll_number: '',
        date_of_birth: '',
        academic_year: '2026-27',
        batch_id: '',
        photograph: '',
      });
    }, 1000);
  }

  function handleToggleActive(student: StudentRow) {
    if (mode === 'preview') return;
    setStudents(prev => prev.map(s => s.id === student.id ? { ...s, is_active: !s.is_active } : s));
  }

  function handleResetPassword(student: StudentRow) {
    if (mode === 'preview') return;
    const temporaryPassword = generateTempPassword();
    setResetResult({
      studentCode: student.student_code,
      fullName: student.full_name,
      temporaryPassword,
    });
  }

  function printCredentials() {
    if (!createdStudent) return;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Student Credentials - ${createdStudent.student.full_name}</title>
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
              <div class="line"><span class="label">Student Name:</span> ${createdStudent.student.full_name}</div>
              <div class="line"><span class="label">Student ID:</span> ${createdStudent.student.student_code}</div>
              <div class="line"><span class="label">Temporary Password:</span> ${createdStudent.temporaryPassword}</div>
              <div class="line"><span class="label">Standard:</span> ${createdStudent.student.class_name}</div>
              <div class="line"><span class="label">Division:</span> ${createdStudent.student.division}</div>
              <div class="line"><span class="label">Roll Number:</span> ${createdStudent.student.roll_number}</div>
              <div class="line"><span class="label">School:</span> ${createdStudent.student.school_name}</div>
              <div class="line"><span class="label">Academic Year:</span> ${createdStudent.student.academic_year}</div>
              <hr />
              <div class="note">Please change password on first login.<br />Login at: /login/student</div>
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

  // Determine batch options based on selected class
  const batchOptions = batches.filter(b => b.class_id === formData.class_id && b.is_active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Enrolled Students Directory</h1>
          <p className="mt-1 text-sm text-slate-600">
            Active and inactive student accounts generated upon admission approval.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPreviewStudentCode(generateStudentCode());
            setPreviewTempPassword(generateTempPassword());
            setShowCreateForm(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          Create New Student
        </button>
      </div>

      {createdStudent && (
        <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="font-bold text-emerald-900 flex items-center gap-2">
              <KeyRound className="h-5 w-5" />
              Student Account Created Successfully
            </div>
            <button
              type="button"
              onClick={() => setCreatedStudent(null)}
              className="text-xs font-semibold underline text-emerald-800"
            >
              Dismiss
            </button>
          </div>
          
          {/* Credentials Card */}
          <div className="rounded-xl bg-white border border-emerald-200 p-4 space-y-3">
            <div className="text-center border-b border-emerald-200 pb-3">
              <div className="font-bold text-emerald-900">PRIME LATUR PATTERN CLASSES (PLPC)</div>
              <div className="text-xs text-emerald-700">Gevrai, Dist. Beed, Maharashtra</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-slate-500">Student Name:</span> <span className="font-bold text-slate-900 ml-1">{createdStudent.student.full_name}</span></div>
              <div><span className="text-slate-500">Student ID:</span> <span className="font-mono font-bold text-red-700 ml-1">{createdStudent.student.student_code}</span></div>
              <div><span className="text-slate-500">Password:</span> <span className="font-mono font-bold text-slate-900 ml-1 flex items-center gap-1">{createdStudent.temporaryPassword} <button onClick={() => copyToClipboard(createdStudent.temporaryPassword)} className="text-emerald-700 hover:text-emerald-900"><Copy className="h-3 w-3" /></button></span></div>
              <div><span className="text-slate-500">Standard:</span> <span className="font-bold text-slate-900 ml-1">{createdStudent.student.class_name}</span></div>
              <div><span className="text-slate-500">Division:</span> <span className="font-bold text-slate-900 ml-1">{createdStudent.student.division}</span></div>
              <div><span className="text-slate-500">Roll Number:</span> <span className="font-bold text-slate-900 ml-1">{createdStudent.student.roll_number}</span></div>
              <div><span className="text-slate-500">School:</span> <span className="font-bold text-slate-900 ml-1">{createdStudent.student.school_name}</span></div>
              <div><span className="text-slate-500">Academic Year:</span> <span className="font-bold text-slate-900 ml-1">{createdStudent.student.academic_year}</span></div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <button onClick={printCredentials} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800">
                <Printer className="h-3 w-3" /> Print Card
              </button>
              <button onClick={() => copyToClipboard(createdStudent.credentialsCard)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Copy className="h-3 w-3" /> Copy All
              </button>
              <button onClick={() => copyToClipboard(`Student ID: ${createdStudent.student.student_code}\nPassword: ${createdStudent.temporaryPassword}\nLogin: /login/student`)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Download className="h-3 w-3" /> Copy Login Details
              </button>
            </div>
            <p className="text-[11px] text-emerald-800 text-center">Share securely with student/parent. Password must be changed on first login.</p>
          </div>
        </div>
      )}

      {resetResult && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs space-y-2">
          <div className="font-bold text-emerald-900 flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            New Temporary Password Issued for {resetResult.fullName} ({resetResult.studentCode})
          </div>
          <div className="flex items-center gap-2 font-mono font-bold text-slate-900">
            <span>{resetResult.temporaryPassword}</span>
            <button
              type="button"
              onClick={() => copyToClipboard(resetResult.temporaryPassword)}
              className="rounded border border-slate-300 bg-white p-1"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setResetResult(null)}
              className="ml-auto underline text-emerald-800 font-sans"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Create Student Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-red-700" />
                Create New Student Account
              </h2>
              <button onClick={() => setShowCreateForm(false)} className="text-slate-500 hover:text-slate-700"><X className="h-5 w-5" /></button>
            </div>
            
            <form onSubmit={handleCreateStudent} className="p-6 space-y-6">
              {createError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              {/* Personal Information */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-4">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-red-700" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Student Full Name *</label>
                    <input type="text" required value={formData.full_name} onChange={e => setFormData(prev => ({...prev, full_name: e.target.value}))} placeholder="e.g. Aarav Sharma" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Date of Birth *</label>
                    <input type="date" required value={formData.date_of_birth} onChange={e => setFormData(prev => ({...prev, date_of_birth: e.target.value}))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Student Mobile Number *</label>
                    <input type="tel" maxLength={10} required value={formData.mobile} onChange={e => setFormData(prev => ({...prev, mobile: e.target.value.replace(/\D/g, '').slice(0, 10)}))} placeholder="10-digit mobile" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Parent/Guardian Name *</label>
                    <input type="text" required value={formData.parent_name} onChange={e => setFormData(prev => ({...prev, parent_name: e.target.value}))} placeholder="e.g. Rajesh Sharma" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Parent/Guardian Mobile *</label>
                    <input type="tel" maxLength={10} required value={formData.parent_mobile} onChange={e => setFormData(prev => ({...prev, parent_mobile: e.target.value.replace(/\D/g, '').slice(0, 10)}))} placeholder="10-digit mobile" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Student Email</label>
                    <input type="email" value={formData.email} onChange={e => setFormData(prev => ({...prev, email: e.target.value}))} placeholder="auto-generated if empty" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Address</label>
                    <textarea value={formData.address} onChange={e => setFormData(prev => ({...prev, address: e.target.value}))} placeholder="Full address" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" rows={2} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Student Photograph (Optional)</label>
                    <input type="file" accept="image/*" onChange={e => setFormData(prev => ({...prev, photograph: e.target.files?.[0]?.name || ''}))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
              </div>

              {/* Academic Information */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-4">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-red-700" />
                  Academic Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">School Name *</label>
                    <input type="text" required value={formData.school_name} onChange={e => setFormData(prev => ({...prev, school_name: e.target.value}))} placeholder="e.g. Zilla Parishad School, Gevrai" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Standard/Class *</label>
                    <select required value={formData.class_id} onChange={e => setFormData(prev => ({...prev, class_id: e.target.value, batch_id: '', division: ''}))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                      <option value="">Select Class</option>
                      {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Division *</label>
                    <select required value={formData.division} onChange={e => setFormData(prev => ({...prev, division: e.target.value}))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                      <option value="">Select Division</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Roll Number *</label>
                    <input type="number" min={1} max={100} required value={formData.roll_number} onChange={e => setFormData(prev => ({...prev, roll_number: e.target.value}))} placeholder="e.g. 1" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Academic Year *</label>
                    <select required value={formData.academic_year} onChange={e => setFormData(prev => ({...prev, academic_year: e.target.value}))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                      <option value="2026-27">2026-27</option>
                      <option value="2025-26">2025-26</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Batch</label>
                    <select value={formData.batch_id} onChange={e => setFormData(prev => ({...prev, batch_id: e.target.value}))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                      <option value="">Select Batch</option>
                      {batchOptions.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Admission Number (Optional)</label>
                    <input type="text" value="" onChange={() => {}} placeholder="e.g. ADM-2026-001" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
              </div>

              {/* Account Information - Auto Generated */}
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-2">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-amber-700" />
                  Account Information (Auto-Generated)
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-2 rounded border">
                    <div className="text-amber-700">Student ID</div>
                    <div className="font-mono font-bold text-red-700">{previewStudentCode || generateStudentCode()}</div>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <div className="text-amber-700">Temporary Password</div>
                    <div className="font-mono font-bold text-slate-900">{previewTempPassword || generateTempPassword()}</div>
                  </div>
                  <div className="bg-white p-2 rounded border col-span-2">
                    <div className="text-amber-700">Account Status</div>
                    <div className="font-bold text-emerald-700">Active (Ready to Login)</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button type="button" onClick={() => setShowCreateForm(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={creating} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer">
                  {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Student Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ID, name, mobile, parent mobile, roll number..."
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs w-64"
        />
        <select value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setDivisionFilter('ALL'); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
          <option value="ALL">All Classes</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {showDivisionFilter && (
          <select value={divisionFilter} onChange={(e) => setDivisionFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
            <option value="ALL">All Divisions</option>
            {divisionsForClass.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        )}
      </div>

      {/* Students Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Roll No.</th>
                <th className="px-5 py-3">Student ID</th>
                <th className="px-5 py-3">Name & Contact</th>
                <th className="px-5 py-3">Class & Division</th>
                <th className="px-5 py-3">School</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-xs text-slate-500">
                    No students match the selected filter.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-700">{s.roll_number}</td>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-red-700">{s.student_code}</td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 text-slate-500" />
                        {s.full_name}
                      </div>
                      <div className="text-slate-600">{s.mobile} · Parent: {s.parent_mobile}</div>
                      <div className="text-slate-500">{s.email}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-semibold text-slate-900">{s.class_name} - Division {s.division}</div>
                      <div className="text-slate-500">{s.batch_name}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 truncate max-w-[200px]">{s.school_name}</td>
                    <td className="px-5 py-3.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${s.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {s.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button onClick={() => handleResetPassword(s)} disabled={mode === 'preview'} className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">Reset Password</button>
                      <button onClick={() => handleToggleActive(s)} disabled={mode === 'preview'} className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">{s.is_active ? 'Deactivate' : 'Activate'}</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}