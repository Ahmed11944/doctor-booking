import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

// Auth helper - check admin session
async function requireAuth(request: NextRequest) {
  const authCookie = request.cookies.get('clinic_auth');
  if (!authCookie) return null;
  try {
    return JSON.parse(authCookie.value);
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const visibleOnly = searchParams.get('visible') !== 'false';
  const category = searchParams.get('category');

  let query = supabase.from('services').select('*');
  if (visibleOnly) query = query.eq('is_visible', true);
  if (category) query = query.eq('category', category);
  query = query.order('display_order');

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data || []);
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createClient();
  const body = await request.json();
  const { data, error } = await supabase
    .from('services')
    .insert(body)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
