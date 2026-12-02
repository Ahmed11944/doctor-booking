'use client';

import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Clock } from 'lucide-react';

const DAYS = [
  { value: '0', labelAr: 'الأحد', labelEn: 'Sunday' },
  { value: '1', labelAr: 'الإثنين', labelEn: 'Monday' },
  { value: '2', labelAr: 'الثلاثاء', labelEn: 'Tuesday' },
  { value: '3', labelAr: 'الأربعاء', labelEn: 'Wednesday' },
  { value: '4', labelAr: 'الخميس', labelEn: 'Thursday' },
  { value: '5', labelAr: 'الجمعة', labelEn: 'Friday' },
  { value: '6', labelAr: 'السبت', labelEn: 'Saturday' },
];

const TIME_OPTIONS = Array.from({ length: 34 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`);

interface ScheduleEntry {
  day: string;
  start: string;
  end: string;
  breakStart: string;
  breakEnd: string;
  isActive: boolean;
}

export default function AdminSchedulePage() {
  const { lang, t } = useLanguage();
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([
    { day: '1', start: '09:00', end: '21:00', breakStart: '', breakEnd: '', isActive: true },
    { day: '2', start: '09:00', end: '21:00', breakStart: '', breakEnd: '', isActive: true },
    { day: '3', start: '09:00', end: '21:00', breakStart: '', breakEnd: '', isActive: true },
    { day: '4', start: '09:00', end: '21:00', breakStart: '', breakEnd: '', isActive: true },
    { day: '5', start: '09:00', end: '13:00', breakStart: '', breakEnd: '', isActive: true },
    { day: '6', start: '', end: '', breakStart: '', breakEnd: '', isActive: false },
  ]);

  const handleDayChange = (dayIndex: number, field: string, value: string) => {
    setSchedule(prev => prev.map((entry, i) => i === dayIndex ? { ...entry, [field]: value } : entry));
  };

  const handleToggle = (dayIndex: number) => {
    setSchedule(prev => prev.map((entry, i) => i === dayIndex ? { ...entry, isActive: !entry.isActive } : entry));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">{lang === 'ar' ? 'إدارة الجدول' : 'Schedule Management'}</h2>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/5">
              <th className="px-4 py-3 text-left text-slate-400 font-medium">{lang === 'ar' ? 'اليوم' : 'Day'}</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">{lang === 'ar' ? 'من' : 'From'}</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">{lang === 'ar' ? 'إلى' : 'To'}</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">{lang === 'ar' ? 'فاصلة' : 'Break'}</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">{lang === 'ar' ? 'حالة' : 'Status'}</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((entry, i) => (
              <tr key={i} className={`border-b border-white/5 ${!entry.isActive ? 'opacity-50' : ''}`}>
                <td className="px-4 py-3 font-medium">
                  {DAYS[i]?.[lang === 'ar' ? 'labelAr' : 'labelEn']}
                </td>
                <td className="px-4 py-3">
                  <Select
                    value={entry.start}
                    onValueChange={v => handleDayChange(i, 'start', v)}
                    disabled={!entry.isActive}
                  >
                    <SelectTrigger className="h-8 w-28 bg-slate-800 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {TIME_OPTIONS.map(t => (
                        <SelectItem key={t} value={t} className="text-white">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
                <td className="px-4 py-3">
                  <Select
                    value={entry.end}
                    onValueChange={v => handleDayChange(i, 'end', v)}
                    disabled={!entry.isActive}
                  >
                    <SelectTrigger className="h-8 w-28 bg-slate-800 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {TIME_OPTIONS.map(t => (
                        <SelectItem key={t} value={t} className="text-white">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs">
                  {entry.breakStart && entry.breakEnd ? `${entry.breakStart}-${entry.breakEnd}` : '-'}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggle(i)}
                    className={`px-3 py-1 rounded-full text-xs ${entry.isActive ? 'bg-teal-500/20 text-teal-400' : 'bg-slate-500/20 text-slate-400'}`}
                  >
                    {entry.isActive ? (lang === 'ar' ? 'نشط' : 'Active') : (lang === 'ar' ? 'معطل' : 'Inactive')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <Button variant="premium" className="gap-2">
          <Clock className="w-4 h-4" />
          {lang === 'ar' ? 'حفظ الجدول' : 'Save Schedule'}
        </Button>
      </div>
    </div>
  );
}
