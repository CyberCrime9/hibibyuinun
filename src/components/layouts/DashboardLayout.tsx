import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Bell, LogOut, Menu, X, Shield, Briefcase, IdCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import NeoRecoveryLogo from '@/components/NeoRecoveryLogo';
import { useAuth } from '@/contexts/AuthContext';
import { getMyNotifications } from '@/services/api';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { path: '/dashboard',               label: 'Overview',      icon: LayoutDashboard },
  { path: '/dashboard/cases',         label: 'Cases',         icon: Briefcase       },
  { path: '/dashboard/kyc',           label: 'Verification',  icon: IdCard          },
  { path: '/dashboard/notifications', label: 'Notifications', icon: Bell            },
];

function SidebarContent({ onNavigate, unreadCount, profile, signOut }:
  { onNavigate?: () => void; unreadCount: number; profile: any; signOut: () => void }) {
  const location = useLocation();
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 pt-7 pb-7">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'var(--gradient-primary)', boxShadow: '0 4px 16px rgba(124,109,240,0.45)' }}>
          <NeoRecoveryLogo size={20} />
        </div>
        <div>
          <span className="font-bold text-base tracking-tight" style={{
            background: 'linear-gradient(120deg, #a89cf8, #00cec9)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>NeoRecovery</span>
        </div>
      </div>

      {/* Nav label */}
      <div className="px-5 pb-2 text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
        Main Menu
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1 px-3 flex-1">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              onClick={onNavigate}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[13.5px] font-medium transition-all duration-150',
                active
                  ? 'text-primary border border-primary/20'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
              style={active ? {
                background: 'linear-gradient(135deg, rgba(124,109,240,0.18), rgba(124,109,240,0.07))'
              } : undefined}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[60%] rounded-r-full"
                  style={{ background: 'var(--gradient-primary)' }} />
              )}
              <Icon className="h-[18px] w-[18px] shrink-0 opacity-85" />
              <span className="flex-1">{label}</span>
              {label === 'Notifications' && unreadCount > 0 && (
                <span className="text-[10px] font-bold bg-primary text-primary-foreground rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border flex flex-col gap-2 mt-4">
        {/* Status chip */}
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] border"
          style={{ background: 'rgba(0,214,143,0.07)', borderColor: 'rgba(0,214,143,0.2)' }}>
          <span className="w-2 h-2 rounded-full bg-success shrink-0 animate-pulse" />
          <div>
            <div className="text-[11.5px] font-semibold text-success">Edge Node Active</div>
            <div className="text-[10px] text-muted-foreground">Low-latency · Live</div>
          </div>
        </div>
        {profile?.role === 'admin' && (
          <Link to="/admin" onClick={onNavigate}>
            <Button variant="ghost" className="w-full justify-start text-xs text-primary hover:bg-sidebar-accent gap-2 h-8">
              <Shield className="h-3.5 w-3.5" /> Admin Panel
            </Button>
          </Link>
        )}
        {/* User row */}
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-8 h-8 rounded-[10px] flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0"
            style={{ background: 'var(--gradient-primary)', boxShadow: '0 2px 10px rgba(124,109,240,0.4)' }}>
            {profile?.full_name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12.5px] font-semibold text-foreground truncate">{profile?.full_name ?? 'User'}</div>
            <div className="text-[10px] text-muted-foreground truncate">Client Account</div>
          </div>
        </div>
        <Button variant="ghost" size="sm"
          className="w-full justify-start text-xs text-muted-foreground hover:bg-sidebar-accent gap-2 h-8"
          onClick={signOut}>
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </Button>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = useCallback(async () => {
    if (!user) return;
    const notifs = await getMyNotifications(user.id);
    setUnreadCount(notifs.filter(n => !n.read).length);
  }, [user]);

  useEffect(() => { if (!loading && !user) navigate('/login'); }, [user, loading, navigate]);
  useEffect(() => { fetchUnread(); }, [fetchUnread, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground text-sm animate-pulse">Loading…</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-sidebar-border bg-sidebar">
        <SidebarContent unreadCount={unreadCount} profile={profile} signOut={signOut} />
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile header */}
        <header className="md:hidden h-14 border-b border-border bg-background flex items-center px-4 gap-3">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-foreground h-9 w-9">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 bg-sidebar border-sidebar-border">
              <Button variant="ghost" size="icon" className="absolute right-3 top-3 h-8 w-8 text-muted-foreground z-10"
                onClick={() => setMobileOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
              <SidebarContent
                onNavigate={() => setMobileOpen(false)}
                unreadCount={unreadCount}
                profile={profile}
                signOut={() => { setMobileOpen(false); signOut(); }}
              />
            </SheetContent>
          </Sheet>
          <span className="font-bold text-sm" style={{
            background: 'linear-gradient(120deg, #a89cf8, #00cec9)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>NeoRecovery</span>
          <div className="ml-auto flex items-center gap-1">
            <Link to="/dashboard/notifications">
              <Button variant="ghost" size="icon" className="relative h-9 w-9 text-foreground">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-primary text-primary-foreground text-[10px] font-bold rounded-full px-1">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
