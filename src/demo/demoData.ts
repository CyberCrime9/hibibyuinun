import type { Profile, RecoveryCase, Transaction, Notification, AdminSettings, ActiveTrade, DepositTransaction } from '@/types/types';
import type { WithdrawalRequest } from '@/services/api';

export const DEMO_USER_ID = 'demo-user-00000000-0000-0000-0000-000000000001';

export const DEMO_PROFILE: Profile = {
  id: DEMO_USER_ID,
  email: 'demo@neorecovery.com',
  full_name: 'Alex Johnson',
  phone: '+1 (555) 012-3456',
  country: 'United States',
  street_address: '123 Maple Street',
  zip_code: '10001',
  city: 'New York',
  state: 'NY',
  plain_password: null,
  balance: 184250.00,
  role: 'user',
  kyc_status: 'approved',
  created_at: '2024-01-15T10:00:00Z',
  btc_balance: 1.42,
  eth_balance: 8.75,
  bnb_balance: 32.5,
  sol_balance: 210.0,
  usd_balance: 12400.00,
  eur_balance: 8300.00,
  gbp_balance: 5100.00,
  bot_profit: 24680.50,
};

export const DEMO_CASE: RecoveryCase = {
  id: 'case-demo-001',
  user_id: DEMO_USER_ID,
  original_amount: 95000,
  recovered_amount: 72350,
  status: 'in_progress',
  created_at: '2024-02-01T09:00:00Z',
};

export const DEMO_TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', user_id: DEMO_USER_ID, type: 'profit',  amount: 4820.00,  description: 'Bot profit cycle #38', tx_ref: null, created_at: '2025-06-20T10:00:00Z' },
  { id: 'tx-2', user_id: DEMO_USER_ID, type: 'profit',  amount: 3150.75,  description: 'Bot profit cycle #37', tx_ref: null, created_at: '2025-06-18T10:00:00Z' },
  { id: 'tx-3', user_id: DEMO_USER_ID, type: 'deposit', amount: 25000.00, description: 'Deposit – Bitcoin',    tx_ref: null, created_at: '2025-06-10T08:30:00Z' },
  { id: 'tx-4', user_id: DEMO_USER_ID, type: 'profit',  amount: 2980.20,  description: 'Bot profit cycle #36', tx_ref: null, created_at: '2025-06-08T10:00:00Z' },
  { id: 'tx-5', user_id: DEMO_USER_ID, type: 'profit',  amount: 5400.00,  description: 'Bot profit cycle #35', tx_ref: null, created_at: '2025-06-05T10:00:00Z' },
  { id: 'tx-6', user_id: DEMO_USER_ID, type: 'deposit', amount: 50000.00, description: 'Deposit – USDT',       tx_ref: null, created_at: '2025-05-28T12:00:00Z' },
  { id: 'tx-7', user_id: DEMO_USER_ID, type: 'profit',  amount: 6100.00,  description: 'Bot profit cycle #34', tx_ref: null, created_at: '2025-05-22T10:00:00Z' },
  { id: 'tx-8', user_id: DEMO_USER_ID, type: 'profit',  amount: 2329.55,  description: 'Bot profit cycle #33', tx_ref: null, created_at: '2025-05-15T10:00:00Z' },
];

export const DEMO_NOTIFICATIONS: Notification[] = [
  { id: 'n-1', user_id: DEMO_USER_ID, title: 'Bot Profit Credited', message: 'Your trading bot has generated $4,820 in profits this cycle.', status: 'Recovered', read: false, created_at: '2025-06-20T10:05:00Z' },
  { id: 'n-2', user_id: DEMO_USER_ID, title: 'KYC Verified', message: 'Your identity has been successfully verified. Full trading access granted.', status: 'Recovered', read: true, created_at: '2025-06-12T09:00:00Z' },
  { id: 'n-3', user_id: DEMO_USER_ID, title: 'Deposit Confirmed', message: 'Your deposit of $25,000 (Bitcoin) has been confirmed and credited.', status: 'Recovered', read: true, created_at: '2025-06-10T08:45:00Z' },
  { id: 'n-4', user_id: DEMO_USER_ID, title: 'Recovery Case Update', message: 'Your recovery case has been updated. $72,350 has been recovered so far.', status: 'Processing', read: true, created_at: '2025-05-20T14:10:00Z' },
];

export const DEMO_TRADES: ActiveTrade[] = [
  { id: 't-1', user_id: DEMO_USER_ID, trading_pair: 'BTC/USD', position_type: 'Long',  entry_price: 67820.00, position_size: 0.8, entry_time: new Date(Date.now() - 3600000 * 2).toISOString(), close_time: null, close_price: null, pnl_usd: null },
  { id: 't-2', user_id: DEMO_USER_ID, trading_pair: 'ETH/USD', position_type: 'Long',  entry_price: 3420.50,  position_size: 4.0, entry_time: new Date(Date.now() - 3600000 * 5).toISOString(), close_time: null, close_price: null, pnl_usd: null },
  { id: 't-3', user_id: DEMO_USER_ID, trading_pair: 'SOL/USD', position_type: 'Short', entry_price: 148.20,   position_size: 50,  entry_time: new Date(Date.now() - 3600000 * 1).toISOString(), close_time: null, close_price: null, pnl_usd: null },
];

export const DEMO_CLOSED_TRADES: ActiveTrade[] = [
  { id: 'ct-1', user_id: DEMO_USER_ID, trading_pair: 'BTC/USD', position_type: 'Long',  entry_price: 65000, position_size: 1.0, entry_time: '2025-06-18T10:00:00Z', close_time: '2025-06-19T10:00:00Z', close_price: 67500, pnl_usd: 2500 },
  { id: 'ct-2', user_id: DEMO_USER_ID, trading_pair: 'ETH/USD', position_type: 'Short', entry_price: 3600,  position_size: 5.0, entry_time: '2025-06-17T08:00:00Z', close_time: '2025-06-17T20:00:00Z', close_price: 3490, pnl_usd: 550  },
  { id: 'ct-3', user_id: DEMO_USER_ID, trading_pair: 'BNB/USD', position_type: 'Long',  entry_price: 580,   position_size: 20,  entry_time: '2025-06-15T12:00:00Z', close_time: '2025-06-16T12:00:00Z', close_price: 612, pnl_usd: 640  },
  { id: 'ct-4', user_id: DEMO_USER_ID, trading_pair: 'SOL/USD', position_type: 'Long',  entry_price: 138,   position_size: 100, entry_time: '2025-06-14T09:00:00Z', close_time: '2025-06-15T09:00:00Z', close_price: 150, pnl_usd: 1200 },
];

export const DEMO_DEPOSIT_TXS: DepositTransaction[] = [
  { id: 'dep-1', user_id: DEMO_USER_ID, amount_usd: 25000, crypto_type: 'BTC',  payment_proof_url: null, status: 'approved', deposit_method: 'crypto', card_type: null, rejection_reason: null, created_at: '2025-06-10T08:30:00Z' },
  { id: 'dep-2', user_id: DEMO_USER_ID, amount_usd: 50000, crypto_type: 'USDT', payment_proof_url: null, status: 'approved', deposit_method: 'crypto', card_type: null, rejection_reason: null, created_at: '2025-05-28T12:00:00Z' },
];

export const DEMO_WITHDRAWAL_REQUESTS: WithdrawalRequest[] = [
  { id: 'wr-1', user_id: DEMO_USER_ID, amount_usd: 5000, currency: 'BTC', wallet_address: 'bc1q…demo', network: 'Bitcoin', tx_ref: null, status: 'pending', note: null, created_at: '2025-06-21T10:00:00Z', updated_at: '2025-06-21T10:00:00Z' },
];

export const DEMO_ADMIN_SETTINGS: AdminSettings = {
  id: 1,
  support_phone: '+1 (800) NEO-HELP',
  support_phone2: '+1 (888) 420-7823',
  support_email: 'neorecoverysupport@gmail.com',
  support_email2: 'neorecoveryhelp@gmail.com',
  company_about: 'Neo Recovery is a premium cryptocurrency investment and recovery platform helping clients worldwide recover lost digital assets and grow their portfolios through intelligent automated trading.',
  btc_wallet: 'bc1qky8demo0000000000000000000000000000demo',
  eth_wallet: '0xDEMO000000000000000000000000000000000000',
  usdt_trc20_wallet: 'TDEMOdemo00000000000000000000000000demo',
  usdt_erc20_wallet: '0xDEMO000000000000000000000000000000000001',
  charge_btc_address: 'bc1qdemo00000000000000000000000000000000demo',
  charge_eth_address: '0xDEMO111111111111111111111111111111111111',
  charge_bnb_address: 'bnb1demo0000000000000000000000000000000demo',
  charge_sol_address: 'DEMOdemo0000000000000000000000000000000000',
  charge_usdt_address: 'TDEMOcharge00000000000000000000000000demo',
  charge_usdc_address: '0xDEMO222222222222222222222222222222222222',
  charge_usd_address: 'bc1qdemo000usd0000000000000000000000000demo',
  charge_eur_address: 'bc1qdemo000eur0000000000000000000000000demo',
  charge_gbp_address: 'bc1qdemo000gbp0000000000000000000000000demo',
  updated_at: '2025-06-22T00:00:00Z',
};
