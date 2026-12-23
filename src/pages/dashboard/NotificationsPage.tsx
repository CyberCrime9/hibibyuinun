import { useEffect, useState, useCallback } from 'react';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getMyNotifications, markNotificationRead } from '@/services/api';
import type { Notification } from '@/types/types';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const STATUS_STYLE: Record<string, string> = {
  Recovered: 'border-[hsl(151,66%,45%)]/40 text-[hsl(151,66%,45%)]',
  Processing: 'border-primary/40 text-primary',
  Pending: 'border-muted-foreground/40 text-muted-foreground',
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const data = await getMyNotifications(user.id);
    setItems(data);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const markAll = async () => {
    setBusy(true);
    try {
      await Promise.all(items.filter(n => !n.read).map(n => markNotificationRead(n.id)));
      setItems(prev => prev.map(n => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const unread = items.filter(n => !n.read).length;

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-foreground text-balance">Notifications</h1>
            <p className="text-[13px] text-muted-foreground mt-0.5">
              {unread > 0 ? `${unread} unread` : 'You are all caught up'}
            </p>
          </div>
          {unread > 0 && (
            <Button size="sm" variant="ghost" onClick={markAll} disabled={busy}
              className="h-8 text-[11.5px] border border-border text-foreground hover:bg-secondary gap-1.5 shrink-0">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
              Mark all read
            </Button>
          )}
        </div>

        {loading ? (
          <Card className="bg-card border-border"><CardContent className="p-6">
            <div className="h-24 bg-muted rounded animate-pulse" />
          </CardContent></Card>
        ) : items.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="p-10 flex flex-col items-center text-center gap-2">
              <Bell className="h-8 w-8 text-muted-foreground/60" />
              <p className="text-[13px] text-muted-foreground">No notifications yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {items.map(n => (
              <div key={n.id}
                className={`rounded-lg border px-4 py-3 transition-colors ${
                  n.read ? 'border-border bg-card' : 'border-primary/30 bg-primary/5'
                }`}>
                <div className="flex items-start gap-3">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${n.read ? 'bg-transparent' : 'bg-primary'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[13px] font-semibold text-foreground text-balance">{n.title}</h3>
                      <Badge variant="outline" className={`text-[9.5px] rounded-sm border shrink-0 ${STATUS_STYLE[n.status] ?? ''}`}>
                        {n.status}
                      </Badge>
                    </div>
                    <p className="text-[12px] text-muted-foreground mt-1 text-pretty leading-relaxed">{n.message}</p>
                    <div className="text-[10px] text-muted-foreground mt-1.5">
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
