import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30',
];

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const doctorId = searchParams.get('doctorId');

  if (!date) {
    return NextResponse.json({ error: 'Date is required' }, { status: 400 });
  }

  // Get appointments for this date that are pending or confirmed
  let query = supabase
    .from('appointments')
    .select('time_slot')
    .eq('date', date)
    .in('status', ['pending', 'confirmed']);

  if (doctorId) {
    query = query.eq('doctor_id', doctorId);
  }

  const { data: bookedSlots, error } = await query;
  const booked = new Set(bookedSlots?.map(s => s.time_slot) || []);

  const slots = TIME_SLOTS.map(time => ({
    time,
    is_available: !booked.has(time),
    booked_count: booked.has(time) ? 1 : 0,
  }));

  return NextResponse.json({ slots });
}
