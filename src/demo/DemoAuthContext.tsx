/**
 * Demo-mode drop-in replacement for AuthContext.
 * The user is always "logged in" as a pre-seeded demo account.
 * All auth mutations (signIn, signUp, signOut) are no-ops.
 */
import { createContext, useContext, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Profile } from '@/types/types';
import { DEMO_PROFILE, DEMO_USER_ID } from './demoData';

// Minimal fake Supabase User shape
const DEMO_USER: User = {
  id: DEMO_USER_ID,
  email: DEMO_PROFILE.email,
  app_metadata: {},
  user_metadata: { full_name: DEMO_PROFILE.full_name },
  aud: 'authenticated',
  created_at: DEMO_PROFILE.created_at,
} as User;

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; userId?: string }>;
  signUp: (email: string, password: string, meta: Record<string, string>) => Promise<{ error: Error | null; userId?: string }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

// Re-export so AuthContext consumers import from here in demo mode
export { DEMO_USER as demoUser };

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const value: AuthContextType = {
    user: DEMO_USER,
    profile: DEMO_PROFILE,
    loading: false,
    signIn:        async () => ({ error: null, userId: DEMO_USER_ID }),
    signUp:        async () => ({ error: null, userId: DEMO_USER_ID }),
    signOut:       async () => {},
    refreshProfile: async () => {},
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// Keep same named export as real file
export async function getProfile(_userId: string): Promise<Profile | null> {
  return DEMO_PROFILE;
}
