'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/admin/Sidebar';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { HeartPulse, LogOut, Languages } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, t, setLang } = useLanguage();

  useEffect(() => {
    if (pathname.startsWith('/admin') && !pathname.includes('login')) {
      const session = localStorage.getItem('admin_session');
      if (!session) {
        router.push('/admin/login');
      }
    }
  }, [pathname, router]);

  const handleLogout = async () => {
    localStorage.removeItem('admin_session');
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  if (pathname === '/admin/login') return null;

  return (
    <div className="min-h-screen bg-[#0a1628]">
      <Sidebar />
      <main className={`transition-all duration-300 ${lang === 'ar' ? 'mr-64' : 'ml-64'} p-6`}>
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <h1 className="text-xl font-semibold text-white capitalize">
            {t(pathname.split('/').pop() || 'dashboard')}
          </h1>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="text-slate-400"
            >
              <Languages className="w-4 h-4 ltr:ml-2 rtl:mr-2" />
              {lang === 'ar' ? 'EN' : 'عربي'}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-400 hover:text-red-300">
              <LogOut className="w-4 h-4 ltr:ml-2 rtl:mr-2" />
              Logout
            </Button>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
