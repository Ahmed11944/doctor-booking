'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CheckCircle, AlertCircle } from 'lucide-react';

export default function AdminSettingsPage() {
  const { t, lang } = useLanguage();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings').then(r => r.json()).then(data => {
      setSettings(data || {});
      setLoading(false);
    });
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings(s => ({ ...s, [key]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) setSaved(true);
  };

  if (loading) return <div className="skeleton h-64 rounded-xl" />;

  const fields = [
    { key: 'clinic_name', label: lang === 'ar' ? 'اسم العيادة' : 'Clinic Name' },
    { key: 'phone', label: lang === 'ar' ? 'الهاتف' : 'Phone' },
    { key: 'whatsapp', label: 'WhatsApp' },
    { key: 'email', label: lang === 'ar' ? 'البريد الإلكتروني' : 'Email' },
    { key: 'address_ar', label: lang === 'ar' ? 'العنوان بالعربية' : 'Address (Arabic)' },
    { key: 'address_en', label: lang === 'ar' ? 'العنوان بالإنجليزية' : 'Address (English)' },
    { key: 'opening_hours_ar', label: lang === 'ar' ? 'ساعات العمل - عربي' : 'Opening Hours (Arabic)' },
    { key: 'opening_hours_en', label: lang === 'ar' ? 'ساعات العمل - إنجليزي' : 'Opening Hours (English)' },
    { key: 'facebook', label: 'Facebook URL' },
    { key: 'twitter', label: 'Twitter/X URL' },
    { key: 'instagram', label: 'Instagram URL' },
    { key: 'youtube', label: 'YouTube URL' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">{t('manage_settings')}</h2>
        {saved && (
          <div className="flex items-center gap-2 text-green-400 text-sm">
            <CheckCircle className="w-4 h-4" />
            {lang === 'ar' ? 'تم الحفظ بنجاح' : 'Saved successfully'}
          </div>
        )}
      </div>

      <div className="glass rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fields.map(field => (
            <div key={field.key}>
              <label className="block text-sm text-slate-400 mb-2">{field.label}</label>
              <Input
                value={settings[field.key] || ''}
                onChange={e => handleChange(field.key, e.target.value)}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
          ))}
        </div>

        <Button
          variant="premium"
          onClick={handleSave}
          loading={saving}
          className="gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          {t('save')}
        </Button>
      </div>
    </div>
  );
}
