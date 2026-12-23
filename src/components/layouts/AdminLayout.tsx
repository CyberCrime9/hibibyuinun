import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, FileText, Settings, LogOut, Menu, X, Shield, ChevronRight, IdCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import NeoRecoveryLogo from '@/components/NeoRecoveryLogo';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { path: '/admin',             label: 'Overview',             icon: LayoutDashboard },
  { path: '/admin/users',       label: 'Users',                icon: Users           },
  { path: '/admin/cases',       label: 'Cases',                icon: FileText        },
  { path: '/admin/kyc',         label: 'KYC Verification',     icon: IdCard          },
  { path: '/admin/settings',    label: 'Settings',             icon: Settings        },
];

function AdminSidebarContent({ onNavigate, profile, signOut }:
  { onNavigate?: () => void; profile: any; signOut: () => void }) {
  const location = useLocation();
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-5 pt-7 pb-7">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'var(--gradient-primary)', boxShadow: '0 4px 16px rgba(124,109,240,0.45)' }}>
          <Shield className="h-4 w-4 text-white" />
        </div>
        <div>
          <span className="font-bold text-base tracking-tight" style={{
            background: 'linear-gradient(120deg, #a89cf8, #00cec9)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>Admin Panel</span>
          <div className="text-[10px] text-muted-foreground">NeoRecovery</div>
        </div>
      </div>

      <div className="px-5 pb-2 text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
        Management
      </div>

      <nav className="flex flex-col gap-1 px-3 flex-1">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path} onClick={onNavigate}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[13.5px] font-medium transition-all duration-150',
                active
                  ? 'text-primary border border-primary/20'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
              style={active ? { background: 'linear-gradient(135deg, rgba(124,109,240,0.18), rgba(124,109,240,0.07))' } : undefined}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[60%] rounded-r-full"
                  style={{ background: 'var(--gradient-primary)' }} />
              )}
              <Icon className="h-[18px] w-[18px] shrink-0 opacity-85" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border flex flex-col gap-2 mt-4">
        <Link to="/dashboard" onClick={onNavigate}>
          <Button variant="ghost" className="w-full justify-start text-xs text-muted-foreground hover:bg-sidebar-accent gap-2 h-8">
            <ChevronRight className="h-3.5 w-3.5" /> User Dashboard
          </Button>
        </Link>
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-8 h-8 rounded-[10px] flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0"
            style={{ background: 'var(--gradient-primary)', boxShadow: '0 2px 10px rgba(124,109,240,0.4)' }}>
            {profile?.full_name?.[0]?.toUpperCase() ?? 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12.5px] font-semibold text-foreground truncate">{profile?.full_name ?? 'Admin'}</div>
            <div className="text-[10px] text-muted-foreground">Administrator</div>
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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) { navigate('/login'); return; }
      if (profile && profile.role !== 'admin') navigate('/dashboard');
    }
  }, [user, profile, loading, navigate]);

  if (loading || !profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground text-sm animate-pulse">Loading…</div>
      </div>
    );
  }

  if (profile.role !== 'admin') return null;

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-sidebar-border bg-sidebar">
        <AdminSidebarContent profile={profile} signOut={signOut} />
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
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
              <AdminSidebarContent
                onNavigate={() => setMobileOpen(false)}
                profile={profile}
                signOut={() => { setMobileOpen(false); signOut(); }}
              />
            </SheetContent>
          </Sheet>
          <Shield className="h-4 w-4 text-primary shrink-0" />
          <span className="font-bold text-sm" style={{
            background: 'linear-gradient(120deg, #a89cf8, #00cec9)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>Admin Panel</span>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
