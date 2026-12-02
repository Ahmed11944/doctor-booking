import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

function generateReference(): string {
  return 'PHY-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
}

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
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
  const supabase = createClient();
  const body = await request.json();

  // Validate required fields
  if (!body.patient_name_ar || !body.patient_name_en || !body.phone || !body.date || !body.time_slot || !body.service_id) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Check slot availability
  const { data: existing } = await supabase
    .from('appointments')
    .select('id')
    .eq('date', body.date)
    .eq('time_slot', body.time_slot)
    .in('status', ['pending', 'confirmed'])
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: 'This time slot is already booked' }, { status: 409 });
  }

  const referenceNumber = generateReference();
  const { data, error } = await supabase
    .from('appointments')
    .insert({
      ...body,
      reference_number: referenceNumber,
      status: 'pending',
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Create notification
  await supabase.from('notifications').insert({
    title_ar: 'موعد جديد',
    title_en: 'New Appointment',
    message_ar: `تم حجز موعد جديد ${referenceNumber}`,
    message_en: `New appointment booked ${referenceNumber}`,
    type: 'info',
    related_type: 'appointment',
    related_id: data.id,
  });

  return NextResponse.json(data);
}
