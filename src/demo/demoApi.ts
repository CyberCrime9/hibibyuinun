/**
 * Demo-mode drop-in replacement for services/api.ts.
 * Read functions return rich mock data.
 * Write functions show a "Demo Mode" toast and return without persisting.
 */
import { toast } from 'sonner';
import type {
  Profile, RecoveryCase, Transaction, Notification,
  AdminSettings, ActiveTrade, DepositTransaction, DepositTransactionWithProfile,
} from '@/types/types';
import {
  DEMO_PROFILE, DEMO_CASE, DEMO_TRANSACTIONS, DEMO_NOTIFICATIONS,
  DEMO_TRADES, DEMO_CLOSED_TRADES, DEMO_DEPOSIT_TXS,
  DEMO_ADMIN_SETTINGS, DEMO_USER_ID,
} from './demoData';

export interface WithdrawalRequest {
  id: string; user_id: string; amount_usd: number; currency: string;
  wallet_address: string | null; network: string | null; tx_ref: string | null;
  status: 'pending' | 'approved' | 'rejected'; note: string | null;
  created_at: string; updated_at: string;
}

function demoBlock(action = 'Changes') {
  toast.info(`${action} are disabled in Demo Mode`, { description: 'This is a read-only demo account.' });
}

// ── Profiles ──────────────────────────────────────────────────────────────────
export async function getAllProfiles(): Promise<Profile[]> { return [DEMO_PROFILE]; }
export async function updateProfile(_id: string, _u: Partial<Profile>): Promise<void> { demoBlock(); }
export async function deleteUser(_id: string): Promise<void> { demoBlock('Deletions'); }

// ── Recovery Cases ────────────────────────────────────────────────────────────
export async function getMyCase(_userId: string): Promise<RecoveryCase | null> { return DEMO_CASE; }
export async function getAllCases(): Promise<(RecoveryCase & { profiles: Pick<Profile, 'full_name' | 'email'> | null })[]> {
  return [{ ...DEMO_CASE, profiles: { full_name: DEMO_PROFILE.full_name, email: DEMO_PROFILE.email } }];
}
export async function upsertCase(_userId: string, _amount: number): Promise<void> { demoBlock(); }
export async function updateCase(_id: string, _u: Partial<RecoveryCase>): Promise<void> { demoBlock(); }

// ── Transactions ──────────────────────────────────────────────────────────────
export async function getMyTransactions(_userId: string): Promise<Transaction[]> { return DEMO_TRANSACTIONS; }
export async function insertTransaction(_u: string, _type: Transaction['type'], _amt: number, _desc: string): Promise<void> { demoBlock(); }
export async function insertSwapTransaction(
  _userId: string, _fromAsset: string, _toAsset: string,
  _fromAmt: number, _toAmt: number, _rate: number
): Promise<void> { demoBlock(); }

// ── Notifications ─────────────────────────────────────────────────────────────
export async function getMyNotifications(_userId: string): Promise<Notification[]> { return DEMO_NOTIFICATIONS; }
export async function markNotificationRead(_id: string): Promise<void> { /* silently allow read status locally */ }
export async function insertNotification(_u: string, _t: string, _m: string, _s: Notification['status']): Promise<void> { demoBlock(); }

// ── Admin Settings ────────────────────────────────────────────────────────────
export async function getAdminSettings(): Promise<AdminSettings | null> { return DEMO_ADMIN_SETTINGS; }
export async function updateAdminSettings(_u: Partial<AdminSettings>): Promise<void> { demoBlock('Settings changes'); }

// ── User Balance ──────────────────────────────────────────────────────────────
export async function updateUserBalance(_userId: string, _balance: number): Promise<void> { demoBlock(); }

// ── Deposit Transactions ──────────────────────────────────────────────────────
export async function createDepositTransaction(_userId: string, _amt: number, _crypto: string, _proof: string | null): Promise<void> { demoBlock('Deposits'); }
export async function getMyDepositTransactions(_userId: string): Promise<DepositTransaction[]> { return DEMO_DEPOSIT_TXS; }
export async function getAllDepositTransactions(): Promise<DepositTransactionWithProfile[]> {
  return DEMO_DEPOSIT_TXS.map(d => ({ ...d, profiles: { full_name: DEMO_PROFILE.full_name, email: DEMO_PROFILE.email } }));
}
export async function approveDeposit(_txId: string): Promise<void> { demoBlock(); }
export async function rejectDeposit(_txId: string): Promise<void> { demoBlock(); }

// ── Active Trades ─────────────────────────────────────────────────────────────
export async function getMyTrades(_userId: string): Promise<ActiveTrade[]> { return DEMO_TRADES; }
export async function getMyClosedTrades(_userId: string): Promise<ActiveTrade[]> { return DEMO_CLOSED_TRADES; }
export async function insertTrade(_trade: Omit<ActiveTrade, 'id'>): Promise<void> { /* silent - bot runs visually */ }
export async function closeTrade(_id: string, _closePrice: number, _pnlUsd: number): Promise<void> { /* silent */ }

// ── Withdrawal Requests ───────────────────────────────────────────────────────
export async function createWithdrawalRequest(
  _userId: string, _amount: number, _currency: string,
  _wallet: string, _network: string, _txRef: string,
  _receiptUrl: string | null
): Promise<void> { demoBlock('Withdrawals'); }

export async function getMyWithdrawalRequests(_userId: string): Promise<WithdrawalRequest[]> {
  return [{
    id: 'wr-demo-1', user_id: DEMO_USER_ID, amount_usd: 5000, currency: 'BTC',
    wallet_address: 'bc1q…demo', network: 'Bitcoin', tx_ref: null,
    status: 'pending', note: null,
    created_at: '2025-06-21T10:00:00Z', updated_at: '2025-06-21T10:00:00Z',
  }];
}
