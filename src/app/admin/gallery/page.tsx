'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Edit2, Eye, Image as ImageIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

interface GalleryItem {
  id: string;
  title_ar: string;
  title_en: string;
  image_url: string;
  category: string;
  is_visible: boolean;
}

export default function AdminGalleryPage() {
  const { lang, t } = useLanguage();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState<Partial<GalleryItem>>({ category: 'clinic', is_visible: true });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const res = await fetch('/api/admin/content');
    const data = await res.json();
    setItems(data.gallery || []);
    setLoading(false);
  };

  const handleSave = async (id?: string) => {
    const body = id ? editForm : newItem;
    const url = id ? `/api/admin/gallery/${id}` : '/api/admin/gallery';
    const method = id ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) { setShowAdd(false); setEditingId(null); fetchAll(); }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">{lang === 'ar' ? 'معرض الصور' : 'Gallery'}</h2>
        <Button variant="premium" onClick={() => setShowAdd(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {lang === 'ar' ? 'إضافة صورة' : 'Add Image'}
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)
          : items.map(item => (
              <div key={item.id} className="relative group glass rounded-xl overflow-hidden aspect-square">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title_en} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-800">
                    <ImageIcon className="w-8 h-8 text-slate-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button onClick={() => { setEditingId(item.id); setEditForm(item); }} className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 rounded-full bg-red-500/50 hover:bg-red-500/70 text-white"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                  <p className="text-white text-xs truncate">{lang === 'ar' ? item.title_ar : item.title_en}</p>
                </div>
              </div>
            ))
        }
      </div>

      {(showAdd || editingId) && (
        <Dialog open={true} onOpenChange={() => { setShowAdd(false); setEditingId(null); }}>
          <DialogContent className="bg-[#132744] border-slate-700 text-white max-w-md">
            <DialogHeader><DialogTitle>{lang === 'ar' ? 'إضافة / تعديل صورة' : 'Add / Edit Gallery Item'}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input placeholder={lang === 'ar' ? 'عنوان الصورة' : 'Image Title'} value={(editingId ? editForm.title_en : newItem.title_en) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, title_en: e.target.value })) : setNewItem(ns => ({ ...ns, title_en: e.target.value }))} className="bg-slate-800 border-slate-700 text-white" />
              <Input placeholder="Image URL" value={(editingId ? editForm.image_url : newItem.image_url) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, image_url: e.target.value })) : setNewItem(ns => ({ ...ns, image_url: e.target.value }))} className="bg-slate-800 border-slate-700 text-white" />
              <Input placeholder={lang === 'ar' ? 'الفئة' : 'Category'} value={(editingId ? editForm.category : newItem.category) || ''} onChange={e => editingId ? setEditForm((f: any) => ({ ...f, category: e.target.value })) : setNewItem(ns => ({ ...ns, category: e.target.value }))} className="bg-slate-800 border-slate-700 text-white" />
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
