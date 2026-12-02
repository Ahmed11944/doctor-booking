import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

async function requireAuth(request: NextRequest) {
  const authCookie = request.cookies.get('clinic_auth');
  if (!authCookie) return null;
  try { return JSON.parse(authCookie.value); } catch { return null; }
}

export async function GET() {
  const supabase = createClient();
  const { data, error } = await supabase.from('website_settings').select('*');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const settings = (data || []).reduce((acc: Record<string, string>, s) => ({ ...acc, [s.key]: s.value_en || s.value_ar }), {});
  return NextResponse.json(settings);
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createClient();
  const body = await request.json();

  const entries = Object.entries(body) as [string, string][];
  const upsertOps = entries.map(([key, valueEn]) =>
    supabase.from('website_settings').upsert(
      { key, value_en: valueEn, updated_at: new Date().toISOString() },
      { onConflict: 'key' }
    ).single()
  );

  await Promise.all(upsertOps);
  return NextResponse.json({ success: true });
}
