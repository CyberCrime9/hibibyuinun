
-- Add individual wallet balance columns to profiles for admin editing
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS btc_balance numeric(18,8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS eth_balance numeric(18,8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS bnb_balance numeric(18,8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sol_balance numeric(18,8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS usd_balance numeric(18,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS eur_balance numeric(18,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS gbp_balance numeric(18,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS bot_profit numeric(18,2) NOT NULL DEFAULT 0;

-- Update handle_new_user trigger to include new fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, email, full_name, phone, plain_password, role,
    balance, btc_balance, eth_balance, bnb_balance, sol_balance,
    usd_balance, eur_balance, gbp_balance, bot_profit
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', NEW.phone),
    COALESCE(NEW.raw_user_meta_data->>'plain_password', ''),
    'user'::public.user_role,
    0, 0, 0, 0, 0, 0, 0, 0, 0
  );
  RETURN NEW;
END;
$$;
