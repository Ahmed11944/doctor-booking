import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

async function requireAuth(request: NextRequest) {
  const authCookie = request.cookies.get('clinic_auth');
  if (!authCookie) return null;
  try { return JSON.parse(authCookie.value); } catch { return null; }
}

export async function GET() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('is_active', true)
    .order('display_order');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data || []);
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createClient();
  const body = await request.json();
  const { data, error } = await supabase.from('doctors').insert(body).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
