import { useEffect, useState, useCallback } from 'react';
import { Search, X, ShieldCheck, ShieldX, Loader2, IdCard } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/components/layouts/AdminLayout';
import { supabase } from '@/db/supabase';
import { getAllKyc, reviewKyc, insertNotification } from '@/services/api';
import type { KycSubmissionWithProfile } from '@/types/types';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const STATUS_STYLE: Record<string, string> = {
  pending: 'border-[hsl(38,92%,50%)]/40 text-[hsl(38,92%,50%)]',
  approved: 'border-[hsl(151,66%,45%)]/40 text-[hsl(151,66%,45%)]',
  rejected: 'border-destructive/40 text-destructive',
};

export default function AdminKyc() {
  const [rows, setRows] = useState<KycSubmissionWithProfile[]>([]);
  const [filtered, setFiltered] = useState<KycSubmissionWithProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<KycSubmissionWithProfile | null>(null);
  const [frontUrl, setFrontUrl] = useState<string | null>(null);
  const [backUrl, setBackUrl] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const data = await getAllKyc();
    setRows(data);
    setFiltered(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(rows.filter(r =>
      r.full_name.toLowerCase().includes(q) ||
      (r.profiles?.email ?? '').toLowerCase().includes(q) ||
      r.country.toLowerCase().includes(q)
    ));
  }, [search, rows]);

  useEffect(() => {
    if (!open) { setFrontUrl(null); setBackUrl(null); setRejecting(false); setReason(''); return; }
    const sign = async (path: string | null) => {
      if (!path) return null;
      const { data } = await supabase.storage.from('kyc-documents').createSignedUrl(path, 3600);
      return data?.signedUrl ?? null;
    };
    sign(open.id_front_url).then(setFrontUrl);
    sign(open.id_back_url).then(setBackUrl);
  }, [open]);

  const decide = async (status: 'approved' | 'rejected') => {
    if (!open) return;
    if (status === 'rejected' && !reason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    setBusy(true);
    try {
      await reviewKyc(open.id, status, status === 'rejected' ? reason.trim() : undefined);
      await insertNotification(
        open.user_id,
        status === 'approved' ? 'Identity Verified' : 'Verification Rejected',
        status === 'approved'
          ? 'Your identity has been successfully verified.'
          : `Your verification was rejected: ${reason.trim()}`,
        status === 'approved' ? 'Recovered' : 'Pending',
      );
      setRows(prev => prev.map(r => r.id === open.id ? { ...r, status, rejection_reason: status === 'rejected' ? reason.trim() : null } : r));
      setOpen(null);
      toast.success(status === 'approved' ? 'KYC approved' : 'KYC rejected');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-balance">KYC Verification</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} submissions</p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input placeholder="Search name, email, country…" value={search} onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-background border-border rounded-sm h-8 text-sm" />
          </div>
        </div>

        <Card className="bg-card border-border rounded-sm min-w-0">
          <CardContent className="p-0">
            <div className="overflow-x-auto w-full max-w-full">
              <table className="w-full text-xs min-w-[720px]">
                <thead>
                  <tr className="border-b border-border">
                    {['Applicant', 'Country', 'Status', 'Submitted', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-muted-foreground font-normal whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i} className="border-b border-border/40">
                        <td colSpan={5} className="px-4 py-3"><div className="h-6 bg-muted rounded-sm animate-pulse" /></td>
                      </tr>
                    ))
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No KYC submissions yet</td></tr>
                  ) : (
                    filtered.map(r => (
                      <tr key={r.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium text-foreground">{r.full_name}</div>
                          <div className="text-muted-foreground text-[10px]">{r.profiles?.email}</div>
                        </td>
                        <td className="px-4 py-3 text-foreground whitespace-nowrap">{r.country}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge variant="outline" className={`text-[10px] rounded-sm border ${STATUS_STYLE[r.status] ?? ''}`}>
                            {r.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Button size="sm" variant="ghost"
                            className="h-7 text-[10px] border border-border text-foreground hover:bg-secondary rounded-sm px-2"
                            onClick={() => setOpen(r)}>Review</Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(6,8,20,0.72)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border shrink-0">
              <IdCard className="h-4 w-4 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-foreground truncate">{open.full_name}</div>
                <div className="text-[10.5px] text-muted-foreground truncate">{open.profiles?.email}</div>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => setOpen(null)} aria-label="Close">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="overflow-y-auto min-h-0 p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <div className="text-[10.5px] text-muted-foreground">Full legal name</div>
                  <div className="text-[12.5px] text-foreground mt-0.5">{open.full_name}</div>
                </div>
                <div>
                  <div className="text-[10.5px] text-muted-foreground">Country</div>
                  <div className="text-[12.5px] text-foreground mt-0.5">{open.country}</div>
                </div>
                <div className="md:col-span-2">
                  <div className="text-[10.5px] text-muted-foreground">Residential address</div>
                  <div className="text-[12.5px] text-foreground mt-0.5 whitespace-pre-wrap break-words">{open.address}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { label: 'ID — front', url: frontUrl },
                  { label: 'ID — back', url: backUrl },
                ].map(({ label, url }) => (
                  <div key={label}>
                    <div className="text-[10.5px] text-muted-foreground mb-1">{label}</div>
                    <div className="aspect-[4/3] rounded-md border border-border bg-background overflow-hidden flex items-center justify-center">
                      {url ? (
                        <a href={url} target="_blank" rel="noreferrer" className="w-full h-full">
                          <img src={url} alt={label} className="w-full h-full object-contain" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">Not provided</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {rejecting && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-foreground">Rejection reason</div>
                  <Textarea value={reason} onChange={e => setReason(e.target.value)}
                    placeholder="Explain what needs to be corrected…"
                    className="min-h-16 text-[12.5px] bg-background border-border resize-none" />
                </div>
              )}
            </div>

            <div className="border-t border-border p-3 flex flex-col md:flex-row gap-2 shrink-0">
              {rejecting ? (
                <>
                  <Button className="flex-1 h-9 bg-destructive text-destructive-foreground hover:brightness-110 gap-2"
                    onClick={() => decide('rejected')} disabled={busy}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldX className="h-4 w-4" />}
                    Confirm rejection
                  </Button>
                  <Button variant="ghost" className="h-9 border border-border text-foreground hover:bg-secondary"
                    onClick={() => { setRejecting(false); setReason(''); }}>Cancel</Button>
                </>
              ) : (
                <>
                  <Button className="flex-1 h-9 bg-primary text-primary-foreground hover:brightness-110 gap-2"
                    onClick={() => decide('approved')} disabled={busy}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                    Approve
                  </Button>
                  <Button variant="ghost" className="h-9 border border-destructive/40 text-destructive hover:bg-destructive/10 gap-2"
                    onClick={() => setRejecting(true)}>
                    <ShieldX className="h-4 w-4" /> Reject
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
