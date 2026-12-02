import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const supabase = createClient();

  const [services, doctors, testimonials, faqs, settings, gallery] = await Promise.all([
    supabase.from('services').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('doctors').select('*').eq('is_active', true).order('display_order'),
    supabase.from('testimonials').select('*').eq('is_approved', true).order('display_order'),
    supabase.from('faqs').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('website_settings').select('*'),
    supabase.from('gallery').select('*').eq('is_visible', true).order('display_order'),
  ]);

  const settingsObj: Record<string, any> = {};
  for (const s of (settings.data || [])) {
    settingsObj[s.key] = s.value_en !== undefined ? s.value_en : s.value_ar;
  }

  return NextResponse.json({
    services: services.data || [],
    doctors: doctors.data || [],
    testimonials: testimonials.data || [],
    faqs: faqs.data || [],
    settings: settingsObj,
    gallery: gallery.data || [],
  });
}
