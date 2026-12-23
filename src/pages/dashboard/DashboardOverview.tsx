import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, ShieldAlert, Clock, FileText, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ServiceChat from '@/components/ServiceChat';
import { useAuth } from '@/contexts/AuthContext';
import { getMyServiceCases, getMyKyc } from '@/services/api';
import { SERVICES, SERVICE_LABEL, type ServiceDefinition } from '@/lib/services';
import type { ServiceCase, KycSubmission } from '@/types/types';
import { formatDistanceToNow } from 'date-fns';

const STATUS_STYLE: Record<string, string> = {
  submitted: 'border-muted-foreground/40 text-muted-foreground',
  under_review: 'border-primary/40 text-primary',
  in_progress: 'border-[hsl(38,92%,50%)]/40 text-[hsl(38,92%,50%)]',
  resolved: 'border-[hsl(151,66%,45%)]/40 text-[hsl(151,66%,45%)]',
  closed: 'border-border text-muted-foreground',
};

export default function DashboardOverview() {
  const { user, profile } = useAuth();
  const [active, setActive] = useState<ServiceDefinition | null>(null);
  const [cases, setCases] = useState<ServiceCase[]>([]);
  const [kyc, setKyc] = useState<KycSubmission | null>(null);

  useEffect(() => {
    if (!user) return;
    getMyServiceCases(user.id).then(setCases);
    getMyKyc(user.id).then(setKyc);
  }, [user]);

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';
  const openCases = cases.filter(c => c.status !== 'resolved' && c.status !== 'closed');

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">

        {/* Welcome */}
        <div className="space-y-1.5">
          <p className="text-[13px] text-muted-foreground">Welcome back, {firstName}</p>
          <h1 className="text-xl md:text-2xl font-bold text-foreground text-balance">
            Which of our services do you need?
          </h1>
          <p className="text-[13px] text-muted-foreground text-pretty max-w-prose">
            Select a service to start a confidential case review with our team.
          </p>
        </div>

        {/* KYC banner */}
        {kyc?.status === 'approved' ? (
          <div className="flex items-center gap-3 rounded-xl border px-4 py-3"
            style={{ background: 'rgba(0,214,143,0.07)', borderColor: 'rgba(0,214,143,0.25)' }}>
            <ShieldCheck className="h-4 w-4 text-success shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-[12.5px] font-semibold text-success">Identity verified</div>
              <div className="text-[11px] text-muted-foreground">Your KYC checks are complete.</div>
            </div>
          </div>
        ) : kyc?.status === 'pending' ? (
          <div className="flex items-center gap-3 rounded-xl border px-4 py-3"
            style={{ background: 'rgba(124,109,240,0.07)', borderColor: 'rgba(124,109,240,0.25)' }}>
            <Clock className="h-4 w-4 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-[12.5px] font-semibold text-primary">Verification under review</div>
              <div className="text-[11px] text-muted-foreground">We'll notify you once your documents are checked.</div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-center gap-3 rounded-xl border px-4 py-3"
            style={{ background: 'rgba(251,191,36,0.07)', borderColor: 'rgba(251,191,36,0.25)' }}>
            <ShieldAlert className="h-4 w-4 text-[hsl(38,92%,50%)] shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-[12.5px] font-semibold text-[hsl(38,92%,50%)]">
                {kyc?.status === 'rejected' ? 'Verification needs attention' : 'Verify your identity'}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {kyc?.status === 'rejected'
                  ? kyc.rejection_reason || 'Please resubmit your documents.'
                  : 'Complete KYC to speed up your case review.'}
              </div>
            </div>
            <Link to="/dashboard/kyc" className="shrink-0">
              <Button size="sm" variant="ghost"
                className="h-8 text-[11.5px] border border-[hsl(38,92%,50%)]/40 text-[hsl(38,92%,50%)] hover:bg-[hsl(38,92%,50%)]/10">
                {kyc?.status === 'rejected' ? 'Resubmit' : 'Start verification'}
              </Button>
            </Link>
          </div>
        )}

        {/* Services grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SERVICES.map(s => (
            <button
              key={s.type}
              onClick={() => setActive(s)}
              className="group text-left rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-primary/40 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
                  style={{ background: s.gradient, boxShadow: `0 4px 16px ${s.glow}` }}>
                  <s.icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-semibold text-foreground text-balance">{s.title}</h3>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                  <p className="text-[12px] text-muted-foreground mt-0.5 text-pretty leading-relaxed">{s.tagline}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Recent cases */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-foreground">Your cases</h2>
            {cases.length > 0 && (
              <Link to="/dashboard/cases" className="text-[12px] text-primary hover:underline shrink-0">
                View all
              </Link>
            )}
          </div>

          {cases.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="p-6 flex flex-col items-center text-center gap-2">
                <FileText className="h-7 w-7 text-muted-foreground/60" />
                <p className="text-[13px] text-muted-foreground">No cases yet — choose a service above to get started.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {cases.slice(0, 3).map(c => (
                <Link key={c.id} to="/dashboard/cases" className="block">
                  <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 hover:border-primary/30 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium text-foreground truncate">
                        {SERVICE_LABEL[c.service_type]}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-[10px] rounded-sm border shrink-0 ${STATUS_STYLE[c.status] ?? ''}`}>
                      {c.status.replace('_', ' ')}
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                </Link>
              ))}
              {openCases.length > 0 && (
                <p className="text-[11px] text-muted-foreground px-1">
                  {openCases.length} case{openCases.length === 1 ? '' : 's'} currently open
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {active && <ServiceChat service={active} onClose={() => setActive(null)} />}
    </DashboardLayout>
  );
}
