import { useEffect, useState } from 'react';
import { Save, Loader2, Phone, Mail, Building2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAdminSettings, updateAdminSettings } from '@/services/api';
import type { AdminSettings } from '@/types/types';
import { toast } from 'sonner';

const CONTACT_FIELDS: { key: keyof AdminSettings; label: string; placeholder: string; icon: typeof Phone }[] = [
  { key: 'support_phone',  label: 'Primary support phone',   placeholder: '+1 555 000 0000', icon: Phone },
  { key: 'support_phone2', label: 'Secondary support phone', placeholder: '+1 555 000 0001', icon: Phone },
  { key: 'support_email',  label: 'Primary support email',   placeholder: 'support@example.com', icon: Mail },
  { key: 'support_email2', label: 'Secondary support email', placeholder: 'help@example.com', icon: Mail },
];

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAdminSettings().then(s => {
      if (s) {
        setValues({
          support_phone: s.support_phone ?? '',
          support_phone2: s.support_phone2 ?? '',
          support_email: s.support_email ?? '',
          support_email2: s.support_email2 ?? '',
          company_about: s.company_about ?? '',
        });
      }
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await updateAdminSettings(values as Partial<AdminSettings>);
      toast.success('Settings saved');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6 max-w-3xl">
        <div>
          <h1 className="text-xl font-bold text-balance">Settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Contact details shown to clients</p>
        </div>

        <Card className="bg-card border-border rounded-sm">
          <CardHeader className="pb-3 px-4 pt-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" /> Support contact
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            {CONTACT_FIELDS.map(({ key, label, placeholder, icon: Icon }) => (
              <div key={String(key)} className="space-y-1.5">
                <Label htmlFor={String(key)} className="text-[12px] flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" /> {label}
                </Label>
                <Input id={String(key)} value={values[String(key)] ?? ''}
                  onChange={e => setValues(prev => ({ ...prev, [String(key)]: e.target.value }))}
                  placeholder={placeholder} disabled={loading}
                  className="h-9 text-[13px] bg-background border-border" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-card border-border rounded-sm">
          <CardHeader className="pb-3 px-4 pt-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" /> About the company
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <Textarea value={values.company_about ?? ''}
              onChange={e => setValues(prev => ({ ...prev, company_about: e.target.value }))}
              placeholder="Short description shown to clients…" disabled={loading}
              className="min-h-24 text-[13px] bg-background border-border resize-none" />
          </CardContent>
        </Card>

        <Button className="w-full md:w-auto h-9 bg-primary text-primary-foreground hover:brightness-110 gap-2"
          onClick={save} disabled={saving || loading}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving…' : 'Save settings'}
        </Button>
      </div>
    </AdminLayout>
  );
}
