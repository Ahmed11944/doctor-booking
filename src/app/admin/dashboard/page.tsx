'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/hooks/useLanguage';
import { CalendarDays, Clock, CheckCircle, XCircle, Users, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DashboardStats {
  totalAppointments: number;
  todayAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
  totalPatients: number;
  monthlyRevenue: number;
}

const statCards = [
  { key: 'totalAppointments', icon: CalendarDays, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { key: 'todayAppointments', icon: Clock, color: 'text-teal-400', bg: 'bg-teal-500/10' },
  { key: 'pendingAppointments', icon: ArrowUpRight, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { key: 'confirmedAppointments', icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
  { key: 'cancelledAppointments', icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
  { key: 'totalPatients', icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
];

export default function AdminDashboardPage() {
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState<DashboardStats>({
    totalAppointments: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
    cancelledAppointments: 0,
    totalPatients: 0,
    monthlyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const res = await fetch('/api/admin/appointments');
      const data = await res.json();
      const appointments = data.appointments || [];
      const today = new Date().toISOString().split('T')[0];

      setStats({
        totalAppointments: appointments.length,
        todayAppointments: appointments.filter((a: any) => a.date === today).length,
        pendingAppointments: appointments.filter((a: any) => a.status === 'pending').length,
        confirmedAppointments: appointments.filter((a: any) => a.status === 'confirmed').length,
        cancelledAppointments: appointments.filter((a: any) => a.status === 'cancelled').length,
        totalPatients: new Set(appointments.map((a: any) => a.phone)).size,
        monthlyRevenue: appointments
          .filter((a: any) => a.status === 'completed')
          .reduce((sum: number, a: any) => sum + (a.service?.price || 0), 0),
      });
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="skeleton h-32 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="glass border-0 bg-[#132744]/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center`}>
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stats[card.key as keyof DashboardStats]}</p>
                  <p className="text-xs text-slate-400">{t(card.key)}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Revenue Card */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="glass border-0 bg-[#132744]/50">
          <CardHeader>
            <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-400" />
              {t('monthly_revenue')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold gradient-text mb-2">{stats.monthlyRevenue} SAR</p>
            <p className="text-sm text-slate-400">Completed appointments this month</p>
          </CardContent>
        </Card>

        <Card className="glass border-0 bg-[#132744]/50">
          <CardHeader>
            <CardTitle className="text-white text-sm font-medium">
              {lang === 'ar' ? 'آخر المواعيد' : 'Recent Appointments'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AppointmentList limit={5} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AppointmentList({ limit }: { limit?: number }) {
  const { lang } = useLanguage();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/appointments?limit=' + (limit || 5))
      .then(r => r.json())
      .then(data => {
        setAppointments(data.appointments || []);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="skeleton h-12 rounded" />)}</div>;
  if (appointments.length === 0) return <p className="text-slate-500 text-sm text-center py-4">{lang === 'ar' ? 'لا توجد مواعيد بعد' : 'No appointments yet'}</p>;

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-500',
    confirmed: 'bg-teal-500',
    cancelled: 'bg-red-500',
    completed: 'bg-blue-500',
    rejected: 'bg-slate-500',
  };

  return (
    <div className="space-y-3">
      {appointments.slice(0, limit).map((apt) => (
        <div key={apt.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {lang === 'ar' ? apt.patient_name_ar : apt.patient_name_en}
            </p>
            <p className="text-xs text-slate-400">{apt.date} · {apt.time_slot}</p>
          </div>
          <Badge variant={apt.status} className="ml-2 shrink-0">
            {apt.status}
          </Badge>
        </div>
      ))}
    </div>
  );
}
