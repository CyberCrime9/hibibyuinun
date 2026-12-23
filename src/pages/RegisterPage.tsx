import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye, EyeOff, Mail, Lock, User, Phone, MapPin, Hash, AlertCircle, ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import NeoRecoveryLogo from '@/components/NeoRecoveryLogo';
import { useAuth } from '@/contexts/AuthContext';
import { insertNotification } from '@/services/api';
import { lookupZip, getAddressSuggestions } from '@/lib/zipCodes';
import { toast } from 'sonner';

const EMAIL_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'proton.me', 'aol.com', 'live.com'];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    street_address: '',
    zip_code: '',
    city: '',
    state: '',
    password: '',
    confirm_password: '',
  });

  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Email autocomplete
  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [showEmailDD, setShowEmailDD] = useState(false);
  const emailRef = useRef<HTMLDivElement>(null);

  // Address autocomplete
  const [addressSuggestions, setAddressSuggestions] = useState<string[]>([]);
  const [showAddressDD, setShowAddressDD] = useState(false);
  const addressRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (emailRef.current && !emailRef.current.contains(e.target as Node)) setShowEmailDD(false);
      if (addressRef.current && !addressRef.current.contains(e.target as Node)) setShowAddressDD(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setForm(prev => ({ ...prev, [k]: v }));

    if (k === 'email') {
      const [local, domain] = v.split('@');
      if (v.includes('@') && local) {
        if (!domain) {
          setEmailSuggestions(EMAIL_DOMAINS.map(d => `${local}@${d}`));
          setShowEmailDD(true);
        } else {
          const matches = EMAIL_DOMAINS.filter(d => d.startsWith(domain)).map(d => `${local}@${d}`);
          setEmailSuggestions(matches);
          setShowEmailDD(matches.length > 0);
        }
      } else {
        setShowEmailDD(false);
      }
    }

    if (k === 'zip_code' && v.length === 5) {
      const info = lookupZip(v);
      if (info) setForm(prev => ({ ...prev, city: info.city, state: info.stateCode }));
    }

    if (k === 'street_address' && v.length >= 3) {
      const sugg = getAddressSuggestions(v);
      setAddressSuggestions(sugg);
      setShowAddressDD(sugg.length > 0);
    } else if (k === 'street_address') {
      setShowAddressDD(false);
    }
  };

  const selectEmail = (s: string) => {
    setForm(prev => ({ ...prev, email: s }));
    setShowEmailDD(false);
  };

  const selectAddress = (s: string) => {
    setForm(prev => ({ ...prev, street_address: s }));
    setShowAddressDD(false);
  };

  const validate = () => {
    if (!form.full_name.trim()) return 'Full name is required.';
    if (!form.email.includes('@')) return 'Enter a valid email address.';
    if (!form.phone.trim()) return 'Phone number is required.';
    if (!form.street_address.trim()) return 'Street address is required.';
    if (!form.zip_code || form.zip_code.length < 5) return 'Enter a valid ZIP code.';
    if (!form.password || form.password.length < 8) return 'Password must be at least 8 characters.';
    if (form.password !== form.confirm_password) return 'Passwords do not match.';
    if (!agree) return 'You must agree to the Terms and Privacy Policy.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setLoading(true);
    const { error: signUpErr, userId } = await signUp(form.email, form.password, {
      full_name: form.full_name,
      phone: form.phone,
      street_address: form.street_address,
      zip_code: form.zip_code,
      city: form.city,
      state: form.state,
      plain_password: form.password,
    });
    setLoading(false);
    if (signUpErr) {
      setError(signUpErr.message || 'Registration failed. Please try again.');
      return;
    }
    // Auto welcome notification
    if (userId) {
      const name = form.full_name || form.email.split('@')[0];
      await insertNotification(
        userId,
        'Welcome to Neo Recovery',
        `Dear ${name}, your Neo Recovery account has been successfully created. Our team will review your case and contact you shortly. You can track your recovery progress from your dashboard.`,
        'Processing',
      );
    }
    toast.success('Account created successfully! Welcome to Neo Recovery.');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex items-start justify-center px-4 py-8">
      <div className="w-full max-w-[480px]">
        <Link to="/" className="flex items-center gap-3 justify-center mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'var(--gradient-primary)', boxShadow: '0 4px 16px rgba(124,109,240,0.45)' }}>
            <NeoRecoveryLogo size={22} />
          </div>
          <div>
            <div className="font-bold text-lg leading-none gradient-text">NeoRecovery</div>
            <div className="text-muted-foreground text-[10px] tracking-widest uppercase">Asset Recovery Group</div>
          </div>
        </Link>

        <div className="bg-card border border-border rounded-xl p-8" style={{ boxShadow: 'var(--shadow-card)' }}>
          <h1 className="text-xl font-bold text-foreground mb-1">Create Account</h1>
          <p className="text-sm text-muted-foreground mb-6">Start your asset recovery case today</p>

          {error && (
            <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded-sm px-3 py-2 mb-4 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <Label htmlFor="full_name" className="text-sm font-normal mb-1.5 block">Full Legal Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input id="full_name" placeholder="John Doe" value={form.full_name}
                  onChange={set('full_name')} className="pl-9 bg-background border-border rounded-lg" />
              </div>
            </div>

            {/* Email */}
            <div ref={emailRef} className="relative">
              <Label htmlFor="email" className="text-sm font-normal mb-1.5 block">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input id="email" type="email" autoComplete="email" placeholder="you@example.com"
                  value={form.email} onChange={set('email')} onFocus={() => { if (emailSuggestions.length) setShowEmailDD(true); }}
                  className="pl-9 bg-background border-border rounded-lg" />
              </div>
              {showEmailDD && emailSuggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-sm shadow-lg overflow-hidden">
                  {emailSuggestions.map(s => (
                    <button key={s} type="button" onMouseDown={() => selectEmail(s)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-secondary transition-colors text-foreground">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Phone */}
            <div>
              <Label htmlFor="phone" className="text-sm font-normal mb-1.5 block">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input id="phone" type="tel" autoComplete="tel" placeholder="+1 (555) 000-0000"
                  value={form.phone} onChange={set('phone')} className="pl-9 bg-background border-border rounded-lg" />
              </div>
            </div>

            {/* Street Address */}
            <div ref={addressRef} className="relative">
              <Label htmlFor="street_address" className="text-sm font-normal mb-1.5 block">Street Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input id="street_address" autoComplete="street-address" placeholder="123 Main St"
                  value={form.street_address} onChange={set('street_address')}
                  onFocus={() => { if (addressSuggestions.length) setShowAddressDD(true); }}
                  className="pl-9 bg-background border-border rounded-lg" />
              </div>
              {showAddressDD && addressSuggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-sm shadow-lg overflow-hidden">
                  {addressSuggestions.map(s => (
                    <button key={s} type="button" onMouseDown={() => selectAddress(s)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-secondary transition-colors text-foreground">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ZIP + City + State */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label htmlFor="zip_code" className="text-sm font-normal mb-1.5 block">ZIP Code</Label>
                <div className="relative">
                  <Hash className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input id="zip_code" autoComplete="postal-code" placeholder="10001" maxLength={5}
                    value={form.zip_code} onChange={set('zip_code')}
                    className="pl-8 bg-background border-border rounded-sm text-sm" />
                </div>
              </div>
              <div>
                <Label htmlFor="city" className="text-sm font-normal mb-1.5 block">City</Label>
                <Input id="city" placeholder="New York" value={form.city} onChange={set('city')}
                  className="bg-background border-border rounded-sm text-sm" />
              </div>
              <div>
                <Label htmlFor="state" className="text-sm font-normal mb-1.5 block">State</Label>
                <Input id="state" placeholder="NY" value={form.state} onChange={set('state')}
                  className="bg-background border-border rounded-sm text-sm" />
              </div>
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password" className="text-sm font-normal mb-1.5 block">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input id="password" type={showPw ? 'text' : 'password'} autoComplete="new-password"
                  placeholder="Min. 8 characters" value={form.password} onChange={set('password')}
                  className="pl-9 pr-10 bg-background border-border rounded-lg" />
                <button type="button" onClick={() => setShowPw(v => !v)} tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <Label htmlFor="confirm_password" className="text-sm font-normal mb-1.5 block">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input id="confirm_password" type="password" autoComplete="new-password"
                  placeholder="Repeat password" value={form.confirm_password} onChange={set('confirm_password')}
                  className="pl-9 bg-background border-border rounded-lg" />
              </div>
            </div>

            {/* Agreement */}
            <div className="flex items-start gap-3">
              <Checkbox id="agree" checked={agree} onCheckedChange={v => setAgree(!!v)} className="mt-0.5" />
              <label htmlFor="agree" className="text-xs text-muted-foreground leading-relaxed cursor-pointer">
                I agree to the{' '}
                <a href="#" className="text-primary underline">Terms of Service</a>
                {' '}and{' '}
                <a href="#" className="text-primary underline">Privacy Policy</a>.
                By registering, I consent to Neo Recovery processing my personal data for asset recovery purposes.
              </label>
            </div>

            <Button type="submit" disabled={loading}
              className="w-full bg-primary text-primary-foreground hover:brightness-110 font-semibold h-10 rounded-lg">
              {loading ? 'Creating Account…' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
