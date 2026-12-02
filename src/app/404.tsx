'use client';

import { motion } from 'framer-motion';
import { Home, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const { t, lang } = useLanguage();
  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center px-4"
      >
        <h1 className="text-9xl font-bold gradient-text mb-4">404</h1>
        <p className="text-xl text-slate-400 mb-8">
          {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
        </p>
        <Link href="/">
          <Button variant="premium" className="gap-2">
            <Home className="w-5 h-5" />
            {lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
            <ArrowRight className="w-5 h-5 rtl-flip" />
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
