ALTER TABLE active_trades
  ADD COLUMN IF NOT EXISTS close_price numeric,
  ADD COLUMN IF NOT EXISTS pnl_usd    numeric;
