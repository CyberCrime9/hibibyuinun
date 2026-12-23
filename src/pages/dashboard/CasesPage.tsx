import { useEffect, useRef, useState, useCallback } from 'react';
import { Send, Loader2, MessageSquare, ChevronLeft, ShieldCheck, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { getMyServiceCases, getCaseMessages, insertCaseMessage } from '@/services/api';
import { SERVICE_LABEL } from '@/lib/services';
import { playNotificationSound } from '@/lib/sound';
import type { ServiceCase, CaseMessage } from '@/types/types';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const STATUS_STYLE: Record<string, string> = {
  submitted: 'border-muted-foreground/40 text-muted-foreground',
  under_review: 'border-primary/40 text-primary',
  in_progress: 'border-[hsl(38,92%,50%)]/40 text-[hsl(38,92%,50%)]',
  resolved: 'border-[hsl(151,66%,45%)]/40 text-[hsl(151,66%,45%)]',
  closed: 'border-border text-muted-foreground',
};

export default function CasesPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState<ServiceCase[]>([]);
  const [selected, setSelected] = useState<ServiceCase | null>(null);
  const [messages, setMessages] = useState<CaseMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    getMyServiceCases(user.id).then(data => {
      setCases(data);
      if (data.length > 0) setSelected(data[0]);
      setLoading(false);
    });
  }, [user]);

  const loadMessages = useCallback(async (caseId: string) => {
    const data = await getCaseMessages(caseId);
    setMessages(data);
  }, []);

  useEffect(() => {
    if (!selected) return;
    loadMessages(selected.id);
  }, [selected, loadMessages]);

  // Realtime: new messages on the selected case
  useEffect(() => {
    if (!selected) return;
    const channel = supabase
      .channel(`case-${selected.id}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'case_messages', filter: `case_id=eq.${selected.id}` },
        payload => {
          const msg = payload.new as CaseMessage;
          setMessages(prev => prev.some(m => m.id === msg.id) ? prev : [...prev, msg]);
          if (msg.sender_type === 'admin') playNotificationSound();
        })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [selected]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!user || !selected || !draft.trim()) return;
    setSending(true);
    try {
      await insertCaseMessage(selected.id, 'user', user.id, draft.trim());
      setDraft('');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 max-w-6xl mx-auto">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-foreground text-balance">Your cases</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Track progress and message our review team.
          </p>
        </div>

        {loading ? (
          <Card className="bg-card border-border"><CardContent className="p-6">
            <div className="h-32 bg-muted rounded animate-pulse" />
          </CardContent></Card>
        ) : cases.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="p-10 flex flex-col items-center text-center gap-2">
              <MessageSquare className="h-8 w-8 text-muted-foreground/60" />
              <p className="text-[13px] text-muted-foreground">You haven't submitted a case yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-4">
            {/* Case list */}
            <div className={`space-y-2 ${selected ? 'hidden md:block' : ''}`}>
              {cases.map(c => (
                <button key={c.id} onClick={() => setSelected(c)}
                  className={`w-full text-left rounded-lg border px-3.5 py-3 transition-colors ${
                    selected?.id === c.id
                      ? 'border-primary/40 bg-primary/5'
                      : 'border-border bg-card hover:border-primary/25'
                  }`}>
                  <div className="text-[12.5px] font-medium text-foreground truncate">
                    {SERVICE_LABEL[c.service_type]}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className={`text-[9.5px] rounded-sm border ${STATUS_STYLE[c.status] ?? ''}`}>
                      {c.status.replace('_', ' ')}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">
                      {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Conversation */}
            {selected && (
              <Card className="bg-card border-border flex flex-col h-[calc(100dvh-220px)] md:h-[560px] min-h-0">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-border shrink-0">
                  <Button variant="ghost" size="icon" className="md:hidden h-7 w-7 shrink-0"
                    onClick={() => setSelected(null)} aria-label="Back">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-foreground truncate">
                      {SERVICE_LABEL[selected.service_type]}
                    </div>
                    <div className="text-[10.5px] text-muted-foreground">
                      Ref {selected.id.slice(0, 8).toUpperCase()}
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-[10px] rounded-sm border shrink-0 ${STATUS_STYLE[selected.status] ?? ''}`}>
                    {selected.status.replace('_', ' ')}
                  </Badge>
                </div>

                <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0">
                  <div className="px-4 py-4 space-y-3">
                    {messages.length === 0 && (
                      <p className="text-[12px] text-muted-foreground text-center py-6">
                        No messages yet. Send a message to our team below.
                      </p>
                    )}
                    {messages.map(m => {
                      const mine = m.sender_type === 'user';
                      return (
                        <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div className="max-w-[85%]">
                            {!mine && (
                              <div className="flex items-center gap-1.5 mb-1 px-0.5">
                                {m.sender_type === 'admin'
                                  ? <ShieldCheck className="h-3 w-3 text-primary" />
                                  : <User className="h-3 w-3 text-muted-foreground" />}
                                <span className="text-[10px] font-medium text-muted-foreground">
                                  {m.sender_type === 'admin' ? 'NeoRecovery Team' : 'Case Assistant'}
                                </span>
                              </div>
                            )}
                            <div className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed text-pretty ${
                              mine
                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                : m.sender_type === 'admin'
                                  ? 'bg-primary/10 text-foreground border border-primary/25 rounded-bl-md'
                                  : 'bg-secondary text-foreground border border-border rounded-bl-md'
                            }`}>
                              {m.content}
                            </div>
                            <div className={`text-[9.5px] text-muted-foreground mt-1 ${mine ? 'text-right' : ''}`}>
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
                      placeholder="Write a message…"
                      className="h-9 text-[13px] bg-background border-border" />
                    <Button size="icon" className="h-9 w-9 shrink-0 bg-primary text-primary-foreground hover:brightness-110"
                      onClick={send} disabled={sending || !draft.trim()} aria-label="Send">
                      {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
