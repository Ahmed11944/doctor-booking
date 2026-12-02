import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

async function requireAuth(request: NextRequest) {
  const authCookie = request.cookies.get('clinic_auth');
  if (!authCookie) return null;
  try { return JSON.parse(authCookie.value); } catch { return null; }
}

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '50');
  const status = searchParams.get('status');
  const search = searchParams.get('search');

  let query = supabase.from('appointments').select('*', { count: 'exact' });
  if (status) query = query.eq('status', status);
  if (search) query = query.or(`patient_name_ar(ilike,${'%'+search+'%'}),patient_name_en(ilike,${'%'+search+'%'}),phone(ilike,${'%'+search+'%'}),reference_number(ilike,${'%'+search+'%'})`);
  query = query.order('created_at', { ascending: false }).range((page - 1) * limit, page * limit - 1);

  const { data, error, count } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ appointments: data || [], total: count || 0, page, limit });
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const supabase = createClient();
  const body = await request.json();
  const { data, error } = await supabase.from('appointments').insert(body).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
