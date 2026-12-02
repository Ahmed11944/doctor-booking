'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Filter, Edit, Trash2, Check, X, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

type Status = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'rejected';

export default function AppointmentsPage() {
  const { t, lang } = useLanguage();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showDetail, setShowDetail] = useState<any>(null);

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter]);

  const fetchAppointments = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    params.set('limit', '100');

    try {
      const res = await fetch(`/api/admin/appointments?${params}`);
      const data = await res.json();
      setAppointments(data.appointments || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search) params.set('search', search);
    params.set('limit', '100');

    const res = await fetch(`/api/admin/appointments?${params}`);
    const data = await res.json();
    setAppointments(data.appointments || []);
    setLoading(false);
  };

  const handleStatusChange = async (id: string, status: Status) => {
    await fetch(`/api/admin/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchAppointments();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/appointments/${id}`, { method: 'DELETE' });
    setDeleteConfirm(null);
    fetchAppointments();
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    await fetch(`/api/admin/appointments/${editingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    });
    setEditingId(null);
    fetchAppointments();
  };

  const filtered = appointments.filter(a =>
    !search ||
    a.patient_name_ar?.includes(search) ||
    a.patient_name_en?.toLowerCase().includes(search.toLowerCase()) ||
    a.phone?.includes(search) ||
    a.reference_number?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColors: Record<string, string> = {
    pending: 'warning',
    confirmed: 'confirmed',
    cancelled: 'cancelled',
    completed: 'success',
    rejected: 'destructive',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-white">{t('manage_appointments')}</h2>
        <Button variant="premium" onClick={() => window.location.href = '/booking'} className="gap-2">
          <Plus className="w-4 h-4" />
          {lang === 'ar' ? 'حجز جديد' : 'New Booking'}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder={t('search')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 bg-slate-800 border-slate-700 text-white"
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px] bg-slate-800 border-slate-700 text-white">
            <span className="flex items-center gap-2"><Filter className="w-4 h-4" />{t('filter')}</span>
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="all" className="text-white">All</SelectItem>
            <SelectItem value="pending" className="text-white">Pending</SelectItem>
            <SelectItem value="confirmed" className="text-white">Confirmed</SelectItem>
            <SelectItem value="completed" className="text-white">Completed</SelectItem>
            <SelectItem value="cancelled" className="text-white">Cancelled</SelectItem>
            <SelectItem value="rejected" className="text-white">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={handleSearch} className="border-slate-700 text-slate-300">
          {t('search')}
        </Button>
      </div>

      {/* Table */}
      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                {['Ref #', lang === 'ar' ? 'المريض' : 'Patient', 'Phone', 'Date', 'Time', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-slate-400 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="skeleton h-4 w-24 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500">{lang === 'ar' ? 'لا توجد مواعيد' : 'No appointments found'}</td></tr>
              ) : filtered.map((apt) => (
                <tr key={apt.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-teal-400">{apt.reference_number}</td>
                  <td className="px-4 py-3">
                    {editingId === apt.id ? (
                      <Input
                        value={editForm.patient_name_en || ''}
                        onChange={e => setEditForm((f: any) => ({ ...f, patient_name_en: e.target.value }))}
                        className="h-8 text-xs bg-slate-700 border-slate-600"
                      />
                    ) : (
                      <span>{lang === 'ar' ? apt.patient_name_ar : apt.patient_name_en}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-400">{apt.phone}</td>
                  <td className="px-4 py-3">{apt.date}</td>
                  <td className="px-4 py-3">{apt.time_slot}</td>
                  <td className="px-4 py-3">
                    {editingId === apt.id ? (
                      <Select value={editForm.status || apt.status} onValueChange={v => setEditForm((f: any) => ({ ...f, status: v }))}>
                        <SelectTrigger className="h-8 w-32 bg-slate-700 border-slate-600">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          {(['pending', 'confirmed', 'cancelled', 'completed', 'rejected'] as Status[]).map(s => (
                            <SelectItem key={s} value={s} className="text-white capitalize">{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge variant={statusColors[apt.status] as any}>{apt.status}</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setShowDetail(apt)} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white" title="View">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => { setEditingId(apt.id); setEditForm(apt); }} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-blue-400" title="Edit">
                        <Edit className="w-4 h-4" />
                      </button>
                      {editingId === apt.id && (
                        <button onClick={handleSaveEdit} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-green-400" title="Save">
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => setDeleteConfirm(apt.id)} className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-red-400" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent className="bg-[#132744] border-slate-700 text-white max-w-lg">
          <DialogHeader><DialogTitle>{lang === 'ar' ? 'تفاصيل الموعد' : 'Appointment Details'}</DialogTitle></DialogHeader>
          {showDetail && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-slate-400">{lang === 'ar' ? 'رقم المرجع' : 'Reference'}:</span> <span className="font-mono text-teal-400">{showDetail.reference_number}</span></div>
                <div><span className="text-slate-400">{lang === 'ar' ? 'الحالة' : 'Status'}:</span> <Badge variant={statusColors[showDetail.status] as any} className="ml-2">{showDetail.status}</Badge></div>
                <div><span className="text-slate-400">{lang === 'ar' ? 'الاسم' : 'Name'}:</span> {lang === 'ar' ? showDetail.patient_name_ar : showDetail.patient_name_en}</div>
                <div><span className="text-slate-400">{lang === 'ar' ? 'الهاتف' : 'Phone'}:</span> {showDetail.phone}</div>
                <div><span className="text-slate-400">{lang === 'ar' ? 'التاريخ' : 'Date'}:</span> {showDetail.date}</div>
                <div><span className="text-slate-400">{lang === 'ar' ? 'الوقت' : 'Time'}:</span> {showDetail.time_slot}</div>
                {showDetail.email && <div><span className="text-slate-400">{lang === 'ar' ? 'البريد' : 'Email'}:</span> {showDetail.email}</div>}
                {showDetail.notes_ar && <div className="col-span-2"><span className="text-slate-400">{lang === 'ar' ? 'ملاحظات' : 'Notes'}:</span> {showDetail.notes_ar}</div>}
              </div>
              <div className="flex gap-2 pt-4 border-t border-white/10">
                {showDetail.status === 'pending' && (
                  <>
                    <Button size="sm" variant="premium" onClick={() => { handleStatusChange(showDetail.id, 'confirmed'); setShowDetail(null); }}>
                      <Check className="w-4 h-4 ltr:mr-1 rtl:ml-1" /> {t('confirm')}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => { handleStatusChange(showDetail.id, 'rejected'); setShowDetail(null); }}>
                      <X className="w-4 h-4 ltr:mr-1 rtl:ml-1" /> {t('reject')}
                    </Button>
                  </>
                )}
                {showDetail.status === 'confirmed' && (
                  <Button size="sm" variant="default" onClick={() => { handleStatusChange(showDetail.id, 'completed'); setShowDetail(null); }}>
                    <Check className="w-4 h-4 ltr:mr-1 rtl:ml-1" /> {lang === 'ar' ? 'إكمال' : 'Complete'}
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="bg-[#132744] border-slate-700 text-white">
          <DialogHeader><DialogTitle>{lang === 'ar' ? 'تأكيد الحذف' : 'Confirm Delete'}</DialogTitle></DialogHeader>
          <p className="text-slate-400">{lang === 'ar' ? 'هل أنت متأكد من حذف هذا الموعد؟ لا يمكن التراجع.' : 'Are you sure you want to delete this appointment? This cannot be undone.'}</p>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setDeleteConfirm(null)}>{t('cancel')}</Button>
            <Button variant="destructive" onClick={() => handleDelete(deleteConfirm!)}>{lang === 'ar' ? 'حذف' : 'Delete'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
