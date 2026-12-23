import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, FileSearch, MessagesSquare, ClipboardCheck, ArrowRight,
  Lock, Scale, Landmark, Phone, Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import NeoRecoveryLogo from '@/components/NeoRecoveryLogo';
import ThemeToggle from '@/components/ThemeToggle';
import { useAuth } from '@/contexts/AuthContext';
import { SERVICES } from '@/lib/services';

const STEPS = [
  { icon: FileSearch, title: 'Submit your case', desc: 'Choose the service that fits your situation and complete a confidential intake form.' },
  { icon: ClipboardCheck, title: 'Case review', desc: 'Our team reviews the details you provide and confirms what evidence is needed.' },
  { icon: MessagesSquare, title: 'Work with your case manager', desc: 'Message our team directly from your dashboard and follow progress as it happens.' },
  { icon: ShieldCheck, title: 'Documented outcome', desc: 'Every step is recorded on your case file, with a written summary of the outcome.' },
];

const PRINCIPLES = [
  { icon: Lock, title: 'Confidential by default', desc: 'Case details are visible only to you and your assigned review team.' },
  { icon: Scale, title: 'No upfront payment', desc: 'We do not ask for money before work begins. Any fee is agreed in writing first.' },
  { icon: Landmark, title: 'Documented process', desc: 'Every case has a reference number and a visible status history.' },
];

export default function HomePage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate(profile?.role === 'admin' ? '/admin' : '/dashboard');
  }, [user, profile, navigate]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <NeoRecoveryLogo size={36} />
            <div className="min-w-0">
              <div className="text-primary font-bold text-base md:text-lg leading-none">NEO RECOVERY</div>
              <div className="text-muted-foreground text-[9px] md:text-[10px] tracking-widest uppercase">Asset Recovery Group</div>
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#services" className="hover:text-foreground transition-colors">Services</a>
            <a href="#process" className="hover:text-foreground transition-colors">How It Works</a>
            <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
          </div>
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <ThemeToggle className="h-9 w-9 text-foreground border border-border hover:bg-secondary" />
            <Link to="/login">
              <Button variant="ghost" className="text-foreground border border-border hover:bg-secondary text-sm h-9">
                Sign In
              </Button>
            </Link>
            <Link to="/register" className="hidden md:block">
              <Button className="bg-primary text-primary-foreground hover:brightness-110 text-sm font-semibold h-9">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-28 md:pt-32 pb-16 md:pb-20 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 20% 0%, rgba(124,109,240,0.10), transparent 60%)' }} />
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid md:grid-cols-2 gap-10 md:gap-12 items-center relative">
          <div>
            <div className="inline-flex items-center gap-2 border border-primary/40 rounded-sm px-3 py-1 mb-6 text-[11px] text-primary font-semibold tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Confidential case review
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-balance leading-tight mb-5">
              Document and pursue <span className="text-primary">recovery of stolen funds</span>
            </h1>
            <p className="text-[15px] text-muted-foreground text-pretty leading-relaxed mb-7 max-w-prose">
              Submit your case, work directly with a case manager, and follow every step from your dashboard.
              No upfront payment, no hidden charges — any fee is agreed in writing before work begins.
            </p>
            <div className="flex flex-col md:flex-row gap-3">
              <Link to="/register">
                <Button className="w-full md:w-auto h-11 px-6 bg-primary text-primary-foreground hover:brightness-110 font-semibold gap-2">
                  Start a case <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#process">
                <Button variant="ghost" className="w-full md:w-auto h-11 px-6 border border-border text-foreground hover:bg-secondary">
                  How it works
                </Button>
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 md:p-6"
            style={{ boxShadow: '0 20px 60px -20px rgba(124,109,240,0.25)' }}>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground mb-4">
              What we handle
            </div>
            <div className="space-y-2.5">
              {SERVICES.map(s => (
                <div key={s.type} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: s.gradient }}>
                    <s.icon className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-[13px] text-foreground">{s.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-16 md:py-20 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-balance mb-2">Our services</h2>
            <p className="text-[14px] text-muted-foreground text-pretty max-w-prose">
              Each service has its own intake form so we can review your situation properly.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SERVICES.map(s => (
              <div key={s.type} className="rounded-xl border border-border bg-card p-5 h-full flex flex-col">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 shrink-0"
                  style={{ background: s.gradient, boxShadow: `0 4px 16px ${s.glow}` }}>
                  <s.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-[15px] font-semibold text-foreground text-balance mb-1.5">{s.title}</h3>
                <p className="text-[13px] text-muted-foreground text-pretty leading-relaxed flex-1">{s.tagline}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="py-16 md:py-20 border-t border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-balance mb-2">How it works</h2>
            <p className="text-[14px] text-muted-foreground text-pretty max-w-prose">
              A clear, documented process from first contact to final outcome.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map(({ icon: Icon, title, desc }, i) => (
              <div key={title} className="rounded-xl border border-border bg-card p-5 h-full flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-primary/10">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-[11px] font-bold text-muted-foreground">STEP {i + 1}</span>
                </div>
                <h3 className="text-[14px] font-semibold text-foreground text-balance mb-1.5">{title}</h3>
                <p className="text-[12.5px] text-muted-foreground text-pretty leading-relaxed flex-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-16 md:py-20 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PRINCIPLES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-border bg-card p-5 h-full">
                <Icon className="h-5 w-5 text-primary mb-3" />
                <h3 className="text-[14px] font-semibold text-foreground text-balance mb-1.5">{title}</h3>
                <p className="text-[12.5px] text-muted-foreground text-pretty leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 md:py-20 border-t border-border bg-muted/30">
        <div className="max-w-3xl mx-auto px-4 md:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-balance mb-3">Ready to start?</h2>
          <p className="text-[14px] text-muted-foreground text-pretty mb-7">
            Create an account and submit your case. Our team will review it and get back to you.
          </p>
          <div className="flex flex-col md:flex-row gap-3 justify-center">
            <Link to="/register">
              <Button className="w-full md:w-auto h-11 px-6 bg-primary text-primary-foreground hover:brightness-110 font-semibold gap-2">
                Create an account <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="ghost" className="w-full md:w-auto h-11 px-6 border border-border text-foreground hover:bg-secondary">
                Sign in
              </Button>
            </Link>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 mt-8 text-[12.5px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> Support available in your dashboard</span>
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Message your case manager directly</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <NeoRecoveryLogo size={24} />
            <span className="text-[12px] text-muted-foreground">© {new Date().getFullYear()} Neo Recovery Group</span>
          </div>
          <div className="flex items-center gap-5 text-[12px] text-muted-foreground">
            <a href="#services" className="hover:text-foreground transition-colors">Services</a>
            <a href="#process" className="hover:text-foreground transition-colors">Process</a>
            <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
