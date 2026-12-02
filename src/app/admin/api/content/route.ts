import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

async function requireAuth(request: NextRequest) {
  const authCookie = request.cookies.get('clinic_auth');
  if (!authCookie) return null;
  try { return JSON.parse(authCookie.value); } catch { return null; }
}

export async function GET() {
  const supabase = createClient();
  const [testimonials, faqs, gallery] = await Promise.all([
    supabase.from('testimonials').select('*').order('display_order'),
    supabase.from('faqs').select('*').order('display_order'),
    supabase.from('gallery').select('*').order('display_order'),
  ]);

  return NextResponse.json({
    testimonials: testimonials.data || [],
    faqs: faqs.data || [],
    gallery: gallery.data || [],
  });
}
