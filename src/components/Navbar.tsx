'use client';

import { useLanguage } from '@/hooks/useLanguage';
import { Button } from './ui/button';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Languages, Calendar, HeartPulse } from 'lucide-react';
import Link from 'next/link';

const navLinks = [
  { href: '/', labelKey: 'nav_home' },
  { href: '/about', labelKey: 'nav_about' },
  { href: '/services', labelKey: 'nav_services' },
  { href: '/contact', labelKey: 'nav_contact' },
];

export default function Navbar() {
  const { lang, t, setLang, dir } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <HeartPulse className="w-8 h-8 text-teal-400" />
            <span className="text-white font-bold text-lg hidden sm:block">
              {t('nav_home').replace(/\s.*/, '')}
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-slate-300 hover:text-teal-400 transition-colors text-sm font-medium"
              >
                {t(link.labelKey)}
              </Link>
            ))}
            <Link href="/booking">
              <Button variant="premium" size="sm" className="gap-2">
                <Calendar className="w-4 h-4" />
                {t('nav_booking')}
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="gap-2 text-slate-300"
            >
              <Languages className="w-4 h-4" />
              {lang === 'ar' ? 'EN' : 'عربي'}
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-slate-300 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-dark border-t border-white/10"
          >
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-slate-300 hover:text-teal-400 transition-colors py-2"
                  onClick={() => setMobileOpen(false)}
                >
                  {t(link.labelKey)}
                </Link>
              ))}
              <Link href="/booking" onClick={() => setMobileOpen(false)}>
                <Button variant="premium" className="w-full gap-2">
                  <Calendar className="w-4 h-4" />
                  {t('nav_booking')}
                </Button>
              </Link>
              <Button
                variant="ghost"
                onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                className="w-full gap-2 text-slate-300"
              >
                <Languages className="w-4 h-4" />
                {lang === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
