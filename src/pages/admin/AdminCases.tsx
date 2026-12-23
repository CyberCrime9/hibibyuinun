import { useEffect, useState, useCallback, useRef } from 'react';
import { Search, Send, Loader2, X, ShieldCheck, User, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/components/layouts/AdminLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import {
  getAllServiceCases, getCaseMessages, insertCaseMessage,
  updateServiceCaseStatus, insertNotification,
} from '@/services/api';
import { SERVICE_LABEL, getService } from '@/lib/services';
import type { ServiceCaseWithProfile, CaseMessage, ServiceCaseStatus } from '@/types/types';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const STATUS_OPTS: ServiceCaseStatus[] = ['submitted', 'under_review', 'in_progress', 'resolved', 'closed'];

const STATUS_STYLE: Record<string, string> = {
  submitted: 'border-muted-foreground/40 text-muted-foreground',
  under_review: 'border-primary/40 text-primary',
  in_progress: 'border-[hsl(38,92%,50%)]/40 text-[hsl(38,92%,50%)]',
  resolved: 'border-[hsl(151,66%,45%)]/40 text-[hsl(151,66%,45%)]',
  closed: 'border-border text-muted-foreground',
};

export default function AdminCases() {
  const { user } = useAuth();
  const [cases, setCases] = useState<ServiceCaseWithProfile[]>([]);
  const [filtered, setFiltered] = useState<ServiceCaseWithProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<ServiceCaseWithProfile | null>(null);
  const [messages, setMessages] = useState<CaseMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const data = await getAllServiceCases();
    setCases(data);
    setFiltered(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(cases.filter(c =>
      (c.profiles?.full_name ?? '').toLowerCase().includes(q) ||
      (c.profiles?.email ?? '').toLowerCase().includes(q) ||
      SERVICE_LABEL[c.service_type].toLowerCase().includes(q)
    ));
  }, [search, cases]);

  useEffect(() => {
    if (!open) return;
    getCaseMessages(open.id).then(setMessages);
    const channel = supabase
      .channel(`admin-case-${open.id}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'case_messages', filter: `case_id=eq.${open.id}` },
        payload => {
          const msg = payload.new as CaseMessage;
          setMessages(prev => prev.some(m => m.id === msg.id) ? prev : [...prev, msg]);
        })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!open || !draft.trim()) return;
    setSending(true);
    try {
      await insertCaseMessage(open.id, 'admin', user?.id ?? null, draft.trim());
      await insertNotification(
        open.user_id,
        'New message from NeoRecovery',
        draft.trim().slice(0, 140),
        'Processing',
      );
      setDraft('');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  const changeStatus = async (status: ServiceCaseStatus) => {
    if (!open) return;
    try {
      await updateServiceCaseStatus(open.id, status);
      setCases(prev => prev.map(c => c.id === open.id ? { ...c, status } : c));
      setOpen({ ...open, status });
      await insertNotification(
        open.user_id,
        'Case status updated',
        `Your ${SERVICE_LABEL[open.service_type]} case is now ${status.replace('_', ' ')}.`,
        status === 'resolved' ? 'Recovered' : 'Processing',
      );
      toast.success('Status updated and client notified');
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const service = open ? getService(open.service_type) : null;

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-balance">Case Management</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} cases</p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input placeholder="Search client or service…" value={search} onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-background border-border rounded-sm h-8 text-sm" />
          </div>
        </div>

        <Card className="bg-card border-border rounded-sm min-w-0">
          <CardContent className="p-0">
            <div className="overflow-x-auto w-full max-w-full">
              <table className="w-full text-xs min-w-[720px]">
                <thead>
                  <tr className="border-b border-border">
                    {['Client', 'Service', 'Status', 'Submitted', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-muted-foreground font-normal whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="border-b border-border/40">
                        <td colSpan={5} className="px-4 py-3"><div className="h-6 bg-muted rounded-sm animate-pulse" /></td>
                      </tr>
                    ))
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No cases submitted yet</td></tr>
                  ) : (
                    filtered.map(c => (
                      <tr key={c.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium text-foreground">{c.profiles?.full_name || '—'}</div>
                          <div className="text-muted-foreground text-[10px]">{c.profiles?.email}</div>
                        </td>
                        <td className="px-4 py-3 text-foreground whitespace-nowrap">{SERVICE_LABEL[c.service_type]}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge variant="outline" className={`text-[10px] rounded-sm border ${STATUS_STYLE[c.status] ?? ''}`}>
                            {c.status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Button size="sm" variant="ghost"
                            className="h-7 text-[10px] border border-border text-foreground hover:bg-secondary rounded-sm px-2"
                            onClick={() => setOpen(c)}>Open</Button>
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

      {/* Case detail */}
      {open && service && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(6,8,20,0.72)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border shrink-0">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: service.gradient }}>
                <service.icon className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-foreground truncate">
                  {SERVICE_LABEL[open.service_type]}
                </div>
                <div className="text-[10.5px] text-muted-foreground truncate">
                  {open.profiles?.full_name} · {open.profiles?.email}
                </div>
              </div>
              <select value={open.status} onChange={e => changeStatus(e.target.value as ServiceCaseStatus)}
                className="text-[10.5px] px-2 py-1 rounded-sm border border-border bg-background text-foreground cursor-pointer shrink-0">
                {STATUS_OPTS.map(o => <option key={o} value={o}>{o.replace('_', ' ')}</option>)}
              </select>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => setOpen(null)} aria-label="Close">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 flex-1 min-h-0">
              {/* Submitted form */}
              <div className="overflow-y-auto min-h-0 border-b md:border-b-0 md:border-r border-border">
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                    <FileText className="h-3.5 w-3.5" /> Submitted details
                  </div>
                  {service.fields.map(f => (
                    <div key={f.key}>
                      <div className="text-[10.5px] text-muted-foreground">{f.label}</div>
                      <div className="text-[12.5px] text-foreground mt-0.5 break-words whitespace-pre-wrap">
                        {String(open.form_data?.[f.key] ?? '—') || '—'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Conversation */}
              <div className="flex flex-col min-h-0">
                <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0">
                  <div className="p-4 space-y-3">
                    {messages.length === 0 && (
                      <p className="text-[11.5px] text-muted-foreground text-center py-6">No messages yet.</p>
                    )}
                    {messages.map(m => {
                      const mine = m.sender_type === 'admin';
                      return (
                        <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div className="max-w-[88%]">
                            {!mine && (
                              <div className="flex items-center gap-1.5 mb-1 px-0.5">
                                <User className="h-3 w-3 text-muted-foreground" />
                                <span className="text-[10px] font-medium text-muted-foreground">
                                  {m.sender_type === 'user' ? 'Client' : 'Case Assistant'}
                                </span>
                              </div>
                            )}
                            <div className={`rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed text-pretty ${
                              mine
                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                : 'bg-secondary text-foreground border border-border rounded-bl-md'
                            }`}>
                              {m.content}
                            </div>
                            <div className={`text-[9px] text-muted-foreground mt-0.5 ${mine ? 'text-right' : ''}`}>
                              {formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="border-t border-border p-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <Input value={draft} onChange={e => setDraft(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                      placeholder="Reply as NeoRecovery Team…"
                      className="h-8 text-[12px] bg-background border-border" />
                    <Button size="icon" className="h-8 w-8 shrink-0 bg-primary text-primary-foreground hover:brightness-110"
                      onClick={send} disabled={sending || !draft.trim()} aria-label="Send">
                      {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                    </Button>
                  </div>
                  <p className="text-[9.5px] text-muted-foreground mt-1.5 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Sent as NeoRecovery Team — client receives a notification sound.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
