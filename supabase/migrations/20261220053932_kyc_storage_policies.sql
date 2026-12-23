DROP POLICY IF EXISTS "Users upload own kyc docs" ON storage.objects;
CREATE POLICY "Users upload own kyc docs" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'kyc-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users read own kyc docs" ON storage.objects;
CREATE POLICY "Users read own kyc docs" ON storage.objects FOR SELECT
  USING (bucket_id = 'kyc-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Admins read all kyc docs" ON storage.objects;
CREATE POLICY "Admins read all kyc docs" ON storage.objects FOR SELECT
  USING (bucket_id = 'kyc-documents' AND EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));
