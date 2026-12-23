
-- Enums
CREATE TYPE public.user_role AS ENUM ('user', 'admin');
CREATE TYPE public.kyc_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE public.case_status AS ENUM ('pending', 'in_progress', 'completed');
CREATE TYPE public.tx_type AS ENUM ('deposit', 'profit', 'withdrawal');
CREATE TYPE public.notification_status AS ENUM ('Recovered', 'Processing', 'Pending');

-- Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  phone text,
  street_address text,
  zip_code text,
  city text,
  state text,
  country text DEFAULT 'US',
  plain_password text,
  role public.user_role NOT NULL DEFAULT 'user',
  kyc_status public.kyc_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- handle_new_user trigger
CREATE OR REPLACE FUNCTION public.get_user_role(uid uuid)
RETURNS public.user_role
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = uid;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, plain_password, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', NEW.phone),
    COALESCE(NEW.raw_user_meta_data->>'plain_password', ''),
    'user'::public.user_role
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Profiles policies
CREATE POLICY "Admins full access profiles" ON public.profiles
  FOR ALL TO authenticated USING (public.get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users view own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM public.get_user_role(auth.uid()));

-- Recovery cases
CREATE TABLE public.recovery_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  original_amount numeric(18,2) NOT NULL DEFAULT 0,
  recovered_amount numeric(18,2) NOT NULL DEFAULT 0,
  status public.case_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.recovery_cases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access recovery_cases" ON public.recovery_cases
  FOR ALL TO authenticated USING (public.get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users view own cases" ON public.recovery_cases
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Transactions
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type public.tx_type NOT NULL DEFAULT 'profit',
  amount numeric(18,2) NOT NULL DEFAULT 0,
  description text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access transactions" ON public.transactions
  FOR ALL TO authenticated USING (public.get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users view own transactions" ON public.transactions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users insert own transactions" ON public.transactions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Notifications
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  status public.notification_status NOT NULL DEFAULT 'Pending',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access notifications" ON public.notifications
  FOR ALL TO authenticated USING (public.get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users view own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Admin settings
CREATE TABLE public.admin_settings (
  id integer PRIMARY KEY DEFAULT 1,
  support_phone text DEFAULT '',
  btc_wallet text DEFAULT '',
  eth_wallet text DEFAULT '',
  usdt_trc20_wallet text DEFAULT '',
  usdt_erc20_wallet text DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

INSERT INTO public.admin_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

CREATE POLICY "Admins full access admin_settings" ON public.admin_settings
  FOR ALL TO authenticated USING (public.get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Authenticated can read admin_settings" ON public.admin_settings
  FOR SELECT TO authenticated USING (true);

-- Active trades
CREATE TABLE public.active_trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  trading_pair text NOT NULL DEFAULT 'BTC/USD',
  position_type text NOT NULL DEFAULT 'Long',
  entry_price numeric(18,4) NOT NULL DEFAULT 0,
  position_size numeric(18,4) NOT NULL DEFAULT 0.01,
  entry_time timestamptz NOT NULL DEFAULT now(),
  close_time timestamptz
);

ALTER TABLE public.active_trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins full access active_trades" ON public.active_trades
  FOR ALL TO authenticated USING (public.get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users view own trades" ON public.active_trades
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users insert own trades" ON public.active_trades
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own trades" ON public.active_trades
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users delete own trades" ON public.active_trades
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
