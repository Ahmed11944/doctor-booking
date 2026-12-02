'use client';

import { useLanguage } from '@/hooks/useLanguage';

export default function AdminContentPage() {
  const { t, lang } = useLanguage();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">{t('manage_content')}</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { href: '/admin/services', title: lang === 'ar' ? 'إدارة الخدمات' : 'Services', desc: lang === 'ar' ? 'إضافة وتعديل وحذف الخدمات' : 'Add, edit and delete services' },
          { href: '/admin/doctors', title: lang === 'ar' ? 'إدارة الأطباء' : 'Doctors', desc: lang === 'ar' ? 'إدارة ملفات الأطباء' : 'Manage doctor profiles' },
          { href: '/admin/testimonials', title: t('testimonials_title'), desc: lang === 'ar' ? 'إدارة شهادات المرضى' : 'Manage patient testimonials' },
          { href: '/admin/gallery', title: lang === 'ar' ? 'معرض الصور' : 'Gallery', desc: lang === 'ar' ? 'إدارة صور العيادة' : 'Manage clinic photos' },
          { href: '/admin/faq', title: t('faq_title'), desc: lang === 'ar' ? 'إدارة الأسئلة الشائعة' : 'Manage FAQs' },
          { href: '/admin/settings', title: t('manage_settings'), desc: lang === 'ar' ? 'إعدادات الموقع العامة' : 'General website settings' },
        ].map(item => (
          <a key={item.href} href={item.href} className="glass rounded-xl p-6 hover:bg-white/10 transition-all group cursor-pointer">
            <h3 className="font-semibold text-lg mb-2 group-hover:text-teal-400 transition-colors">{item.title}</h3>
            <p className="text-sm text-slate-400">{item.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
