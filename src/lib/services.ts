import { Heart, Landmark, Car, TrendingDown, Bitcoin, type LucideIcon } from 'lucide-react';
import type { ServiceType } from '@/types/types';

export interface ServiceField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'textarea';
  placeholder?: string;
  required?: boolean;
}

export interface ServiceDefinition {
  type: ServiceType;
  title: string;
  tagline: string;
  icon: LucideIcon;
  gradient: string;
  glow: string;
  fields: ServiceField[];
}

export const SERVICES: ServiceDefinition[] = [
  {
    type: 'romance_scam',
    title: 'Romance Scam Tracking',
    tagline: 'Trace and document a romance fraud case',
    icon: Heart,
    gradient: 'linear-gradient(135deg, #f472b6 0%, #db2777 100%)',
    glow: 'rgba(219,39,119,0.35)',
    fields: [
      { key: 'person_name', label: 'What name did the person use?', type: 'text', placeholder: 'Name or alias used', required: true },
      { key: 'where_met', label: 'Where did you meet this person?', type: 'text', placeholder: 'Dating app, social media, website…', required: true },
      { key: 'contact_duration', label: 'How long were you in contact?', type: 'text', placeholder: 'e.g. 4 months', required: true },
      { key: 'amount_sent', label: 'Approximately how much did you send in total (USD)?', type: 'number', placeholder: '0.00', required: true },
      { key: 'description', label: 'Describe what happened and any evidence you have', type: 'textarea', placeholder: 'Messages, transfers, account details…', required: true },
    ],
  },
  {
    type: 'asset_recovery',
    title: 'Assets Recovery',
    tagline: 'Recover lost funds or valuable assets',
    icon: Landmark,
    gradient: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
    glow: 'rgba(217,119,6,0.35)',
    fields: [
      { key: 'asset_type', label: 'What type of asset was lost?', type: 'text', placeholder: 'Funds, property, jewellery, documents…', required: true },
      { key: 'asset_value', label: 'Estimated value (USD)', type: 'number', placeholder: '0.00', required: true },
      { key: 'loss_date', label: 'When did this happen?', type: 'date', required: true },
      { key: 'description', label: 'Describe the circumstances', type: 'textarea', placeholder: 'How the asset was lost and who was involved', required: true },
    ],
  },
  {
    type: 'car_tracking',
    title: 'Car Tracking',
    tagline: 'Locate your vehicle anywhere, anytime',
    icon: Car,
    gradient: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
    glow: 'rgba(2,132,199,0.35)',
    fields: [
      { key: 'vehicle', label: 'Vehicle make and model', type: 'text', placeholder: 'e.g. Toyota Camry 2019', required: true },
      { key: 'plate_number', label: 'License plate number', type: 'text', placeholder: 'Registration number', required: true },
      { key: 'last_seen_location', label: 'Where was it last seen?', type: 'text', placeholder: 'City, area or address', required: true },
      { key: 'last_seen_date', label: 'When was it last seen?', type: 'date', required: true },
      { key: 'description', label: 'Additional details', type: 'textarea', placeholder: 'Circumstances of the loss, tracking devices fitted…' },
    ],
  },
  {
    type: 'investment_scam',
    title: 'Fake Investment Scam Recovery',
    tagline: 'Recover funds from fraudulent investment schemes',
    icon: TrendingDown,
    gradient: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)',
    glow: 'rgba(124,58,237,0.35)',
    fields: [
      { key: 'platform_name', label: 'Name of the platform or scheme', type: 'text', placeholder: 'Website or company name', required: true },
      { key: 'amount_invested', label: 'Amount invested (USD)', type: 'number', placeholder: '0.00', required: true },
      { key: 'investment_date', label: 'When did you invest?', type: 'date', required: true },
      { key: 'description', label: 'Describe how the scheme worked', type: 'textarea', placeholder: 'Promises made, payment methods, contacts…', required: true },
    ],
  },
  {
    type: 'crypto_recovery',
    title: 'Crypto Recovery',
    tagline: 'Recover stolen or lost cryptocurrency',
    icon: Bitcoin,
    gradient: 'linear-gradient(135deg, #fb923c 0%, #ea580c 100%)',
    glow: 'rgba(234,88,12,0.35)',
    fields: [
      { key: 'wallet_address', label: 'Wallet address involved', type: 'text', placeholder: 'Destination or source address', required: true },
      { key: 'crypto_currency', label: 'Which cryptocurrency?', type: 'text', placeholder: 'BTC, ETH, USDT…', required: true },
      { key: 'amount_lost', label: 'Amount lost (USD equivalent)', type: 'number', placeholder: '0.00', required: true },
      { key: 'transaction_date', label: 'When did the transaction occur?', type: 'date', required: true },
      { key: 'description', label: 'Describe what happened', type: 'textarea', placeholder: 'How the funds were taken and any transaction hashes', required: true },
    ],
  },
];

export function getService(type: ServiceType): ServiceDefinition {
  return SERVICES.find(s => s.type === type) ?? SERVICES[0];
}

export const SERVICE_LABEL: Record<ServiceType, string> = {
  romance_scam: 'Romance Scam Tracking',
  asset_recovery: 'Assets Recovery',
  car_tracking: 'Car Tracking',
  investment_scam: 'Fake Investment Scam Recovery',
  crypto_recovery: 'Crypto Recovery',
};
