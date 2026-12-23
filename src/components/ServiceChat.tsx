import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Send, ShieldCheck, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { createServiceCase, insertCaseMessage, insertNotification } from '@/services/api';
import type { ServiceDefinition } from '@/lib/services';
import { toast } from 'sonner';

type Step = 'welcome' | 'form' | 'done';

interface Bubble {
  id: number;
  role: 'bot' | 'user';
  text: string;
}

export default function ServiceChat({ service, onClose }: { service: ServiceDefinition; onClose: () => void }) {
  const { user, profile } = useAuth();
  const [step, setStep] = useState<Step>('welcome');
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [caseId, setCaseId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  const push = (role: 'bot' | 'user', text: string) => {
    seq.current += 1;
    setBubbles(prev => [...prev, { id: seq.current, role, text }]);
  };

  useEffect(() => {
    const name = profile?.full_name?.split(' ')[0] ?? 'there';
    push('bot', `Hello ${name}, welcome to NeoRecovery.`);
    const t = setTimeout(() => {
      push('bot', `You've selected ${service.title}. I'll guide you through submitting your case so our team can review it. Are you ready to proceed?`);
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [bubbles, step]);

  const accept = () => {
    push('user', "Yes, let's begin");
    setTimeout(() => {
      push('bot', 'Thank you. Please complete the form below with as much detail as you can. Everything you share is confidential.');
      setStep('form');
    }, 500);
  };

  const decline = () => {
    push('user', 'No, not right now');
    setTimeout(() => {
      push('bot', 'No problem. You can come back whenever you are ready.');
      setTimeout(onClose, 1200);
    }, 400);
  };

  const setField = (key: string, v: string) => setValues(prev => ({ ...prev, [key]: v }));

  const submit = async () => {
    if (!user) return;
    const missing = service.fields.filter(f => f.required && !values[f.key]?.trim());
    if (missing.length) {
      toast.error(`Please complete: ${missing[0].label}`);
      return;
    }
    setSubmitting(true);
    try {
      const id = await createServiceCase(user.id, service.type, values);
      setCaseId(id);
      await insertCaseMessage(id, 'user', user.id, `Case submitted — ${service.title}`);
      await insertNotification(
        user.id,
        'Case Received',
        `Your ${service.title} case has been submitted and is awaiting review by our team.`,
        'Processing',
      );
      push('user', 'Form submitted');
      setTimeout(() => {
        push('bot', 'Thank you — your case has been received and will be reviewed by our team. You can follow progress and message our team from the Cases page.');
        setStep('done');
      }, 600);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4"
      style={{ background: 'rgba(6,8,20,0.72)', backdropFilter: 'blur(6px)' }}>
      <div className="w-full md:max-w-lg h-[92dvh] md:h-[640px] md:max-h-[90dvh] flex flex-col rounded-t-2xl md:rounded-2xl overflow-hidden border border-border bg-card shadow-2xl">

        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border shrink-0"
          style={{ background: 'linear-gradient(135deg, rgba(124,109,240,0.12), rgba(0,206,201,0.06))' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: service.gradient, boxShadow: `0 4px 14px ${service.glow}` }}>
            <service.icon className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-foreground truncate">{service.title}</div>
            <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              Case assistant · online
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground shrink-0"
            onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Thread */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0">
          <div className="px-4 py-4 space-y-3">
            {bubbles.map(b => (
              <div key={b.id} className={`flex ${b.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed text-pretty ${
                  b.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-secondary text-foreground rounded-bl-md border border-border'
                }`}>
                  {b.text}
                </div>
              </div>
            ))}

            {step === 'welcome' && bubbles.length >= 2 && (
              <div className="flex flex-col gap-2 pt-1">
                <Button size="sm" className="w-full h-10 bg-primary text-primary-foreground hover:brightness-110"
                  onClick={accept}>
                  Yes, let's begin
                </Button>
                <Button size="sm" variant="ghost"
                  className="w-full h-10 border border-border text-foreground hover:bg-secondary"
                  onClick={decline}>
                  No, not right now
                </Button>
              </div>
            )}

            {step === 'form' && (
              <div className="rounded-xl border border-border bg-background p-4 space-y-3.5 mt-1">
                {service.fields.map(f => (
                  <div key={f.key} className="space-y-1.5">
                    <Label htmlFor={f.key} className="text-[12px] font-medium text-foreground">
                      {f.label}{f.required && <span className="text-destructive ml-0.5">*</span>}
                    </Label>
                    {f.type === 'textarea' ? (
                      <Textarea id={f.key} value={values[f.key] ?? ''} placeholder={f.placeholder}
                        onChange={e => setField(f.key, e.target.value)}
                        className="min-h-20 text-[13px] bg-card border-border resize-none" />
                    ) : (
                      <Input id={f.key} type={f.type} value={values[f.key] ?? ''} placeholder={f.placeholder}
                        onChange={e => setField(f.key, e.target.value)}
                        className="h-9 text-[13px] bg-card border-border" />
                    )}
                  </div>
                ))}
                <Button className="w-full h-10 bg-primary text-primary-foreground hover:brightness-110 gap-2"
                  onClick={submit} disabled={submitting}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {submitting ? 'Submitting…' : 'Submit case'}
                </Button>
                <p className="text-[10.5px] text-muted-foreground flex items-start gap-1.5 leading-relaxed">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-px" />
                  Your information is confidential and only visible to our review team.
                </p>
              </div>
            )}

            {step === 'done' && (
              <div className="rounded-xl border border-border bg-background p-4 space-y-3 mt-1">
                <div className="flex items-center gap-2 text-success text-[13px] font-medium">
                  <CheckCircle2 className="h-4 w-4" /> Case submitted
                </div>
                <p className="text-[12px] text-muted-foreground leading-relaxed">
                  Reference <span className="font-mono-data text-foreground">{caseId?.slice(0, 8).toUpperCase()}</span>
                </p>
                <div className="flex flex-col gap-2">
                  <Link to="/dashboard/cases" onClick={onClose}>
                    <Button className="w-full h-10 bg-primary text-primary-foreground hover:brightness-110">
                      View my cases
                    </Button>
                  </Link>
                  <Button variant="ghost" className="w-full h-10 border border-border text-foreground hover:bg-secondary"
                    onClick={onClose}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
