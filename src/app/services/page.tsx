'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Calendar, Clock, HeartPulse } from 'lucide-react';

interface Service {
  id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  price: number;
  duration_minutes: number;
  category: string;
}

export default function ServicesPage() {
  const { t, lang } = useLanguage();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    fetch('/api/services?visible=true')
      .then(r => r.json())
      .then(data => {
        setServices(data || []);
        setLoading(false);
      });
  }, []);

  const categories = ['all', 'pain', 'sports', 'spine', 'neurological', 'rehabilitation', 'pediatric', 'manual'];
  const filtered = filter === 'all' ? services : services.filter(s => s.category === filter);

  return (
    <div className="min-h-screen bg-[#0a1628] text-white">
      <Navbar />

      <div className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold mb-4"
          >
            {t('services_title')}
          </motion.h1>
          <div className="w-24 h-1 bg-gradient-to-r from-teal-500 to-blue-500 rounded-full mb-12" />

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full text-sm transition-all ${
                  filter === cat
                    ? 'bg-teal-600 text-white'
                    : 'bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                {cat === 'all' ? (lang === 'ar' ? 'الكل' : 'All') : cat}
              </button>
            ))}
          </div>

          {/* Services Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="skeleton h-72 rounded-2xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              {lang === 'ar' ? 'لا توجد خدمات متاحة حالياً' : 'No services available at this time'}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((service, i) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass rounded-2xl p-6 hover:bg-white/10 transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <HeartPulse className="w-6 h-6 text-teal-400" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">
                    {lang === 'ar' ? service.title_ar : service.title_en}
                  </h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-3">
                    {lang === 'ar' ? service.description_ar : service.description_en}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {service.duration_minutes}m
                    </span>
                    <span className="text-teal-400 font-semibold">
                      {service.price} SAR
                    </span>
                  </div>
                  <Link href={`/booking?service=${service.id}`}>
                    <Button variant="outline" className="w-full border-slate-700 text-slate-300 hover:border-teal-500 hover:text-teal-400">
                      <Calendar className="w-4 h-4 ltr:ml-2 rtl:mr-2" />
                      {t('nav_booking')}
                    </Button>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
