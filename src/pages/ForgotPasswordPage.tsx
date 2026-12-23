import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import NeoRecoveryLogo from '@/components/NeoRecoveryLogo';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'email' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) { setError('Please enter a valid email address.'); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    toast.success('Reset link sent!');
    setStep('done');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-[400px]">
        <Link to="/" className="flex items-center gap-2 justify-center mb-8">
          <NeoRecoveryLogo size={40} />
          <div>
            <div className="text-primary font-bold text-lg leading-none">NEO RECOVERY</div>
            <div className="text-muted-foreground text-[10px] tracking-widest uppercase">Asset Recovery Group</div>
          </div>
        </Link>

        <div className="bg-card border border-border rounded-sm p-8">
          {step === 'email' ? (
            <>
              <h1 className="text-xl font-bold text-foreground mb-1">Reset Password</h1>
              <p className="text-sm text-muted-foreground mb-6">
                Enter your registered email address and we'll send you a secure reset link.
              </p>

              {error && (
                <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded-sm px-3 py-2 mb-4 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="email" className="text-sm font-normal mb-1.5 block">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input id="email" type="email" placeholder="your@email.com"
                      value={email} onChange={e => setEmail(e.target.value)}
                      className="pl-9 bg-background border-border rounded-sm" />
                  </div>
                </div>
                <Button type="submit" disabled={loading}
                  className="w-full bg-primary text-primary-foreground hover:brightness-110 font-semibold h-10 rounded-sm">
                  {loading ? 'Sending…' : 'Send Reset Link'}
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <CheckCircle className="h-12 w-12 text-[hsl(151,66%,45%)] mx-auto mb-4" />
              <h2 className="text-lg font-bold text-foreground mb-2">Check Your Email</h2>
              <p className="text-sm text-muted-foreground mb-6">
                We sent a password reset link to <span className="text-foreground font-medium">{email}</span>.
                Check your inbox (and spam folder).
              </p>
              <Button variant="ghost" className="border border-border text-foreground hover:bg-secondary"
                onClick={() => setStep('email')}>
                Resend Link
              </Button>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-border text-center">
            <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground flex items-center justify-center gap-1">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
