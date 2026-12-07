-- ==============================================================================
-- PLPC Migration 0004: Initial Academic Catalog (Classes, Batches, Subjects, Fee Structures)
-- Safe & Idempotent. Contains NO hardcoded user passwords or fake accounts.
-- ==============================================================================

INSERT INTO public.classes (name, code, stream, description, sort_order) VALUES
  ('8th Foundation', '8-FND', 'Foundation', 'Strong conceptual base in Science & Mathematics for NTSE, Olympiads & future JEE/NEET.', 1),
  ('9th Foundation', '9-FND', 'Foundation', 'Early competitive conditioning following Latur Pattern analytical testing.', 2),
  ('10th Foundation', '10-FND', 'Foundation', 'Board mastery paired with 10th competitive foundation bridge.', 3),
  ('11th Science JEE', '11-JEE', 'JEE', 'Two-year integrated JEE (Main + Advanced) & XI Board preparation.', 4),
  ('11th Science NEET', '11-NEET', 'NEET', 'NCERT line-by-line mastery and speed testing for NEET-UG aspirants.', 5),
  ('11th Science MHT-CET', '11-CET', 'MHT-CET', 'Maharashtra State Board + MHT-CET engineering & pharmacy excellence.', 6),
  ('12th Science JEE', '12-JEE', 'JEE', 'Intensive XII JEE Main & Advanced problem-solving with mock test series.', 7),
  ('12th Science NEET', '12-NEET', 'NEET', 'High-yield Biology, Physics & Chemistry drilling for top medical ranks.', 8),
  ('12th Science MHT-CET', '12-CET', 'MHT-CET', 'Focused XII Board + CET speed & accuracy batch.', 9),
  ('Repeater Target (JEE / NEET)', 'RPT-TGT', 'Target', 'Dedicated one-year rank booster batch for repeaters and droppers.', 10)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.subjects (name, code) VALUES
  ('Physics', 'PHY'),
  ('Chemistry', 'CHEM'),
  ('Mathematics', 'MATH'),
  ('Biology', 'BIO'),
  ('Foundation Science', 'SCI'),
  ('Mental Ability & Logic', 'MAT')
ON CONFLICT (code) DO NOTHING;

-- Insert default Morning and Evening batches for each active class
INSERT INTO public.batches (class_id, name, code, schedule, academic_year, capacity)
SELECT
  c.id,
  'Morning Prime',
  c.code || '-MORN-26',
  'Mon–Sat · 07:00 AM – 11:30 AM',
  '2026-27',
  60
FROM public.classes c
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.batches (class_id, name, code, schedule, academic_year, capacity)
SELECT
  c.id,
  'Afternoon Scholar',
  c.code || '-AFT-26',
  'Mon–Sat · 02:30 PM – 06:45 PM',
  '2026-27',
  60
FROM public.classes c
ON CONFLICT (code) DO NOTHING;

-- Default fee structures per class (Admin can customize per batch or student)
INSERT INTO public.fee_structures (name, class_id, batch_id, academic_year, total_amount, allow_partial_payment, min_partial_amount, default_installments)
SELECT
  c.name || ' Standard Tuition (2026-27)',
  c.id,
  NULL,
  '2026-27',
  CASE
    WHEN c.stream = 'Foundation' THEN 32000
    WHEN c.stream = 'MHT-CET' THEN 54000
    WHEN c.stream IN ('JEE', 'NEET') THEN 82000
    ELSE 76000
  END,
  TRUE,
  5000,
  3
FROM public.classes c
WHERE NOT EXISTS (
  SELECT 1 FROM public.fee_structures fs
  WHERE fs.class_id = c.id
    AND fs.batch_id IS NULL
    AND fs.academic_year = '2026-27'
    AND fs.name = c.name || ' Standard Tuition (2026-27)'
);
