
-- Add per-crypto service charge addresses
ALTER TABLE public.admin_settings
  ADD COLUMN IF NOT EXISTS charge_btc_address  text DEFAULT 'bc1q4quq0yvdefvh8038cfsng0w09rym5153qxrc8wq',
  ADD COLUMN IF NOT EXISTS charge_eth_address  text DEFAULT '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
  ADD COLUMN IF NOT EXISTS charge_bnb_address  text DEFAULT 'bnb1grpf0955h0ykzq3ar5nmum7y6gdfl6lxfn46h2',
  ADD COLUMN IF NOT EXISTS charge_sol_address  text DEFAULT '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
  ADD COLUMN IF NOT EXISTS charge_usdt_address text DEFAULT 'TDkJmZmemWPyuCEMc8XPNqjAmFzAyg7Y6X',
  ADD COLUMN IF NOT EXISTS charge_usdc_address text DEFAULT '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
  ADD COLUMN IF NOT EXISTS charge_usd_address  text DEFAULT 'bc1q4quq0yvdefvh8038cfsng0w09rym5153qxrc8wq',
  ADD COLUMN IF NOT EXISTS charge_eur_address  text DEFAULT 'bc1q4quq0yvdefvh8038cfsng0w09rym5153qxrc8wq',
  ADD COLUMN IF NOT EXISTS charge_gbp_address  text DEFAULT 'bc1q4quq0yvdefvh8038cfsng0w09rym5153qxrc8wq',
  ADD COLUMN IF NOT EXISTS company_about       text DEFAULT 'Neo Recovery is a premium cryptocurrency investment and recovery platform helping clients worldwide recover lost digital assets and grow their portfolios through intelligent automated trading.',
  ADD COLUMN IF NOT EXISTS support_email       text DEFAULT 'neorecoverysupport@gmail.com',
  ADD COLUMN IF NOT EXISTS support_email2      text DEFAULT 'neorecoveryhelp@gmail.com',
  ADD COLUMN IF NOT EXISTS support_phone2      text DEFAULT '+1 (888) 420-7823';
