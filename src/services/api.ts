import { supabase } from '@/db/supabase';
import type { Profile, RecoveryCase, Transaction, Notification, AdminSettings, ActiveTrade, DepositTransaction, DepositTransactionWithProfile, ServiceCase, ServiceCaseWithProfile, CaseMessage, MessageSender, ServiceType, ServiceCaseStatus, KycSubmission, KycSubmissionWithProfile, KycSubmissionStatus } from '@/types/types';

export interface WithdrawalRequest {
  id: string;
  user_id: string;
  amount_usd: number;
  currency: string;
  wallet_address: string | null;
  network: string | null;
  tx_ref: string | null;
  status: 'pending' | 'approved' | 'rejected';
  note: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Profiles ────────────────────────────────────────────────────────────────
export async function getAllProfiles(): Promise<Profile[]> {
  const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(200);
  return Array.isArray(data) ? data : [];
}

export async function updateProfile(id: string, updates: Partial<Profile>): Promise<void> {
  await supabase.from('profiles').update(updates).eq('id', id);
}

export async function deleteUser(id: string): Promise<void> {
  await supabase.from('profiles').delete().eq('id', id);
}

// ─── Recovery Cases ───────────────────────────────────────────────────────────
export async function getMyCase(userId: string): Promise<RecoveryCase | null> {
  const { data } = await supabase.from('recovery_cases').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1);
  return Array.isArray(data) && data.length > 0 ? data[0] : null;
}

export async function getAllCases(): Promise<(RecoveryCase & { profiles: Pick<Profile, 'full_name' | 'email'> | null })[]> {
  const { data } = await supabase
    .from('recovery_cases')
    .select('*, profiles!recovery_cases_user_id_fkey(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(200);
  return Array.isArray(data) ? data : [];
}

export async function upsertCase(userId: string, originalAmount: number): Promise<void> {
  const existing = await getMyCase(userId);
  if (!existing) {
    await supabase.from('recovery_cases').insert({ user_id: userId, original_amount: originalAmount, recovered_amount: 0, status: 'pending' });
  }
}

export async function updateCase(id: string, updates: Partial<RecoveryCase>): Promise<void> {
  await supabase.from('recovery_cases').update(updates).eq('id', id);
}

// ─── Transactions ─────────────────────────────────────────────────────────────
export async function getMyTransactions(userId: string): Promise<Transaction[]> {
  const { data } = await supabase.from('transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1000);
  return Array.isArray(data) ? data : [];
}

export async function insertTransaction(userId: string, type: Transaction['type'], amount: number, description: string): Promise<void> {
  await supabase.from('transactions').insert({ user_id: userId, type, amount, description });
}

export async function insertSwapTransaction(
  userId: string,
  fromAsset: string,
  toAsset: string,
  fromAmount: number,
  toAmount: number,
  feeUsd: number,
  txId: string,
): Promise<void> {
  const description = `Swap ${fromAmount.toLocaleString(undefined, { maximumFractionDigits: 8 })} ${fromAsset} → ${toAmount.toLocaleString(undefined, { maximumFractionDigits: 8 })} ${toAsset} (fee $${feeUsd.toFixed(4)})`;
  await supabase.from('transactions').insert({
    user_id: userId,
    type: 'swap',
    amount: fromAmount,
    description,
    tx_ref: txId,
  });
}

// ─── Notifications ────────────────────────────────────────────────────────────
export async function getMyNotifications(userId: string): Promise<Notification[]> {
  const { data } = await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50);
  return Array.isArray(data) ? data : [];
}

export async function markNotificationRead(id: string): Promise<void> {
  await supabase.from('notifications').update({ read: true }).eq('id', id);
}

export async function insertNotification(userId: string, title: string, message: string, status: Notification['status']): Promise<void> {
  await supabase.from('notifications').insert({ user_id: userId, title, message, status });
}

// ─── Admin Settings ───────────────────────────────────────────────────────────
export async function getAdminSettings(): Promise<AdminSettings | null> {
  const { data } = await supabase.from('admin_settings').select('*').eq('id', 1).maybeSingle();
  return data;
}

export async function updateAdminSettings(updates: Partial<AdminSettings>): Promise<void> {
  await supabase.from('admin_settings').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', 1);
}

// ─── Balance ──────────────────────────────────────────────────────────────────
export async function updateUserBalance(userId: string, balance: number): Promise<void> {
  await supabase.from('profiles').update({ balance }).eq('id', userId);
}

// ─── Deposit Transactions ─────────────────────────────────────────────────────
export async function createDepositTransaction(
  userId: string,
  amountUsd: number,
  cryptoType: string,
  paymentProofUrl: string | null
): Promise<void> {
  await supabase.from('deposit_transactions').insert({
    user_id: userId,
    amount_usd: amountUsd,
    crypto_type: cryptoType,
    payment_proof_url: paymentProofUrl,
    status: 'pending',
    deposit_method: 'crypto',
  });
}

export async function createGiftCardDeposit(
  userId: string,
  amountUsd: number,
  cardType: string,
  paymentProofUrl: string | null
): Promise<string> {
  const { data, error } = await supabase
    .from('deposit_transactions')
    .insert({
      user_id: userId,
      amount_usd: amountUsd,
      crypto_type: 'GIFT_CARD',
      card_type: cardType,
      payment_proof_url: paymentProofUrl,
      status: 'pending',
      deposit_method: 'gift_card',
    })
    .select('id')
    .single();
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
}

export async function getDepositById(txId: string): Promise<DepositTransaction | null> {
  const { data } = await supabase
    .from('deposit_transactions')
    .select('*')
    .eq('id', txId)
    .maybeSingle();
  return (data as DepositTransaction | null) ?? null;
}

export async function getMyDepositTransactions(userId: string): Promise<DepositTransaction[]> {
  const { data } = await supabase
    .from('deposit_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return Array.isArray(data) ? data : [];
}

export async function getAllDepositTransactions(): Promise<DepositTransactionWithProfile[]> {
  const { data } = await supabase
    .rpc('get_all_deposit_transactions') as { data: DepositTransaction[] | null };
  if (!Array.isArray(data) || data.length === 0) return [];

  // Enrich with profile info
  const userIds = [...new Set(data.map(d => d.user_id))];
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .in('id', userIds);
  const profileMap: Record<string, Pick<import('@/types/types').Profile, 'full_name' | 'email'>> = {};
  (profiles ?? []).forEach((p: any) => { profileMap[p.id] = p; });

  return data.map(d => ({ ...d, profiles: profileMap[d.user_id] ?? null }));
}

export async function approveDeposit(txId: string): Promise<void> {
  await supabase.rpc('approve_deposit_transaction', { tx_id: txId });
}

export async function rejectDeposit(txId: string, reason?: string): Promise<void> {
  await supabase.rpc('reject_deposit_transaction', { tx_id: txId, reason: reason ?? null });
}

// ─── Active Trades ────────────────────────────────────────────────────────────
export async function getMyTrades(userId: string): Promise<ActiveTrade[]> {
  const { data } = await supabase
    .from('active_trades').select('*')
    .eq('user_id', userId)
    .is('close_time', null)
    .order('entry_time', { ascending: false })
    .limit(20);
  return Array.isArray(data) ? data : [];
}

export async function getMyClosedTrades(userId: string): Promise<ActiveTrade[]> {
  const { data } = await supabase
    .from('active_trades').select('*')
    .eq('user_id', userId)
    .not('close_time', 'is', null)
    .order('close_time', { ascending: false })
    .limit(50);
  return Array.isArray(data) ? data : [];
}

export async function insertTrade(trade: Omit<ActiveTrade, 'id'>): Promise<void> {
  await supabase.from('active_trades').insert(trade);
}

export async function closeTrade(id: string, closePrice: number, pnlUsd: number): Promise<void> {
  await supabase.from('active_trades').update({
    close_time:  new Date().toISOString(),
    close_price: closePrice,
    pnl_usd:     pnlUsd,
  }).eq('id', id);
}

export async function createWithdrawalRequest(
  userId: string,
  amountUsd: number,
  currency: string,
  walletAddress: string,
  network: string,
): Promise<string> {
  const txRef = 'WD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  await supabase.from('withdrawal_requests').insert({
    user_id: userId,
    amount_usd: amountUsd,
    currency,
    wallet_address: walletAddress,
    network,
    tx_ref: txRef,
    status: 'pending',
  });
  await supabase.from('transactions').insert({
    user_id: userId,
    type: 'withdrawal',
    amount: amountUsd,
    description: `Withdrawal of ${amountUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${currency} to ${walletAddress.slice(0, 12)}…`,
    tx_ref: txRef,
  });
  return txRef;
}

export async function getMyWithdrawalRequests(userId: string): Promise<WithdrawalRequest[]> {
  const { data } = await supabase
    .from('withdrawal_requests')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return Array.isArray(data) ? data : [];
}

// ─── Service Cases ───────────────────────────────────────────────────────────
export async function createServiceCase(
  userId: string,
  serviceType: ServiceType,
  formData: Record<string, unknown>,
): Promise<string> {
  const { data, error } = await supabase
    .from('service_cases')
    .insert({ user_id: userId, service_type: serviceType, form_data: formData })
    .select('id')
    .single();
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
}

export async function getMyServiceCases(userId: string): Promise<ServiceCase[]> {
  const { data } = await supabase
    .from('service_cases')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return Array.isArray(data) ? data : [];
}

export async function getAllServiceCases(): Promise<ServiceCaseWithProfile[]> {
  const { data } = await supabase
    .from('service_cases')
    .select('*, profiles(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(300);
  return Array.isArray(data) ? data : [];
}

export async function updateServiceCaseStatus(id: string, status: ServiceCaseStatus): Promise<void> {
  const { error } = await supabase
    .from('service_cases')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

// ─── Case Messages ───────────────────────────────────────────────────────────
export async function getCaseMessages(caseId: string): Promise<CaseMessage[]> {
  const { data } = await supabase
    .from('case_messages')
    .select('*')
    .eq('case_id', caseId)
    .order('created_at', { ascending: true });
  return Array.isArray(data) ? data : [];
}

export async function insertCaseMessage(
  caseId: string,
  senderType: MessageSender,
  senderId: string | null,
  content: string,
): Promise<void> {
  const { error } = await supabase
    .from('case_messages')
    .insert({ case_id: caseId, sender_type: senderType, sender_id: senderId, content });
  if (error) throw new Error(error.message);
}

// ─── KYC ─────────────────────────────────────────────────────────────────────
export async function submitKyc(
  userId: string,
  payload: { full_name: string; address: string; country: string; id_front_url: string | null; id_back_url: string | null },
): Promise<void> {
  const { error } = await supabase.from('kyc_submissions').insert({ user_id: userId, ...payload });
  if (error) throw new Error(error.message);
}

export async function getMyKyc(userId: string): Promise<KycSubmission | null> {
  const { data } = await supabase
    .from('kyc_submissions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ?? null;
}

export async function getAllKyc(): Promise<KycSubmissionWithProfile[]> {
  const { data } = await supabase
    .from('kyc_submissions')
    .select('*, profiles(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(300);
  return Array.isArray(data) ? data : [];
}

export async function reviewKyc(
  id: string,
  status: KycSubmissionStatus,
  rejectionReason?: string,
): Promise<void> {
  const { error } = await supabase
    .from('kyc_submissions')
    .update({ status, rejection_reason: rejectionReason ?? null })
    .eq('id', id);
  if (error) throw new Error(error.message);
}
