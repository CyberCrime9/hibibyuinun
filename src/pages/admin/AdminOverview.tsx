import { useEffect, useState } from 'react';
import { Users, FileText, Clock, CheckCircle2, IdCard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllProfiles, getAllServiceCases, getAllKyc } from '@/services/api';
import { SERVICE_LABEL } from '@/lib/services';
import type { Profile, ServiceCaseWithProfile, KycSubmissionWithProfile } from '@/types/types';
import { formatDistanceToNow } from 'date-fns';

const STATUS_STYLE: Record<string, string> = {
  submitted: 'border-muted-foreground/40 text-muted-foreground',
  under_review: 'border-primary/40 text-primary',
  in_progress: 'border-[hsl(38,92%,50%)]/40 text-[hsl(38,92%,50%)]',
  resolved: 'border-[hsl(151,66%,45%)]/40 text-[hsl(151,66%,45%)]',
  closed: 'border-border text-muted-foreground',
};

export default function AdminOverview() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [cases, setCases] = useState<ServiceCaseWithProfile[]>([]);
  const [kyc, setKyc] = useState<KycSubmissionWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAllProfiles(), getAllServiceCases(), getAllKyc()]).then(([p, c, k]) => {
      setProfiles(p);
      setCases(c);
      setKyc(k);
      setLoading(false);
    });
  }, []);

  const openCases = cases.filter(c => c.status !== 'resolved' && c.status !== 'closed').length;
  const resolvedCases = cases.filter(c => c.status === 'resolved').length;
  const pendingKyc = kyc.filter(k => k.status === 'pending').length;

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-balance">Admin Overview</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Platform-wide statistics and recent activity</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Users',    value: profiles.length, icon: Users,        color: 'text-primary' },
            { label: 'Open Cases',     value: openCases,       icon: Clock,        color: openCases > 0 ? 'text-[hsl(38,92%,50%)]' : 'text-muted-foreground' },
            { label: 'Resolved',       value: resolvedCases,   icon: CheckCircle2, color: 'text-[hsl(151,66%,45%)]' },
            { label: 'Pending KYC',    value: pendingKyc,      icon: IdCard,       color: pendingKyc > 0 ? 'text-primary' : 'text-muted-foreground' },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="bg-card border-border rounded-sm h-full">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
                <div className={`text-2xl font-bold font-mono-data ${color}`}>{loading ? '—' : value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-card border-border rounded-sm h-full">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-sm font-semibold">Recent Users</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-2">
                {profiles.slice(0, 5).map(p => (
                  <div key={p.id} className="flex items-center justify-between gap-3 py-2 border-b border-border/40 last:border-0">
                    <div className="min-w-0">
                      <div className="text-sm text-foreground font-medium truncate">{p.full_name || 'Unnamed'}</div>
                      <div className="text-xs text-muted-foreground truncate">{p.email}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline"
                        className={`text-[10px] rounded-sm border ${p.kyc_status === 'approved' ? 'border-[hsl(151,66%,45%)]/40 text-[hsl(151,66%,45%)]' : p.kyc_status === 'rejected' ? 'border-destructive/40 text-destructive' : 'border-primary/40 text-primary'}`}>
                        {p.kyc_status}
                      </Badge>
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        {formatDistanceToNow(new Date(p.created_at), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                ))}
                {!loading && profiles.length === 0 && (
                  <p className="text-xs text-muted-foreground py-4 text-center">No users yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border rounded-sm h-full">
            <CardHeader className="pb-3 px-4 pt-4">
              <CardTitle className="text-sm font-semibold">Recent Cases</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-2">
                {cases.slice(0, 5).map(c => (
                  <div key={c.id} className="flex items-center justify-between gap-3 py-2 border-b border-border/40 last:border-0">
                    <div className="min-w-0">
                      <div className="text-sm text-foreground font-medium truncate">{c.profiles?.full_name || 'Unknown'}</div>
                      <div className="text-xs text-muted-foreground truncate">{SERVICE_LABEL[c.service_type]}</div>
                    </div>
                    <Badge variant="outline"
                      className={`text-[10px] rounded-sm border shrink-0 ${STATUS_STYLE[c.status] ?? ''}`}>
                      {c.status.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
                {!loading && cases.length === 0 && (
                  <p className="text-xs text-muted-foreground py-4 text-center">No cases submitted yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
