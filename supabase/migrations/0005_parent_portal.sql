-- ==============================================================================
-- PLPC Migration 0005: Parent Portal
-- Adds:
--   - "parent" role on public.profiles
--   - public.parents (parent account profile)
--   - public.parent_students (secure parent <-> child links)
--   - public.exam_results (subject-wise examination marks)
--   - public.parent_notification_reads (read state for parent updates feed)
--   - Row Level Security so a parent can ONLY read their linked children.
--
-- Safe to run more than once (idempotent).
-- Parent accounts are provisioned by Institute Admin only; public self-signup is
-- intentionally not supported.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Allow the new "parent" role while keeping existing roles intact
-- ------------------------------------------------------------------------------
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('admin', 'teacher', 'student', 'parent'));

-- ------------------------------------------------------------------------------
-- 2. Parent accounts & secure parent-student relationships
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.parents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  relationship TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.parent_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.parents(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  relationship TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (parent_id, student_id)
);

-- ------------------------------------------------------------------------------
-- 3. Examination results (subject-wise marks)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exam_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT,
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE RESTRICT,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
  exam_name TEXT NOT NULL,
  exam_date DATE NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '2026-27',
  max_marks NUMERIC(7, 2) NOT NULL CHECK (max_marks > 0),
  obtained_marks NUMERIC(7, 2) NOT NULL CHECK (obtained_marks >= 0),
  remarks TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT exam_results_marks_within_max CHECK (obtained_marks <= max_marks),
  UNIQUE (student_id, subject_id, exam_name, exam_date)
);

-- ------------------------------------------------------------------------------
-- 4. Parent notification read state
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.parent_notification_reads (
  parent_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  notification_key TEXT NOT NULL,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (parent_profile_id, notification_key)
);

-- ------------------------------------------------------------------------------
-- 5. updated_at triggers
-- ------------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['parents', 'exam_results']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- ------------------------------------------------------------------------------
-- 6. Security definer helpers
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_parent_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pa.id FROM public.parents pa
  JOIN public.profiles p ON p.id = pa.profile_id
  WHERE pa.profile_id = auth.uid()
    AND pa.is_active = TRUE
    AND p.is_active = TRUE
    AND p.role = 'parent'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.parent_linked_to_student(p_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.parent_students ps
    JOIN public.parents pa ON pa.id = ps.parent_id
    JOIN public.profiles p ON p.id = pa.profile_id
    WHERE ps.student_id = p_student_id
      AND pa.profile_id = auth.uid()
      AND pa.is_active = TRUE
      AND p.is_active = TRUE
      AND p.role = 'parent'
  );
$$;

-- ------------------------------------------------------------------------------
-- 7. Enable RLS
-- ------------------------------------------------------------------------------
ALTER TABLE public.parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_notification_reads ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 8. Parents & links policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Parent reads own record and admin reads all" ON public.parents;
CREATE POLICY "Parent reads own record and admin reads all"
  ON public.parents FOR SELECT
  USING (profile_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Only admin manages parents" ON public.parents;
CREATE POLICY "Only admin manages parents"
  ON public.parents FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Parent reads own child links and admin reads all" ON public.parent_students;
CREATE POLICY "Parent reads own child links and admin reads all"
  ON public.parent_students FOR SELECT
  USING (parent_id = public.current_parent_id() OR public.is_admin());

DROP POLICY IF EXISTS "Only admin manages parent-student links" ON public.parent_students;
CREATE POLICY "Only admin manages parent-student links"
  ON public.parent_students FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 9. Student visibility for linked parents
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Parents read linked students" ON public.students;
CREATE POLICY "Parents read linked students"
  ON public.students FOR SELECT
  USING (public.parent_linked_to_student(id));

-- ------------------------------------------------------------------------------
-- 10. Examination result policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Read published exam results by owner, parent, teacher or admin" ON public.exam_results;
CREATE POLICY "Read published exam results by owner, parent, teacher or admin"
  ON public.exam_results FOR SELECT
  USING (
    public.is_admin()
    OR (is_published = TRUE AND student_id = public.current_student_id())
    OR (is_published = TRUE AND public.parent_linked_to_student(student_id))
    OR (
      public.current_user_role() = 'teacher'
      AND public.teacher_assigned_to_batch_subject(batch_id, subject_id)
    )
  );

DROP POLICY IF EXISTS "Admin or assigned teacher manages exam results" ON public.exam_results;
CREATE POLICY "Admin or assigned teacher manages exam results"
  ON public.exam_results FOR ALL
  USING (
    public.is_admin()
    OR (
      public.current_user_role() = 'teacher'
      AND public.teacher_assigned_to_batch_subject(batch_id, subject_id)
    )
  )
  WITH CHECK (
    public.is_admin()
    OR (
      public.current_user_role() = 'teacher'
      AND public.teacher_assigned_to_batch_subject(batch_id, subject_id)
    )
  );

-- ------------------------------------------------------------------------------
-- 11. Attendance visibility for linked parents
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Parents read linked attendance records" ON public.attendance_records;
CREATE POLICY "Parents read linked attendance records"
  ON public.attendance_records FOR SELECT
  USING (public.parent_linked_to_student(student_id));

DROP POLICY IF EXISTS "Parents read linked attendance sessions" ON public.attendance_sessions;
CREATE POLICY "Parents read linked attendance sessions"
  ON public.attendance_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.students s
      JOIN public.parent_students ps ON ps.student_id = s.id
      WHERE s.batch_id = attendance_sessions.batch_id
        AND ps.parent_id = public.current_parent_id()
    )
  );

-- ------------------------------------------------------------------------------
-- 12. Study materials + announcements for linked parents
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Parents read permitted study materials" ON public.study_materials;
CREATE POLICY "Parents read permitted study materials"
  ON public.study_materials FOR SELECT
  USING (
    is_published = TRUE
    AND EXISTS (
      SELECT 1
      FROM public.students s
      JOIN public.parent_students ps ON ps.student_id = s.id
      WHERE ps.parent_id = public.current_parent_id()
        AND s.class_id = study_materials.class_id
        AND (study_materials.batch_id IS NULL OR study_materials.batch_id = s.batch_id)
    )
  );

DROP POLICY IF EXISTS "Parents read permitted announcements" ON public.announcements;
CREATE POLICY "Parents read permitted announcements"
  ON public.announcements FOR SELECT
  USING (
    is_published = TRUE
    AND (
      audience IN ('public', 'all_portals', 'students')
      OR (
        audience = 'batch'
        AND EXISTS (
          SELECT 1
          FROM public.students s
          JOIN public.parent_students ps ON ps.student_id = s.id
          WHERE ps.parent_id = public.current_parent_id()
            AND (announcements.class_id IS NULL OR announcements.class_id = s.class_id)
            AND (announcements.batch_id IS NULL OR announcements.batch_id = s.batch_id)
        )
      )
    )
  );

-- ------------------------------------------------------------------------------
-- 13. Notification read state policies
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Parent manages own notification reads" ON public.parent_notification_reads;
CREATE POLICY "Parent manages own notification reads"
  ON public.parent_notification_reads FOR ALL
  USING (parent_profile_id = auth.uid())
  WITH CHECK (parent_profile_id = auth.uid());

DROP POLICY IF EXISTS "Admin reads notification reads" ON public.parent_notification_reads;
CREATE POLICY "Admin reads notification reads"
  ON public.parent_notification_reads FOR SELECT
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- 14. Storage: parents download permitted study materials
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Parents download permitted study material storage objects" ON storage.objects;
CREATE POLICY "Parents download permitted study material storage objects"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'study-materials'
    AND EXISTS (
      SELECT 1
      FROM public.study_materials sm
      JOIN public.students s ON s.id IN (
        SELECT ps.student_id FROM public.parent_students ps
        WHERE ps.parent_id = public.current_parent_id()
      )
      WHERE sm.file_path = storage.objects.name
        AND sm.is_published = TRUE
        AND sm.class_id = s.class_id
        AND (sm.batch_id IS NULL OR sm.batch_id = s.batch_id)
    )
  );

-- ------------------------------------------------------------------------------
-- 15. Performance indexes
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_parents_profile ON public.parents(profile_id);
CREATE INDEX IF NOT EXISTS idx_parents_mobile ON public.parents(mobile);
CREATE INDEX IF NOT EXISTS idx_parent_students_parent ON public.parent_students(parent_id);
CREATE INDEX IF NOT EXISTS idx_parent_students_student ON public.parent_students(student_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_student ON public.exam_results(student_id, exam_date DESC);
CREATE INDEX IF NOT EXISTS idx_exam_results_batch ON public.exam_results(batch_id, subject_id, exam_date DESC);
CREATE INDEX IF NOT EXISTS idx_exam_results_year ON public.exam_results(academic_year);
CREATE INDEX IF NOT EXISTS idx_parent_notification_reads_parent ON public.parent_notification_reads(parent_profile_id);
