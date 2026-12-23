-- Service intake cases
CREATE TABLE IF NOT EXISTS public.service_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_type text NOT NULL,
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'submitted',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_service_cases_user ON public.service_cases(user_id);
CREATE INDEX IF NOT EXISTS idx_service_cases_status ON public.service_cases(status);

-- Conversation thread per case
CREATE TABLE IF NOT EXISTS public.case_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.service_cases(id) ON DELETE CASCADE,
  sender_type text NOT NULL CHECK (sender_type IN ('bot','user','admin')),
  sender_id uuid,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_case_messages_case ON public.case_messages(case_id, created_at);

-- KYC submissions
CREATE TABLE IF NOT EXISTS public.kyc_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  address text NOT NULL,
  country text NOT NULL,
  id_front_url text,
  id_back_url text,
  status text NOT NULL DEFAULT 'pending',
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_kyc_user ON public.kyc_submissions(user_id);

ALTER TABLE public.service_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own service cases" ON public.service_cases;
CREATE POLICY "Users view own service cases" ON public.service_cases FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own service cases" ON public.service_cases;
CREATE POLICY "Users insert own service cases" ON public.service_cases FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Admins full access service cases" ON public.service_cases;
CREATE POLICY "Admins full access service cases" ON public.service_cases FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

DROP POLICY IF EXISTS "Users view messages of own cases" ON public.case_messages;
CREATE POLICY "Users view messages of own cases" ON public.case_messages FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.service_cases c WHERE c.id = case_id AND c.user_id = auth.uid()));
DROP POLICY IF EXISTS "Users insert messages on own cases" ON public.case_messages;
CREATE POLICY "Users insert messages on own cases" ON public.case_messages FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.service_cases c WHERE c.id = case_id AND c.user_id = auth.uid()));
DROP POLICY IF EXISTS "Admins full access case messages" ON public.case_messages;
CREATE POLICY "Admins full access case messages" ON public.case_messages FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

DROP POLICY IF EXISTS "Users view own kyc" ON public.kyc_submissions;
CREATE POLICY "Users view own kyc" ON public.kyc_submissions FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own kyc" ON public.kyc_submissions;
CREATE POLICY "Users insert own kyc" ON public.kyc_submissions FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Admins full access kyc" ON public.kyc_submissions;
CREATE POLICY "Admins full access kyc" ON public.kyc_submissions FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.service_cases;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.case_messages;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.kyc_submissions;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('kyc-documents', 'kyc-documents', false)
ON CONFLICT (id) DO NOTHING;
