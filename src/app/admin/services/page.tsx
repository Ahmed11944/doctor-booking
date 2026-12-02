'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/text-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Save, X, Eye, EyeOff } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

interface Service {
  id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  price: number;
  duration_minutes: number;
  category: string;
  is_visible: boolean;
}

export default function AdminServicesPage() {
  const { lang, t } = useLanguage();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newService, setNewService] = useState<Partial<Service>>({ price: 0, duration_minutes: 30, category: 'general' });

  useEffect(() => { fetchServices(); }, []);

  const fetchServices = async () => {
    const res = await fetch('/api/admin/services');
    const data = await res.json();
    setServices(data || []);
    setLoading(false);
  };

  const handleSave = async (id?: string) => {
    const body = id ? editForm : newService;
    const url = id ? `/api/admin/services/${id}` : '/api/admin/services';
    const method = id ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setEditingId(null);
      setShowAdd(false);
      fetchServices();
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    setDeleteConfirm(null);
    fetchServices();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">{t('manage_services')}</h2>
        <Button variant="premium" onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {lang === 'ar' ? 'إضافة خدمة' : 'Add Service'}
        </Button>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="px-4 py-3 text-left text-slate-400">{lang === 'ar' ? 'العنوان' : 'Title'}</th>
                <th className="px-4 py-3 text-left text-slate-400">{lang === 'ar' ? 'السعر' : 'Price'}</th>
                <th className="px-4 py-3 text-left text-slate-400">{lang === 'ar' ? 'المدة' : 'Duration'}</th>
                <th className="px-4 py-3 text-left text-slate-400">{lang === 'ar' ? 'الفئة' : 'Category'}</th>
                <th className="px-4 py-3 text-left text-slate-400">{lang === 'ar' ? 'مرئي' : 'Visible'}</th>
                <th className="px-4 py-3 text-left text-slate-400">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/5">
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-4 py-3"><div className="skeleton h-4 w-24 rounded" /></td>
                      ))}
                    </tr>
                  ))
                : services.map(s => (
                    <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3">
                        {editingId === s.id ? (
                          <Input value={editForm.title_en || ''} onChange={e => setEditForm((f: any) => ({ ...f, title_en: e.target.value }))} className="h-8 text-xs bg-slate-700" />
                        ) : (
                          <span>{lang === 'ar' ? s.title_ar : s.title_en}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">{s.price} SAR</td>
                      <td className="px-4 py-3">{s.duration_minutes} min</td>
                      <td className="px-4 py-3 capitalize">{s.category}</td>
                      <td className="px-4 py-3">
                        {editingId === s.id
                          ? <button onClick={() => setEditForm((f: any) => ({ ...f, is_visible: !f.is_visible }))}>{!s.is_visible ? <EyeOff className="w-4 h-4 text-red-400" /> : <Eye className="w-4 h-4 text-teal-400" />}</button>
                          : <Badge variant={s.is_visible ? 'success' : 'destructive'}>{s.is_visible ? 'Yes' : 'No'}</Badge>
                        }
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          {editingId === s.id ? (
                            <>
                              <button onClick={() => handleSave(s.id)} className="p-1.5 rounded hover:bg-green-500/20 text-green-400"><Save className="w-4 h-4" /></button>
                              <button onClick={() => setEditingId(null)} className="p-1.5 rounded hover:bg-red-500/20 text-red-400"><X className="w-4 h-4" /></button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => { setEditingId(s.id); setEditForm(s); }} className="p-1.5 rounded hover:bg-white/10 text-blue-400"><Edit className="w-4 h-4" /></button>
                              <button onClick={() => setDeleteConfirm(s.id)} className="p-1.5 rounded hover:bg-red-500/20 text-red-400"><Trash2 className="w-4 h-4" /></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      {(showAdd || editingId) && (
        <Dialog open={true} onOpenChange={() => { setShowAdd(false); setEditingId(null); }}>
          <DialogContent className="bg-[#132744] border-slate-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{lang === 'ar' ? 'إضافة / تعديل خدمة' : 'Add / Edit Service'}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'العنوان العربي' : 'Arabic Title'}</label>
                  <Input
                    value={(editingId ? editForm.title_ar : newService.title_ar) || ''}
                    onChange={e => editingId ? setEditForm((f: any) => ({ ...f, title_ar: e.target.value })) : setNewService(ns => ({ ...ns, title_ar: e.target.value }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'العنوان الإنجليزي' : 'English Title'}</label>
                  <Input
                    value={(editingId ? editForm.title_en : newService.title_en) || ''}
                    onChange={e => editingId ? setEditForm((f: any) => ({ ...f, title_en: e.target.value })) : setNewService(ns => ({ ...ns, title_en: e.target.value }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'السعر (ريال)' : 'Price (SAR)'}</label>
                  <Input
                    type="number"
                    value={(editingId ? editForm.price : newService.price) ?? 0}
                    onChange={e => editingId ? setEditForm((f: any) => ({ ...f, price: parseFloat(e.target.value) })) : setNewService(ns => ({ ...ns, price: parseFloat(e.target.value) }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'المدة (دقائق)' : 'Duration (min)'}</label>
                  <Input
                    type="number"
                    value={(editingId ? editForm.duration_minutes : newService.duration_minutes) ?? 30}
                    onChange={e => editingId ? setEditForm((f: any) => ({ ...f, duration_minutes: parseInt(e.target.value) })) : setNewService(ns => ({ ...ns, duration_minutes: parseInt(e.target.value) }))}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'الفئة' : 'Category'}</label>
                <Select
                  value={(editingId ? editForm.category : newService.category) || 'general'}
                  onValueChange={v => editingId ? setEditForm((f: any) => ({ ...f, category: v })) : setNewService(ns => ({ ...ns, category: v }))}
                >
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {['general', 'pain', 'sports', 'spine', 'neurological', 'rehabilitation', 'pediatric', 'manual'].map(c => (
                      <SelectItem key={c} value={c} className="text-white capitalize">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'الوصف بالعربية' : 'Description (Arabic)'}</label>
                <Textarea
                  value={(editingId ? editForm.description_ar : newService.description_ar) || ''}
                  onChange={e => editingId ? setEditForm((f: any) => ({ ...f, description_ar: e.target.value })) : setNewService(ns => ({ ...ns, description_ar: e.target.value }))}
                  rows={3}
                  className="bg-slate-800 border-slate-700 text-white resize-none"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">{lang === 'ar' ? 'الوصف بالإنجليزية' : 'Description (English)'}</label>
                <Textarea
                  value={(editingId ? editForm.description_en : newService.description_en) || ''}
                  onChange={e => editingId ? setEditForm((f: any) => ({ ...f, description_en: e.target.value })) : setNewService(ns => ({ ...ns, description_en: e.target.value }))}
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
