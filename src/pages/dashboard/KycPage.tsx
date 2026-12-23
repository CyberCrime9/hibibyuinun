import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, ShieldAlert, Clock, Upload, Loader2, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { getMyKyc, submitKyc, insertNotification } from '@/services/api';
import type { KycSubmission } from '@/types/types';
import { toast } from 'sonner';

const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France', 'Netherlands',
  'Spain', 'Italy', 'Ireland', 'Sweden', 'Norway', 'Denmark', 'Switzerland', 'Belgium',
  'Austria', 'Portugal', 'Poland', 'United Arab Emirates', 'Saudi Arabia', 'South Africa',
  'Nigeria', 'Ghana', 'Kenya', 'Egypt', 'India', 'Pakistan', 'Singapore', 'Malaysia',
  'Philippines', 'Indonesia', 'Japan', 'South Korea', 'China', 'Brazil', 'Mexico',
  'Argentina', 'Chile', 'Colombia', 'New Zealand', 'Other',
];

export default function KycPage() {
  const { user, profile } = useAuth();
  const [existing, setExisting] = useState<KycSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [country, setCountry] = useState('');
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const frontRef = useRef<HTMLInputElement>(null);
  const backRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    getMyKyc(user.id).then(k => {
      setExisting(k);
      if (k) { setFullName(k.full_name); setAddress(k.address); setCountry(k.country); }
      else {
        setFullName(profile?.full_name ?? '');
        setCountry(profile?.country ?? '');
      }
      setLoading(false);
    });
  }, [user, profile]);

  const upload = async (file: File, side: 'front' | 'back'): Promise<string> => {
    const ext = file.name.split('.').pop() ?? 'jpg';
    const path = `${user!.id}/${Date.now()}-${side}.${ext}`;
    const { error } = await supabase.storage.from('kyc-documents').upload(path, file, { upsert: true });
    if (error) throw new Error(error.message);
    return path;
  };

  const handleSubmit = async () => {
    if (!user) return;
    if (!fullName.trim() || !address.trim() || !country) {
      toast.error('Please complete all required fields');
      return;
    }
    if (!front || !back) {
      toast.error('Please upload both sides of your ID');
      return;
    }
    setSubmitting(true);
    try {
      const [frontPath, backPath] = await Promise.all([
        upload(front, 'front'),
        upload(back, 'back'),
      ]);
      await submitKyc(user.id, {
        full_name: fullName.trim(),
        address: address.trim(),
        country,
        id_front_url: frontPath,
        id_back_url: backPath,
      });
      await insertNotification(
        user.id,
        'Verification Submitted',
        'Your identity documents have been received and are awaiting review.',
        'Processing',
      );
      const k = await getMyKyc(user.id);
      setExisting(k);
      toast.success('Verification submitted');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const canResubmit = !existing || existing.status === 'rejected';

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl font-bold text-foreground text-balance">Identity verification</h1>
          <p className="text-[13px] text-muted-foreground mt-1 text-pretty">
            Verify your identity to speed up case review. Your documents are encrypted and only visible to our compliance team.
          </p>
        </div>

        {loading ? (
          <Card className="bg-card border-border"><CardContent className="p-6">
            <div className="h-24 bg-muted rounded animate-pulse" />
          </CardContent></Card>
        ) : existing && existing.status === 'approved' ? (
          <Card className="bg-card border-border">
            <CardContent className="p-6 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-success shrink-0 mt-0.5" />
              <div>
                <div className="text-[14px] font-semibold text-success">Verified</div>
                <p className="text-[12.5px] text-muted-foreground mt-1">
                  Your identity has been verified. No further action is needed.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : existing && existing.status === 'pending' ? (
          <Card className="bg-card border-border">
            <CardContent className="p-6 flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="text-[14px] font-semibold text-primary">Under review</div>
                <p className="text-[12.5px] text-muted-foreground mt-1">
                  Your documents were submitted and are being checked. We'll notify you when complete.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {existing?.status === 'rejected' && (
              <div className="flex items-start gap-3 rounded-xl border px-4 py-3"
                style={{ background: 'rgba(239,68,68,0.07)', borderColor: 'rgba(239,68,68,0.25)' }}>
                <ShieldAlert className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                <div>
                  <div className="text-[12.5px] font-semibold text-destructive">Previous submission rejected</div>
                  <div className="text-[11.5px] text-muted-foreground mt-0.5">
                    {existing.rejection_reason || 'Please resubmit with clearer documents.'}
                  </div>
                </div>
              </div>
            )}

            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-[14px]">Personal details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="kyc-name" className="text-[12px]">Full legal name <span className="text-destructive">*</span></Label>
                  <Input id="kyc-name" value={fullName} onChange={e => setFullName(e.target.value)}
                    placeholder="As shown on your ID" className="h-9 text-[13px] bg-background border-border" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="kyc-country" className="text-[12px]">Country <span className="text-destructive">*</span></Label>
                  <select id="kyc-country" value={country} onChange={e => setCountry(e.target.value)}
                    className="w-full h-9 rounded-md border border-border bg-background px-2.5 text-[13px] text-foreground">
                    <option value="">Select your country</option>
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="kyc-address" className="text-[12px]">Residential address <span className="text-destructive">*</span></Label>
                  <Textarea id="kyc-address" value={address} onChange={e => setAddress(e.target.value)}
                    placeholder="Street, city, postal code" className="min-h-16 text-[13px] bg-background border-border resize-none" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-[14px]">Identity document</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {([
                  { side: 'front' as const, label: 'Front of ID', file: front, set: setFront, ref: frontRef },
                  { side: 'back' as const, label: 'Back of ID', file: back, set: setBack, ref: backRef },
                ]).map(({ label, file, set, ref }) => (
                  <div key={label} className="space-y-1.5">
                    <Label className="text-[12px]">{label} <span className="text-destructive">*</span></Label>
                    <input ref={ref} type="file" accept="image/*" className="hidden"
                      onChange={e => set(e.target.files?.[0] ?? null)} />
                    {file ? (
                      <div className="flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2.5">
                        <span className="text-[11.5px] text-foreground truncate flex-1 min-w-0">{file.name}</span>
                        <button onClick={() => { set(null); if (ref.current) ref.current.value = ''; }}
                          className="text-muted-foreground hover:text-destructive shrink-0" aria-label="Remove">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => ref.current?.click()}
                        className="w-full flex flex-col items-center gap-1.5 rounded-md border border-dashed border-border bg-background px-3 py-5 text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors">
                        <Upload className="h-4 w-4" />
                        <span className="text-[11.5px]">Upload image</span>
                      </button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Button className="w-full h-10 bg-primary text-primary-foreground hover:brightness-110 gap-2"
              onClick={handleSubmit} disabled={submitting || !canResubmit}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {submitting ? 'Submitting…' : 'Submit for verification'}
            </Button>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
