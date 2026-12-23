import { useEffect, useState, useCallback } from 'react';
import { Eye, EyeOff, Trash2, Search, Globe, Pencil, Check, X, Wallet } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllProfiles, deleteUser, updateProfile, updateUserBalance, insertNotification } from '@/services/api';
import type { Profile } from '@/types/types';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

const KYC_OPTS = ['pending', 'approved', 'rejected'] as const;
type KycFilter = 'all' | 'pending' | 'approved' | 'rejected';

export default function AdminUsers() {
  const [profiles, setProfiles]       = useState<Profile[]>([]);
  const [filtered, setFiltered]       = useState<Profile[]>([]);
  const [search, setSearch]           = useState('');
  const [kycFilter, setKycFilter]     = useState<KycFilter>('all');
  const [loading, setLoading]         = useState(true);
  const [revealedPw, setRevealedPw]   = useState<Record<string, boolean>>({});
  const [editingBalance, setEditingBalance] = useState<string | null>(null);
  const [balanceValue, setBalanceValue]     = useState<string>('');
  const [walletDialogOpen, setWalletDialogOpen] = useState(false);
  const [walletProfile, setWalletProfile]       = useState<Profile | null>(null);
  const [walletValues, setWalletValues]         = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const data = await getAllProfiles();
    setProfiles(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(profiles.filter(p => {
      const matchSearch =
        (p.full_name ?? '').toLowerCase().includes(q) ||
        (p.email ?? '').toLowerCase().includes(q) ||
        (p.phone ?? '').toLowerCase().includes(q) ||
        (p.country ?? '').toLowerCase().includes(q);
      const matchKyc = kycFilter === 'all' || p.kyc_status === kycFilter;
      return matchSearch && matchKyc;
    }));
  }, [search, profiles, kycFilter]);

  const handleDelete = async (id: string) => {
    await deleteUser(id);
    setProfiles(prev => prev.filter(p => p.id !== id));
    toast.success('User deleted');
  };

  const handleKyc = async (id: string, status: Profile['kyc_status']) => {
    await updateProfile(id, { kyc_status: status });
    setProfiles(prev => prev.map(p => p.id === id ? { ...p, kyc_status: status } : p));
    if (status === 'approved') {
      await insertNotification(
        id,
        'Profile Verification Approved',
        'Congratulations! Your identity has been successfully verified. Your Neo Recovery account is now fully active and your case is under active review by our Recovery & Dispute Resolution Team.',
        'Processing',
      );
    }
    toast.success(`KYC status updated to ${status}`);
  };

  const startEditBalance = (p: Profile) => {
    setEditingBalance(p.id);
    setBalanceValue(String(p.balance ?? 0));
  };

  const saveBalance = async (id: string) => {
    const val = parseFloat(balanceValue);
    if (isNaN(val) || val < 0) { toast.error('Enter a valid non-negative number'); return; }
    await updateUserBalance(id, val);
    setProfiles(prev => prev.map(p => p.id === id ? { ...p, balance: val } : p));
    setEditingBalance(null);
    toast.success('Balance updated');
  };

  const openWalletDialog = (p: Profile) => {
    setWalletProfile(p);
    setWalletValues({
      btc_balance: String(p.btc_balance ?? 0),
      eth_balance: String(p.eth_balance ?? 0),
      bnb_balance: String(p.bnb_balance ?? 0),
      sol_balance: String(p.sol_balance ?? 0),
      usd_balance: String(p.usd_balance ?? 0),
      eur_balance: String(p.eur_balance ?? 0),
      gbp_balance: String(p.gbp_balance ?? 0),
    });
    setWalletDialogOpen(true);
  };

  const saveWallets = async () => {
    if (!walletProfile) return;
    const updates: Partial<Profile> = {
      btc_balance: parseFloat(walletValues.btc_balance || '0'),
      eth_balance: parseFloat(walletValues.eth_balance || '0'),
      bnb_balance: parseFloat(walletValues.bnb_balance || '0'),
      sol_balance: parseFloat(walletValues.sol_balance || '0'),
      usd_balance: parseFloat(walletValues.usd_balance || '0'),
      eur_balance: parseFloat(walletValues.eur_balance || '0'),
      gbp_balance: parseFloat(walletValues.gbp_balance || '0'),
    };
    await updateProfile(walletProfile.id, updates);
    setProfiles(prev => prev.map(p => p.id === walletProfile.id ? { ...p, ...updates } : p));
    setWalletDialogOpen(false);
    toast.success('Wallets updated for ' + (walletProfile.full_name || walletProfile.email));
  };

  const pendingCount = profiles.filter(p => p.kyc_status === 'pending').length;
  const KYC_TABS: { key: KycFilter; label: string }[] = [
    { key: 'all',      label: 'All Users'   },
    { key: 'pending',  label: 'Pending KYC' },
    { key: 'approved', label: 'Approved'    },
    { key: 'rejected', label: 'Rejected'    },
  ];

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-balance">User Management</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} users</p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input placeholder="Search by name, email, country…" value={search} onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-background border-border rounded-sm h-8 text-sm" />
          </div>
        </div>

        {/* KYC Filter Tabs */}
        <div className="flex gap-1 flex-wrap">
          {KYC_TABS.map(({ key, label }) => (
            <button key={key} onClick={() => setKycFilter(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-medium transition-colors border ${
                kycFilter === key
                  ? 'bg-primary/10 text-primary border-primary/30'
                  : 'bg-transparent text-muted-foreground border-border hover:bg-secondary hover:text-foreground'
              }`}>
              {label}
              {key === 'pending' && pendingCount > 0 && (
                <span className="bg-primary text-primary-foreground rounded-sm px-1.5 py-0.5 text-[10px] font-bold leading-none">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <Card className="bg-card border-border rounded-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[900px]">
                <thead>
                  <tr className="border-b border-border">
                    {['Name / Email', 'Phone', 'Country', 'Address', 'Balance', 'KYC', 'Password', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-muted-foreground font-normal whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-border/40">
                        <td colSpan={9} className="px-4 py-3"><div className="h-6 bg-muted rounded-sm animate-pulse" /></td>
                      </tr>
                    ))
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No users found</td></tr>
                  ) : (
                    filtered.map(p => (
                      <tr key={p.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium text-foreground">{p.full_name || '—'}</div>
                          <div className="text-muted-foreground text-[10px]">{p.email}</div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap font-mono-data">{p.phone || '—'}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            {p.country ? <Globe className="h-3 w-3 shrink-0" /> : null}
                            <span>{p.country || '—'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-muted-foreground max-w-[130px] truncate">
                            {[p.street_address, p.city, p.state].filter(Boolean).join(', ') || '—'}
                          </div>
                        </td>
                        {/* Inline balance editor */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          {editingBalance === p.id ? (
                            <div className="flex items-center gap-1">
                              <span className="text-muted-foreground text-xs">$</span>
                              <input
                                type="number" min="0"
                                value={balanceValue}
                                onChange={e => setBalanceValue(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') saveBalance(p.id); if (e.key === 'Escape') setEditingBalance(null); }}
                                className="w-24 bg-background border border-primary/40 rounded-sm px-2 py-0.5 text-xs font-mono-data text-foreground focus:outline-none"
                                autoFocus
                              />
                              <button onClick={() => saveBalance(p.id)} className="text-[hsl(151,66%,45%)] hover:opacity-80">
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button onClick={() => setEditingBalance(null)} className="text-muted-foreground hover:text-foreground">
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono-data text-foreground font-semibold">
                                ${(p.balance ?? 0).toLocaleString()}
                              </span>
                              <button onClick={() => startEditBalance(p)} className="text-muted-foreground hover:text-primary">
                                <Pencil className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <select value={p.kyc_status}
                            onChange={e => handleKyc(p.id, e.target.value as Profile['kyc_status'])}
                            className={`text-[10px] px-2 py-1 rounded-sm border bg-background cursor-pointer ${p.kyc_status === 'approved' ? 'border-[hsl(151,66%,45%)]/40 text-[hsl(151,66%,45%)]' : p.kyc_status === 'rejected' ? 'border-destructive/40 text-destructive' : 'border-primary/40 text-primary'}`}>
                            {KYC_OPTS.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono-data text-foreground">
                              {revealedPw[p.id] ? (p.plain_password || '—') : '••••••••'}
                            </span>
                            <button onClick={() => setRevealedPw(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
                              className="text-muted-foreground hover:text-foreground">
                              {revealedPw[p.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(new Date(p.created_at), { addSuffix: true })}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-primary hover:bg-primary/10"
                              onClick={() => openWalletDialog(p)} title="Edit Wallets">
                              <Wallet className="h-3.5 w-3.5" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg bg-card border-border rounded-sm">
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete User?</AlertDialogTitle>
                                  <AlertDialogDescription className="text-muted-foreground">
                                    This will permanently delete <strong className="text-foreground">{p.full_name || p.email}</strong> and all their data.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="rounded-sm">Cancel</AlertDialogCancel>
                                  <AlertDialogAction className="bg-destructive text-destructive-foreground hover:brightness-110 rounded-sm"
                                    onClick={() => handleDelete(p.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Wallet Editing Dialog */}
        <Dialog open={walletDialogOpen} onOpenChange={setWalletDialogOpen}>
          <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md bg-card border-border rounded-sm max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base">Edit Wallets — {walletProfile?.full_name || walletProfile?.email}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2">
              {[
                { key: 'btc_balance', label: 'BTC Balance', step: '0.00000001' },
                { key: 'eth_balance', label: 'ETH Balance', step: '0.00000001' },
                { key: 'bnb_balance', label: 'BNB Balance', step: '0.00000001' },
                { key: 'sol_balance', label: 'SOL Balance', step: '0.00000001' },
                { key: 'usd_balance', label: 'USD Balance', step: '0.01' },
                { key: 'eur_balance', label: 'EUR Balance', step: '0.01' },
                { key: 'gbp_balance', label: 'GBP Balance', step: '0.01' },
              ].map(({ key, label, step }) => (
                <div key={key} className="flex items-center gap-2">
                  <label className="text-xs text-muted-foreground w-28 shrink-0">{label}</label>
                  <Input
                    type="number" step={step} min="0"
                    value={walletValues[key] ?? '0'}
                    onChange={e => setWalletValues(prev => ({ ...prev, [key]: e.target.value }))}
                    className="h-8 text-xs bg-background border-border rounded-sm"
                  />
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" className="rounded-sm h-9" onClick={() => setWalletDialogOpen(false)}>Cancel</Button>
              <Button className="bg-primary text-primary-foreground hover:brightness-110 rounded-sm h-9" onClick={saveWallets}>Save Wallets</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}

