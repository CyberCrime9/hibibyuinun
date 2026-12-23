
-- 1. Add balance to profiles
ALTER TABLE profiles ADD COLUMN balance numeric(18,2) NOT NULL DEFAULT 0;

-- 2. Add status column to transactions
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'approved';

-- 3. Create deposit_transactions table
CREATE TABLE deposit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount_usd numeric(18,2) NOT NULL,
  crypto_type text NOT NULL,
  payment_proof_url text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. RLS on deposit_transactions
ALTER TABLE deposit_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own deposits"
  ON deposit_transactions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view own deposits"
  ON deposit_transactions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Admin helper to bypass RLS
CREATE OR REPLACE FUNCTION get_all_deposit_transactions()
RETURNS SETOF deposit_transactions
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT * FROM deposit_transactions ORDER BY created_at DESC LIMIT 200;
$$;

CREATE OR REPLACE FUNCTION approve_deposit_transaction(tx_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
  v_amount numeric;
BEGIN
  SELECT user_id, amount_usd INTO v_user_id, v_amount
  FROM deposit_transactions WHERE id = tx_id;

  UPDATE deposit_transactions SET status = 'approved' WHERE id = tx_id;
  UPDATE profiles SET balance = balance + v_amount WHERE id = v_user_id;
  INSERT INTO transactions (user_id, type, amount, description, status)
    VALUES (v_user_id, 'deposit', v_amount, 'Deposit approved', 'approved');
END;
$$;

CREATE OR REPLACE FUNCTION reject_deposit_transaction(tx_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
  v_amount numeric;
BEGIN
  SELECT user_id, amount_usd INTO v_user_id, v_amount
  FROM deposit_transactions WHERE id = tx_id;

  UPDATE deposit_transactions SET status = 'rejected' WHERE id = tx_id;
  INSERT INTO transactions (user_id, type, amount, description, status)
    VALUES (v_user_id, 'deposit', v_amount, 'Deposit rejected', 'rejected');
END;
$$;

-- Admin RLS policies on deposit_transactions via SECURITY DEFINER functions above.
-- Also allow service role full access for admin UI direct queries:
CREATE POLICY "Admin full access"
  ON deposit_transactions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Storage bucket for payment proofs
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Auth users upload proofs"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'payment-proofs');

CREATE POLICY "Public read proofs"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'payment-proofs');
