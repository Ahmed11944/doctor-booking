'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/text-area';
import { MapPin, Phone, Mail, Clock, MessageSquare } from 'lucide-react';

export default function ContactPage() {
  const { t, lang } = useLanguage();
  const [settings, setSettings] = useState<any>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetch('/api/public/content').then(r => r.json()).then(data => {
      setSettings(data.settings || {});
    });
  }, []);

  const handleContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    // Simulate sending (in production, integrate email service)
    await new Promise(r => setTimeout(r, 1000));
    setSending(false);
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-[#0a1628] text-white">
      <Navbar />
      <div className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-center mb-12"
          >
            {t('contact_title')}
          </motion.h1>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Info Cards */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Location */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-teal-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{lang === 'ar' ? 'العنوان' : 'Address'}</h3>
                    <p className="text-slate-400 text-sm">{settings.address_en || settings.address_ar}</p>
                  </div>
                </div>
              </div>

              {/* Phone */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-teal-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{lang === 'ar' ? 'الهاتف' : 'Phone'}</h3>
                    <p className="text-slate-400 text-sm">{settings.phone}</p>
                    <a
                      href={`https://wa.me/${(settings.whatsapp || settings.phone)?.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-2 text-teal-400 text-sm hover:underline"
                    >
                      <MessageSquare className="w-4 h-4" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>

              {/* Hours */}
              <div className="glass rounded-2xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-teal-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{lang === 'ar' ? 'ساعات العمل' : 'Opening Hours'}</h3>
                    <p className="text-slate-400 text-sm">{lang === 'ar' ? settings.opening_hours_ar : settings.opening_hours_en}</p>
                  </div>
                </div>
              </div>

              {/* Map Placeholder */}
              <div className="glass rounded-2xl overflow-hidden h-48 flex items-center justify-center bg-slate-800">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3624.900!2d46.6753!3d24.7136!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjTCsDQyJzQ5LjAiTiA0NsKwNDAnMzEuMSJF!5e0!3m2!1sen!2ssa!4v1"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {sent ? (
                <div className="glass rounded-2xl p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-4">
                    <MessageSquare className="w-8 h-8 text-teal-400" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">
                    {lang === 'ar' ? 'تم إرسال رسالتك!' : 'Message Sent!'}
                  </h3>
                  <p className="text-slate-400 mb-6">
                    {lang === 'ar' ? 'سنتواصل معك قريباً' : 'We will get back to you soon'}
                  </p>
                  <Button variant="outline" onClick={() => setSent(false)}>
                    {lang === 'ar' ? 'إرسال رسالة أخرى' : 'Send Another Message'}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleContact} className="glass rounded-2xl p-8 space-y-6">
                  <h3 className="text-xl font-semibold mb-6">
                    {lang === 'ar' ? 'أرسل لنا رسالة' : 'Send Us a Message'}
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">{lang === 'ar' ? 'الاسم' : 'Name'}</label>
                      <Input required placeholder={lang === 'ar' ? 'اسمك' : 'Your name'} className="bg-slate-800 border-slate-700 text-white" />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">{lang === 'ar' ? 'الهاتف' : 'Phone'}</label>
                      <Input required type="tel" placeholder="+966 5X XXX XXXX" className="bg-slate-800 border-slate-700 text-white" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-400 mb-2">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</label>
                    <Input type="email" placeholder="you@example.com" className="bg-slate-800 border-slate-700 text-white" />
                  </div>

                  <div>
                    <label className="block text-sm text-slate-400 mb-2">{lang === 'ar' ? 'الرسالة' : 'Message'}</label>
                    <Textarea required rows={4} placeholder={lang === 'ar' ? 'اكتب رسالتك هنا...' : 'Write your message here...'} className="bg-slate-800 border-slate-700 text-white resize-none" />
                  </div>

                  <Button type="submit" variant="premium" loading={sending} className="w-full">
                    {lang === 'ar' ? 'إرسال الرسالة' : 'Send Message'}
                  </Button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
