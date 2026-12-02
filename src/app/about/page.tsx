'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/hooks/useLanguage';
import { Award, GraduationCap, CalendarDays, Briefcase } from 'lucide-react';

export default function AboutPage() {
  const { t, lang } = useLanguage();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/public/content')
      .then(r => r.json())
      .then(data => {
        setDoctors(data.doctors || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#0a1628] text-white">
      <Navbar />

      <div className="pt-24 pb-16">
        {/* Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold mb-4"
          >
            {t('about_title')}
          </motion.h1>
          <div className="w-24 h-1 bg-gradient-to-r from-teal-500 to-blue-500 rounded-full" />
        </div>

        {/* Doctor Profiles */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid md:grid-cols-2 gap-8">
              {[1, 2].map(i => (
                <div key={i} className="skeleton h-96 rounded-2xl" />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-20 text-slate-500">No doctor profiles available</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              {doctors.map((doc) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass rounded-2xl overflow-hidden"
                >
                  {/* Photo placeholder */}
                  <div className="h-64 bg-gradient-to-br from-teal-900/50 to-blue-900/50 flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full bg-slate-700 flex items-center justify-center">
                      <span className="text-4xl font-bold text-slate-400">
                        {(lang === 'ar' ? doc.name_ar : doc.name_en).charAt(0)}
                      </span>
                    </div>
                  </div>

                  <div className="p-8">
                    <h2 className="text-2xl font-bold mb-2">
                      {lang === 'ar' ? doc.name_ar : doc.name_en}
                    </h2>
                    <p className="text-teal-400 mb-4">{doc.specialty_en}</p>

                    <p className="text-slate-400 mb-6 leading-relaxed">
                      {lang === 'ar' ? doc.bio_ar : doc.bio_en}
                    </p>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="flex items-center gap-2 text-slate-300 text-sm">
                        <Award className="w-5 h-5 text-teal-400" />
                        <span>{doc.experience_years}+ {lang === 'ar' ? 'سنوات خبرة' : 'years exp'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-300 text-sm">
                        <GraduationCap className="w-5 h-5 text-teal-400" />
                        <span>{lang === 'ar' ? 'معتمد' : 'Certified'}</span>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-4">
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">
                        {lang === 'ar' ? 'المؤهلات' : 'Qualifications'}
                      </p>
                      <p className="text-sm text-slate-400 whitespace-pre-line">
                        {lang === 'ar' ? doc.qualifications_ar : doc.qualifications_en}
                      </p>
                    </div>
                  </div>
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
