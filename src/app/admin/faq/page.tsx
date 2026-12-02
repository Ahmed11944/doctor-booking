'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/text-area';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

interface FAQ {
  id: string;
  question_ar: string;
  question_en: string;
  answer_ar: string;
  answer_en: string;
  is_visible: boolean;
}

export default function AdminFAQPage() {
  const { lang, t } = useLanguage();
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [showAdd, setShowAdd] = useState(false);
  const [newFAQ, setNewFAQ] = useState<Partial<FAQ>>({ is_visible: true });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const res = await fetch('/api/admin/content');
    const data = await res.json();
    setFaqs(data.faqs || []);
    setLoading(false);
  };

  const handleSave = async (id?: string) => {
    const body = id ? editForm : newFAQ;
    const url = id ? `/api/admin/faq/${id}` : '/api/admin/faq';
    const method = id ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) { setShowAdd(false); setEditingId(null); fetchAll(); }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/faq/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  const toggleVisible = async (faq: FAQ) => {
    await fetch(`/api/admin/faq/${faq.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_visible: !faq.is_visible }),
    });
    fetchAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">{t('faq_title')}</h2>
        <Button variant="premium" onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {lang === 'ar' ? 'إضافة سؤال' : 'Add FAQ'}
        </Button>
      </div>

      <div className="space-y-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)
          : faqs.map(faq => (
              <div key={faq.id} className="glass rounded-xl p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{lang === 'ar' ? faq.question_ar : faq.question_en}</h3>
                    <p className="text-slate-400 text-sm">{lang === 'ar' ? faq.answer_ar : faq.answer_en}</p>
                  </div>
                  <div className="flex gap-2 ml-4 shrink-0">
                    <button onClick={() => toggleVisible(faq)} className={`px-3 py-1 rounded-full text-xs transition-colors ${faq.is_visible ? 'bg-teal-500/20 text-teal-400' : 'bg-slate-500/20 text-slate-400'}`}>
                      {faq.is_visible ? (lang === 'ar' ? 'مرئي' : 'Visible') : (lang === 'ar' ? 'مخفي' : 'Hidden')}
                    </button>
                    <button onClick={() => { setEditingId(faq.id); setEditForm(faq); }} className="p-1.5 rounded hover:bg-white/10 text-blue-400"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(faq.id)} className="p-1.5 rounded hover:bg-red-500/20 text-red-400"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            ))
        }
      </div>

      {(showAdd || editingId) && (
        <Dialog open={true} onOpenChange={() => { setShowAdd(false); setEditingId(null); }}>
          <DialogContent className="bg-[#132744] border-slate-700 text-white max-w-lg">
            <DialogHeader><DialogTitle>{lang === 'ar' ? 'إضافة / تعديل سؤال' : 'Add / Edit FAQ'}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="السؤال بالعربية" value={(editingId ? editForm.question_ar : newFAQ.question_ar) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, question_ar: e.target.value })) : setNewFAQ(ns => ({ ...ns, question_ar: e.target.value }))} className="bg-slate-800 border-slate-700 text-white" />
                <Input placeholder="Question (English)" value={(editingId ? editForm.question_en : newFAQ.question_en) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, question_en: e.target.value })) : setNewFAQ(ns => ({ ...ns, question_en: e.target.value }))} className="bg-slate-800 border-slate-700 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Textarea placeholder="الإجابة بالعربية" value={(editingId ? editForm.answer_ar : newFAQ.answer_ar) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, answer_ar: e.target.value })) : setNewFAQ(ns => ({ ...ns, answer_ar: e.target.value }))} rows={3} className="bg-slate-800 border-slate-700 text-white resize-none" />
                <Textarea placeholder="Answer (English)" value={(editingId ? editForm.answer_en : newFAQ.answer_en) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, answer_en: e.target.value })) : setNewFAQ(ns => ({ ...ns, answer_en: e.target.value }))} rows={3} className="bg-slate-800 border-slate-700 text-white resize-none" />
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
