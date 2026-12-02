'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/text-area';
import { Star, Trash2, Save, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

interface Testimonial {
  id: string;
  patient_name_ar: string;
  patient_name_en: string;
  content_ar: string;
  content_en: string;
  rating: number;
  is_approved: boolean;
}

export default function AdminTestimonialsPage() {
  const { lang, t } = useLanguage();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [showAdd, setShowAdd] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState<Partial<Testimonial>>({ rating: 5, is_approved: false });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const res = await fetch('/api/admin/content');
    const data = await res.json();
    setTestimonials(data.testimonials || []);
    setLoading(false);
  };

  const handleSave = async (id?: string) => {
    const body = id ? editForm : newTestimonial;
    const url = id ? `/api/admin/testimonials/${id}` : '/api/admin/testimonials';
    const method = id ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) { setShowAdd(false); setEditingId(null); fetchAll(); }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  const toggleApprove = async (t: Testimonial) => {
    await fetch(`/api/admin/testimonials/${t.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_approved: !t.is_approved }),
    });
    fetchAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">{t('testimonials_title')}</h2>
        <Button variant="premium" onClick={() => setShowAdd(true)} className="gap-2">
          <Star className="w-4 h-4" />
          {lang === 'ar' ? 'إضافة تقييم' : 'Add Review'}
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)
          : testimonials.map(test => (
              <div key={test.id} className="glass rounded-xl p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{lang === 'ar' ? test.patient_name_ar : test.patient_name_en}</h3>
                    <div className="flex gap-0.5 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < test.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}`} />
                      ))}
                    </div>
                  </div>
                  <Badge variant={test.is_approved ? 'success' : 'warning'}>
                    {test.is_approved ? (lang === 'ar' ? 'معتمد' : 'Approved') : (lang === 'ar' ? 'بدون اعتماد' : 'Pending')}
                  </Badge>
                </div>
                <p className="text-slate-400 text-sm line-clamp-3">{lang === 'ar' ? test.content_ar : test.content_en}</p>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => toggleApprove(test)} className="text-xs px-3 py-1 rounded-full bg-teal-500/20 text-teal-400 hover:bg-teal-500/30">
                    {test.is_approved ? (lang === 'ar' ? 'إلغاء الاعتماد' : 'Unapprove') : (lang === 'ar' ? 'اعتماد' : 'Approve')}
                  </button>
                  <button onClick={() => { setEditingId(test.id); setEditForm(test); }} className="text-xs px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 hover:bg-blue-500/30">
                    {lang === 'ar' ? 'تعديل' : 'Edit'}
                  </button>
                  <button onClick={() => handleDelete(test.id)} className="text-xs px-3 py-1 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30">
                    {lang === 'ar' ? 'حذف' : 'Delete'}
                  </button>
                </div>
              </div>
            ))
        }
      </div>

      {(showAdd || editingId) && (
        <Dialog open={true} onOpenChange={() => { setShowAdd(false); setEditingId(null); }}>
          <DialogContent className="bg-[#132744] border-slate-700 text-white max-w-lg">
            <DialogHeader><DialogTitle>{lang === 'ar' ? 'إضافة / تعديل تقييم' : 'Add / Edit Testimonial'}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Arabic Name" value={(editingId ? editForm.patient_name_ar : newTestimonial.patient_name_ar) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, patient_name_ar: e.target.value })) : setNewTestimonial(ns => ({ ...ns, patient_name_ar: e.target.value }))} className="bg-slate-800 border-slate-700 text-white" />
                <Input placeholder="English Name" value={(editingId ? editForm.patient_name_en : newTestimonial.patient_name_en) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, patient_name_en: e.target.value })) : setNewTestimonial(ns => ({ ...ns, patient_name_en: e.target.value }))} className="bg-slate-800 border-slate-700 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Textarea placeholder="Content Arabic" value={(editingId ? editForm.content_ar : newTestimonial.content_ar) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, content_ar: e.target.value })) : setNewTestimonial(ns => ({ ...ns, content_ar: e.target.value }))} rows={2} className="bg-slate-800 border-slate-700 text-white resize-none" />
                <Textarea placeholder="Content English" value={(editingId ? editForm.content_en : newTestimonial.content_en) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, content_en: e.target.value })) : setNewTestimonial(ns => ({ ...ns, content_en: e.target.value }))} rows={2} className="bg-slate-800 border-slate-700 text-white resize-none" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Rating: {editingId ? editForm.rating : newTestimonial.rating ?? 5}</label>
                <input type="range" min="1" max="5" step="1" defaultValue={editingId ? editForm.rating : newTestimonial.rating ?? 5} className="w-full accent-teal-500" />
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
