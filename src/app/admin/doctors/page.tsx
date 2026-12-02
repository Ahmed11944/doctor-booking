'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/text-area';
import { Plus, Edit, Trash2, Save, X, Eye, EyeOff } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

interface Doctor {
  id: string;
  name_ar: string;
  name_en: string;
  bio_ar: string;
  bio_en: string;
  experience_years: number;
  specialty_ar: string;
  specialty_en: string;
  is_active: boolean;
}

export default function AdminDoctorsPage() {
  const { lang, t } = useLanguage();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [showAdd, setShowAdd] = useState(false);
  const [newDoctor, setNewDoctor] = useState<Partial<Doctor>>({ experience_years: 0 });

  useEffect(() => { fetchDoctors(); }, []);

  const fetchDoctors = async () => {
    const res = await fetch('/api/admin/doctors');
    const data = await res.json();
    setDoctors(data || []);
    setLoading(false);
  };

  const handleSave = async (id?: string) => {
    const body = id ? editForm : newDoctor;
    const url = id ? `/api/admin/doctors/${id}` : '/api/admin/doctors';
    const method = id ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) { setShowAdd(false); setEditingId(null); fetchDoctors(); }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/doctors/${id}`, { method: 'DELETE' });
    fetchDoctors();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">{t('manage_doctors')}</h2>
        <Button variant="premium" onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {lang === 'ar' ? 'إضافة طبيب' : 'Add Doctor'}
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-48 rounded-xl" />)
          : doctors.map(doc => (
              <div key={doc.id} className="glass rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center text-2xl font-bold text-slate-400 shrink-0">
                    {(lang === 'ar' ? doc.name_ar : doc.name_en).charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{lang === 'ar' ? doc.name_ar : doc.name_en}</h3>
                    <p className="text-teal-400 text-sm">{lang === 'ar' ? doc.specialty_ar : doc.specialty_en}</p>
                    <p className="text-slate-400 text-sm mt-1">{doc.experience_years}+ {lang === 'ar' ? 'سنوات خبرة' : 'years exp'}</p>
                    <div className="mt-3 flex gap-2">
                      <Badge variant={doc.is_active ? 'success' : 'destructive'}>{doc.is_active ? (lang === 'ar' ? 'نشط' : 'Active') : (lang === 'ar' ? 'غير نشط' : 'Inactive')}</Badge>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditingId(doc.id); setEditForm(doc); }} className="p-2 rounded hover:bg-white/10 text-blue-400"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(doc.id)} className="p-2 rounded hover:bg-red-500/20 text-red-400"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            ))
        }
      </div>

      {/* Add/Edit Dialog */}
      {(showAdd || editingId) && (
        <Dialog open={true} onOpenChange={() => { setShowAdd(false); setEditingId(null); }}>
          <DialogContent className="bg-[#132744] border-slate-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{lang === 'ar' ? 'إضافة / تعديل طبيب' : 'Add / Edit Doctor'}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)'}</label>
                  <Input
                    value={(editingId ? editForm.name_ar : newDoctor.name_ar) || ''}
                    onChange={e => editingId ? setEditForm((f: any) => ({ ...f, name_ar: e.target.value })) : setNewDoctor(ns => ({ ...ns, name_ar: e.target.value }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)'}</label>
                  <Input
                    value={(editingId ? editForm.name_en : newDoctor.name_en) || ''}
                    onChange={e => editingId ? setEditForm((f: any) => ({ ...f, name_en: e.target.value })) : setNewDoctor(ns => ({ ...ns, name_en: e.target.value }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'التخصص عربي' : 'Specialty (Arabic)'}</label>
                  <Input
                    value={(editingId ? editForm.specialty_ar : newDoctor.specialty_ar) || ''}
                    onChange={e => editingId ? setEditForm((f: any) => ({ ...f, specialty_ar: e.target.value })) : setNewDoctor(ns => ({ ...ns, specialty_ar: e.target.value }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'التخصص إنجليزي' : 'Specialty (English)'}</label>
                  <Input
                    value={(editingId ? editForm.specialty_en : newDoctor.specialty_en) || ''}
                    onChange={e => editingId ? setEditForm((f: any) => ({ ...f, specialty_en: e.target.value })) : setNewDoctor(ns => ({ ...ns, specialty_en: e.target.value }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'سنوات الخبرة' : 'Experience Years'}</label>
                <Input
                  type="number"
                  value={(editingId ? editForm.experience_years : newDoctor.experience_years) ?? 0}
                  onChange={e => editingId ? setEditForm((f: any) => ({ ...f, experience_years: parseInt(e.target.value) })) : setNewDoctor(ns => ({ ...ns, experience_years: parseInt(e.target.value) }))}
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'السيرة الذاتية عربي' : 'Bio (Arabic)'}</label>
                <Textarea
                  value={(editingId ? editForm.bio_ar : newDoctor.bio_ar) || ''}
                  onChange={e => editingId ? setEditForm((f: any) => ({ ...f, bio_ar: e.target.value })) : setNewDoctor(ns => ({ ...ns, bio_ar: e.target.value }))}
                  rows={3}
                  className="bg-slate-800 border-slate-700 text-white resize-none"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'السيرة الذاتية إنجليزي' : 'Bio (English)'}</label>
                <Textarea
                  value={(editingId ? editForm.bio_en : newDoctor.bio_en) || ''}
                  onChange={e => editingId ? setEditForm((f: any) => ({ ...f, bio_en: e.target.value })) : setNewDoctor(ns => ({ ...ns, bio_en: e.target.value }))}
                  rows={3}
                  className="bg-slate-800 border-slate-700 text-white resize-none"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => { setShowAdd(false); setEditingId(null); }}>{t('cancel')}</Button>
              <Button variant="premium" onClick={() => handleSave(editingId || undefined)}>{t('save')}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
