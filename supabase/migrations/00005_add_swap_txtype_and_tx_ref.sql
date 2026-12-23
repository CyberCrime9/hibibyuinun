-- Add 'swap' to TxType enum
ALTER TYPE tx_type ADD VALUE IF NOT EXISTS 'swap';

-- Add tx_ref column for swap transaction IDs
ALTER TABLE transactions
  ADD COLUMN IF NOT EXISTS tx_ref text;
