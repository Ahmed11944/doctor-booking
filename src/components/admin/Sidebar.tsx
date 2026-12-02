'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/useLanguage';
import {
  LayoutDashboard, CalendarDays, ClipboardList, UserCog, FileText,
  Settings, LogOut, Star, Image as ImageIcon, HelpCircle, Clock
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/admin/dashboard', labelKey: 'manage_appointments', icon: LayoutDashboard },
  { href: '/admin/appointments', labelKey: 'manage_appointments', icon: CalendarDays },
  { href: '/admin/services', labelKey: 'manage_services', icon: ClipboardList },
  { href: '/admin/doctors', labelKey: 'manage_doctors', icon: UserCog },
  { href: '/admin/content', labelKey: 'manage_content', icon: FileText },
  { href: '/admin/testimonials', labelKey: 'testimonials_title', icon: Star },
  { href: '/admin/gallery', labelKey: 'Gallery', icon: ImageIcon },
  { href: '/admin/faq', labelKey: 'faq_title', icon: HelpCircle },
  { href: '/admin/schedule', labelKey: 'opening_hours', icon: Clock },
  { href: '/admin/settings', labelKey: 'manage_settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { lang, t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`fixed top-0 ${lang === 'en' ? 'right-0' : 'left-0'} h-full bg-[#0d1a2d] border-${lang === 'en' ? 'l' : 'r'} border-white/10 z-40 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className="h-16 flex items-center px-4 border-b border-white/10">
        <span className="text-teal-400 font-bold text-xl shrink-0">#</span>
        {!collapsed && <span className="ml-3 text-white font-bold text-lg">Clinic CMS</span>}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all',
                isActive
                  ? 'bg-teal-600/20 text-teal-400'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="text-sm whitespace-nowrap">{t(item.labelKey)}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 text-slate-500 hover:text-white text-sm"
        >
          {collapsed ? '→' : 'Collapse sidebar'}
        </button>
      </div>

      <div className="p-4 border-t border-white/10">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span className="text-sm">Logout</span>}
        </Link>
      </div>
    </aside>
  );
}
