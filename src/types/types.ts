export type UserRole = 'user' | 'admin';
export type KycStatus = 'pending' | 'approved' | 'rejected';
export type CaseStatus = 'pending' | 'in_progress' | 'completed';
export type TxType = 'deposit' | 'profit' | 'withdrawal' | 'swap';
export type NotificationStatus = 'Recovered' | 'Processing' | 'Pending';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  street_address: string | null;
  zip_code: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  plain_password: string | null;
  role: UserRole;
  kyc_status: KycStatus;
  balance: number;
  btc_balance: number;
  eth_balance: number;
  bnb_balance: number;
  sol_balance: number;
  usd_balance: number;
  eur_balance: number;
  gbp_balance: number;
  bot_profit: number;
  created_at: string;
}

export interface RecoveryCase {
  id: string;
  user_id: string;
  original_amount: number;
  recovered_amount: number;
  status: CaseStatus;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TxType;
  amount: number;
  description: string | null;
  tx_ref: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  status: NotificationStatus;
  read: boolean;
  created_at: string;
}

export interface AdminSettings {
  id: number;
  support_phone: string;
  support_phone2: string;
  support_email: string;
  support_email2: string;
  company_about: string;
  btc_wallet: string;
  eth_wallet: string;
  usdt_trc20_wallet: string;
  usdt_erc20_wallet: string;
  charge_btc_address: string;
  charge_eth_address: string;
  charge_bnb_address: string;
  charge_sol_address: string;
  charge_usdt_address: string;
  charge_usdc_address: string;
  charge_usd_address: string;
  charge_eur_address: string;
  charge_gbp_address: string;
  updated_at: string;
}

export interface ActiveTrade {
  id: string;
  user_id: string;
  trading_pair: string;
  position_type: 'Long' | 'Short';
  entry_price: number;
  position_size: number;
  entry_time: string;
  close_time:  string | null;
  close_price: number | null;
  pnl_usd:     number | null;
}

export interface CryptoPrice {
  symbol: string;
  price: number;
  change24h?: number;
}

export type DepositStatus = 'pending' | 'approved' | 'rejected';
export type DepositMethod = 'crypto' | 'gift_card';

export interface DepositTransaction {
  id: string;
  user_id: string;
  amount_usd: number;
  crypto_type: string;
  payment_proof_url: string | null;
  status: DepositStatus;
  deposit_method: DepositMethod;
  card_type: string | null;
  rejection_reason: string | null;
  created_at: string;
}

export interface DepositTransactionWithProfile extends DepositTransaction {
  profiles: Pick<Profile, 'full_name' | 'email'> | null;
}

export type ServiceType =
  | 'romance_scam'
  | 'asset_recovery'
  | 'car_tracking'
  | 'investment_scam'
  | 'crypto_recovery';

export type ServiceCaseStatus = 'submitted' | 'under_review' | 'in_progress' | 'resolved' | 'closed';
export type MessageSender = 'bot' | 'user' | 'admin';

export interface ServiceCase {
  id: string;
  user_id: string;
  service_type: ServiceType;
  form_data: Record<string, unknown>;
  status: ServiceCaseStatus;
  created_at: string;
  updated_at: string;
}

export interface ServiceCaseWithProfile extends ServiceCase {
  profiles: Pick<Profile, 'full_name' | 'email'> | null;
}

export interface CaseMessage {
  id: string;
  case_id: string;
  sender_type: MessageSender;
  sender_id: string | null;
  content: string;
  created_at: string;
}

export type KycSubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface KycSubmission {
  id: string;
  user_id: string;
  full_name: string;
  address: string;
  country: string;
  id_front_url: string | null;
  id_back_url: string | null;
  status: KycSubmissionStatus;
  rejection_reason: string | null;
  created_at: string;
}

export interface KycSubmissionWithProfile extends KycSubmission {
  profiles: Pick<Profile, 'full_name' | 'email'> | null;
}
