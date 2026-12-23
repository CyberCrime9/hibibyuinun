-- 1. Gift card support columns on deposit_transactions
ALTER TABLE public.deposit_transactions
  ADD COLUMN deposit_method    text NOT NULL DEFAULT 'crypto',
  ADD COLUMN card_type         text,
  ADD COLUMN rejection_reason  text;

-- 2. Constrain deposit_method to known values
ALTER TABLE public.deposit_transactions
  ADD CONSTRAINT deposit_transactions_method_check
  CHECK (deposit_method IN ('crypto', 'gift_card'));

-- 3. Replace reject RPC so it accepts an optional reason and notifies the user
DROP FUNCTION public.reject_deposit_transaction(uuid);

CREATE FUNCTION public.reject_deposit_transaction(tx_id uuid, reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_amount  numeric;
  v_method  text;
  v_card    text;
BEGIN
  SELECT user_id, amount_usd, deposit_method, card_type
    INTO v_user_id, v_amount, v_method, v_card
  FROM deposit_transactions WHERE id = tx_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Deposit transaction % not found', tx_id;
  END IF;

  UPDATE deposit_transactions
     SET status = 'rejected', rejection_reason = reason
   WHERE id = tx_id;

  INSERT INTO transactions (user_id, type, amount, description, status)
    VALUES (v_user_id, 'deposit', v_amount, 'Deposit rejected', 'rejected');

  INSERT INTO notifications (user_id, title, message, status)
    VALUES (
      v_user_id,
      'Deposit Rejected',
      format(
        'Your %s deposit of $%s USD was rejected.%s',
        CASE WHEN v_method = 'gift_card' THEN coalesce(v_card, 'gift card') ELSE 'cryptocurrency' END,
        to_char(v_amount, 'FM999,999,990.00'),
        CASE WHEN reason IS NULL OR reason = '' THEN '' ELSE ' Reason: ' || reason END
      ),
      'Pending'
    );
END;
$$;

-- 4. Approve RPC: notify the user and describe the method
CREATE OR REPLACE FUNCTION public.approve_deposit_transaction(tx_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_amount  numeric;
  v_method  text;
  v_card    text;
BEGIN
  SELECT user_id, amount_usd, deposit_method, card_type
    INTO v_user_id, v_amount, v_method, v_card
  FROM deposit_transactions WHERE id = tx_id;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Deposit transaction % not found', tx_id;
  END IF;

  UPDATE deposit_transactions SET status = 'approved' WHERE id = tx_id;
  UPDATE profiles SET balance = balance + v_amount WHERE id = v_user_id;

  INSERT INTO transactions (user_id, type, amount, description, status)
    VALUES (
      v_user_id,
      'deposit',
      v_amount,
      CASE WHEN v_method = 'gift_card'
           THEN 'Gift card deposit approved (' || coalesce(v_card, 'gift card') || ')'
           ELSE 'Deposit approved' END,
      'approved'
    );

  INSERT INTO notifications (user_id, title, message, status)
    VALUES (
      v_user_id,
      'Deposit Approved',
      format(
        'Your %s deposit of $%s USD has been verified and credited to your balance.',
        CASE WHEN v_method = 'gift_card' THEN coalesce(v_card, 'gift card') ELSE 'cryptocurrency' END,
        to_char(v_amount, 'FM999,999,990.00')
      ),
      'Recovered'
    );
END;
$$;

-- 5. Admin read RPC must expose the new columns
CREATE OR REPLACE FUNCTION public.get_all_deposit_transactions()
RETURNS SETOF public.deposit_transactions
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM deposit_transactions ORDER BY created_at DESC LIMIT 200;
$$;

-- 6. Enable realtime so status changes reach the user immediately
ALTER PUBLICATION supabase_realtime ADD TABLE public.deposit_transactions;
