'use client';

import { useLanguage } from '@/hooks/useLanguage';
import { HeartPulse, MapPin, Phone, Mail, MessageSquare } from 'lucide-react';
import Link from 'next/link';

const currentYear = new Date().getFullYear();
const socialLinks = [
  { label: 'Facebook', href: '#', icon: 'f' },
  { label: 'Twitter', href: '#', icon: 't' },
  { label: 'Instagram', href: '#', icon: 'i' },
  { label: 'YouTube', href: '#', icon: 'y' },
];

export default function Footer() {
  const { t, lang } = useLanguage();

  return (
    <footer className="bg-[#0a1628] border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <HeartPulse className="w-8 h-8 text-teal-400" />
              <span className="text-white font-bold text-xl">Al-Shifa</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              {t('hero_subtitle')}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('nav_services')}</h4>
            <ul className="space-y-2">
              {['back_pain', 'neck_pain', 'sports_injuries', 'disc_problems'].map((key) => (
                <li key={key}>
                  <Link href="/services" className="text-slate-400 hover:text-teal-400 text-sm transition-colors">
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('contact_title')}</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-slate-400 text-sm">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
                <span>{t('address_en')}</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400 text-sm">
                <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                <span>{t('phone')}</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400 text-sm">
                <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                <span>{t('email')}</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-white font-semibold mb-4">Social</h4>
            <div className="flex gap-3">
              {socialLinks.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-teal-600 hover:text-white transition-all text-xs font-bold"
                >
                  {label[0]}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 text-center">
          <p className="text-slate-500 text-sm">{t('copyright')} © {currentYear} Al-Shifa Clinic</p>
        </div>
      </div>
    </footer>
  );
}
