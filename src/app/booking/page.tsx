'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/text-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock, User, Phone, Mail, FileText, CheckCircle, AlertCircle } from 'lucide-react';

interface Service {
  id: string;
  title_ar: string;
  title_en: string;
  price: number;
  duration_minutes: number;
}

interface Doctor {
  id: string;
  name_ar: string;
  name_en: string;
}

interface TimeSlot {
  time: string;
  is_available: boolean;
}

type FormStep = 'service' | 'details' | 'confirm' | 'success';

export default function BookingPage() {
  const { t, lang } = useLanguage();
  const [step, setStep] = useState<FormStep>('service');
  const [services, setServices] = useState<Service[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    service_id: '',
    doctor_id: '',
    date: '',
    time_slot: '',
    patient_name_ar: '',
    patient_name_en: '',
    phone: '',
    email: '',
    notes_ar: '',
    notes_en: '',
  });
  const [confirmation, setConfirmation] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([
      fetch('/api/services?visible=true').then(r => r.json()),
      fetch('/api/doctors').then(r => r.json()),
    ]).then(([svcs, docs]) => {
      setServices(svcs || []);
      setDoctors(docs || []);
      setLoading(false);
    });

    // Check for pre-selected service in URL
    const params = new URLSearchParams(window.location.search);
    const svcId = params.get('service');
    if (svcId) setForm(f => ({ ...f, service_id: svcId }));
  }, []);

  useEffect(() => {
    if (form.date) {
      const params = new URLSearchParams({ date: form.date });
      if (form.doctor_id) params.set('doctorId', form.doctor_id);
      fetch(`/api/appointments/slots?${params}`).then(r => r.json()).then(data => {
        setTimeSlots(data.slots || []);
      });
    }
  }, [form.date, form.doctor_id]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.service_id) errs.service_id = 'Required';
    if (!form.date) errs.date = 'Required';
    if (!form.time_slot) errs.time_slot = 'Required';
    if (!form.patient_name_ar || !form.patient_name_en) errs.name = 'Required';
    if (!form.phone) errs.phone = 'Required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setConfirmation(data);
        setStep('success');
      } else {
        setErrors({ submit: data.error || 'Booking failed' });
      }
    } catch {
      setErrors({ submit: 'Network error' });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedService = services.find(s => s.id === form.service_id);
  const selectedDoctor = doctors.find(d => d.id === form.doctor_id);
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(new Date().toISOString().split('T')[0]);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a1628] text-white">
      <Navbar />
      <div className="pt-24 pb-16">
        <div className="max-w-2xl mx-auto px-4">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-center mb-8"
          >
            {t('booking_title')}
          </motion.h1>

          {/* Progress Steps */}
          <div className="flex justify-center gap-4 mb-8 text-sm">
            {(['service', 'details', 'confirm'] as FormStep[]).map((s, i) => (
              <div key={s} className={`flex items-center gap-2 ${step === s || (step === 'success' && i < 2) ? 'text-teal-400' : 'text-slate-500'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === s || (step === 'success' && i < 2) ? 'bg-teal-600' : 'bg-slate-700'}`}>
                  {i + 1}
                </div>
                <span className="hidden sm:inline">{['Service', 'Details', 'Confirm'][i]}</span>
              </div>
            ))}
          </div>

          {step === 'service' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              {/* Service Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">{t('nav_services')}</label>
                <Select value={form.service_id} onValueChange={v => setForm(f => ({ ...f, service_id: v }))}>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Select a service..." />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {services.map(s => (
                      <SelectItem key={s.id} value={s.id} className="text-white focus:bg-slate-700">
                        {lang === 'ar' ? s.title_ar : s.title_en} - {s.price} SAR
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.service_id && <p className="text-red-400 text-sm mt-1">{errors.service_id}</p>}
              </div>

              {/* Doctor Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  {lang === 'ar' ? 'اختر الطبيب (اختياري)' : 'Select Doctor (Optional)'}
                </label>
                <Select value={form.doctor_id} onValueChange={v => setForm(f => ({ ...f, doctor_id: v }))}>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Any available doctor..." />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="" className="text-white focus:bg-slate-700">
                      {lang === 'ar' ? 'أي طبيب متاح' : 'Any Available Doctor'}
                    </SelectItem>
                    {doctors.map(d => (
                      <SelectItem key={d.id} value={d.id} className="text-white focus:bg-slate-700">
                        {lang === 'ar' ? d.name_ar : d.name_en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="premium"
                className="w-full"
                onClick={() => setStep('details')}
                disabled={!form.service_id}
              >
                {lang === 'ar' ? 'التالي' : 'Next'}
              </Button>
            </motion.div>
          )}

          {step === 'details' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              {/* Selected service summary */}
              {selectedService && (
                <div className="glass rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{lang === 'ar' ? selectedService.title_ar : selectedService.title_en}</p>
                    <p className="text-sm text-slate-400">{selectedService.duration_minutes} min · {selectedService.price} SAR</p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-teal-400" />
                </div>
              )}

              {/* Date */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <Calendar className="w-4 h-4 inline ltr:ml-1 rtl:mr-1" />
                  {lang === 'ar' ? 'التاريخ' : 'Date'}
                </label>
                <Input
                  type="date"
                  min={today}
                  value={form.date}
                  onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  className="bg-slate-800 border-slate-700 text-white"
                />
                {errors.date && <p className="text-red-400 text-sm mt-1">{errors.date}</p>}
              </div>

              {/* Time Slots */}
              {form.date && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    <Clock className="w-4 h-4 inline ltr:ml-1 rtl:mr-1" />
                    {lang === 'ar' ? 'الوقت' : 'Time Slot'}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {timeSlots.map(slot => (
                      <button
                        key={slot.time}
                        onClick={() => slot.is_available && setForm(f => ({ ...f, time_slot: slot.time }))}
                        disabled={!slot.is_available}
                        className={`py-2 rounded-lg text-sm transition-all ${
                          form.time_slot === slot.time
                            ? 'bg-teal-600 text-white'
                            : slot.is_available
                            ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            : 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                  {errors.time_slot && <p className="text-red-400 text-sm mt-1">{errors.time_slot}</p>}
                </div>
              )}

              {/* Patient Name AR */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <User className="w-4 h-4 inline ltr:ml-1 rtl:mr-1" />
                  {lang === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)'}
                </label>
                <Input
                  value={form.patient_name_ar}
                  onChange={e => setForm(f => ({ ...f, patient_name_ar: e.target.value }))}
                  placeholder={lang === 'ar' ? 'أدخل الاسم بالعربية' : 'Enter name in Arabic'}
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>

              {/* Patient Name EN */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <User className="w-4 h-4 inline ltr:ml-1 rtl:mr-1" />
                  {lang === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)'}
                </label>
                <Input
                  value={form.patient_name_en}
                  onChange={e => setForm(f => ({ ...f, patient_name_en: e.target.value }))}
                  placeholder={lang === 'ar' ? 'Enter name in English' : 'أدخل الاسم بالإنجليزية'}
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <Phone className="w-4 h-4 inline ltr:ml-1 rtl:mr-1" />
                  {lang === 'ar' ? 'رقم الهاتف' : 'Phone'}
                </label>
                <Input
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="+966 5X XXX XXXX"
                  className="bg-slate-800 border-slate-700 text-white"
                />
                {errors.phone && <p className="text-red-400 text-sm mt-1">{errors.phone}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <Mail className="w-4 h-4 inline ltr:ml-1 rtl:mr-1" />
                  {lang === 'ar' ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
                </label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="patient@example.com"
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  <FileText className="w-4 h-4 inline ltr:ml-1 rtl:mr-1" />
                  {lang === 'ar' ? 'ملاحظات (اختياري)' : 'Notes (Optional)'}
                </label>
                <Textarea
                  value={form.notes_ar}
                  onChange={e => setForm(f => ({ ...f, notes_ar: e.target.value }))}
                  rows={3}
                  placeholder={lang === 'ar' ? 'أضف ملاحظاتك هنا...' : 'Add your notes here...'}
                  className="bg-slate-800 border-slate-700 text-white resize-none"
                />
              </div>

              <div className="flex gap-4">
                <Button variant="ghost" onClick={() => setStep('service')}>
                  {lang === 'ar' ? 'سابق' : 'Back'}
                </Button>
                <Button variant="premium" onClick={() => setStep('confirm')} className="flex-1">
                  {lang === 'ar' ? 'مراجعة' : 'Review'}
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'confirm' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="glass rounded-xl p-6 space-y-4">
                <h3 className="font-semibold text-lg border-b border-white/10 pb-3">
                  {lang === 'ar' ? 'مراجعة الحجز' : 'Review Appointment'}
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">{lang === 'ar' ? 'الخدمة' : 'Service'}</p>
                    <p>{selectedService?.title_en}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{lang === 'ar' ? 'الطبيب' : 'Doctor'}</p>
                    <p>{selectedDoctor?.name_en || (lang === 'ar' ? 'أي طبيب' : 'Any Doctor')}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{lang === 'ar' ? 'التاريخ' : 'Date'}</p>
                    <p>{form.date}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{lang === 'ar' ? 'الوقت' : 'Time'}</p>
                    <p>{form.time_slot}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{lang === 'ar' ? 'الاسم' : 'Name'}</p>
                    <p>{form.patient_name_en}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{lang === 'ar' ? 'الهاتف' : 'Phone'}</p>
                    <p>{form.phone}</p>
                  </div>
                </div>
                {form.email && (
                  <div>
                    <p className="text-slate-500 text-sm">{lang === 'ar' ? 'البريد' : 'Email'}</p>
                    <p>{form.email}</p>
                  </div>
                )}
                {form.notes_ar && (
                  <div>
                    <p className="text-slate-500 text-sm">{lang === 'ar' ? 'ملاحظات' : 'Notes'}</p>
                    <p>{form.notes_ar}</p>
                  </div>
                )}
              </div>

              {errors.submit && (
                <div className="flex items-center gap-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {errors.submit}
                </div>
              )}

              <div className="flex gap-4">
                <Button variant="ghost" onClick={() => setStep('details')}>
                  {lang === 'ar' ? 'سابق' : 'Back'}
                </Button>
                <Button
                  variant="premium"
                  onClick={handleSubmit}
                  loading={submitting}
                  className="flex-1"
                >
                  {lang === 'ar' ? 'تأكيد الحجز' : 'Confirm Booking'}
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'success' && confirmation && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <div className="w-20 h-20 rounded-full bg-teal-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-teal-400" />
              </div>
              <h2 className="text-2xl font-bold mb-2">{t('appointment_booked')}</h2>
              <p className="text-slate-400 mb-6">{t('appointment_reference')}:</p>
              <div className="inline-block glass rounded-xl px-8 py-4 mb-8">
                <p className="text-2xl font-mono font-bold text-teal-400">{confirmation.reference_number}</p>
              </div>
              <p className="text-slate-400 text-sm mb-8">
                {lang === 'ar'
                  ? 'سيتم إرسال تفاصيل الموعد إلى بريدك الإلكتروني أو هاتفك'
                  : 'Appointment details will be sent to your email or phone'}
              </p>
              <Button variant="outline" onClick={() => { setStep('service'); setForm({ service_id: '', doctor_id: '', date: '', time_slot: '', patient_name_ar: '', patient_name_en: '', phone: '', email: '', notes_ar: '', notes_en: '' }); }}>
                {lang === 'ar' ? 'حجز موعد آخر' : 'Book Another Appointment'}
              </Button>
            </motion.div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
