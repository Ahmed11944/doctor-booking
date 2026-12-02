'use client';

import { motion } from 'framer-motion';
import HeroScene from '@/components/three/HeroScene';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { HeartPulse, Sparkles, ShieldCheck, Users, Award, Clock, ChevronDown, ArrowRight } from 'lucide-react';

const stats = [
  { value: '15+', labelKey: 'years_exp' },
  { value: '10K+', labelKey: 'patients' },
  { value: '98%', labelKey: 'satisfaction' },
  { value: '5K+', labelKey: 'procedures' },
];

const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-50px' },
  transition: { duration: 0.6 },
};

export default function HomePage() {
  const { t, lang } = useLanguage();

  return (
    <div className="min-h-screen bg-[#0a1628] text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <HeroScene />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a1628]/50 to-[#0a1628]" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
              <Sparkles className="w-4 h-4 text-teal-400" />
              <span className="text-sm text-slate-300">{t('nav_home')}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold leading-tight mb-6">
              {t('hero_title')}
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 mb-8 leading-relaxed">
              {t('hero_subtitle')}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/booking">
                <Button variant="premium" size="lg" className="gap-2">
                  {t('hero_cta')}
                  <ArrowRight className="w-5 h-5 rtl-flip" />
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline" size="lg" className="border-slate-600 text-slate-300 hover:border-teal-500 hover:text-teal-400">
                  {t('hero_secondary')}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-500"
        >
          <ChevronDown className="w-8 h-8" />
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-[#132744]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <motion.div key={stat.labelKey} {...fadeInUp}>
                <div className="text-4xl sm:text-5xl font-bold gradient-text mb-2 text-center">{stat.value}</div>
                <div className="text-slate-400 text-sm uppercase tracking-wider text-center">{stat.labelKey}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-[#132744]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2 {...fadeInUp} className="text-3xl font-bold text-center mb-12">{t('why_choose_title')}</motion.h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[{ icon: ShieldCheck, title: 'Expert Care', desc: 'Board-certified specialists' },
              { icon: Clock, title: 'Flexible Scheduling', desc: 'Evening and weekend appointments' },
              { icon: Users, title: 'Personalized Plans', desc: 'Tailored treatment programs' },
            ].map((item, i) => (
              <motion.div key={item.title} {...fadeInUp} transition={{ delay: i * 0.1 }}>
                <div className="glass rounded-2xl p-8 text-center">
                  <item.icon className="w-12 h-12 text-teal-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-slate-400">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-[#0a1628]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-3xl font-bold mb-6">{t('booking_title')}</h2>
            <p className="text-slate-400 mb-8">{t('hero_subtitle')}</p>
            <Link href="/booking">
              <Button variant="premium" size="lg" className="gap-2">
                {t('hero_cta')}
                <ArrowRight className="w-5 h-5 rtl-flip" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
