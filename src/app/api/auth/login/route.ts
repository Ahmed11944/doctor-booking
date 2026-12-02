import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';
import { signOut } from '@/lib/supabase';

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + (process.env.SECRET_SALT || 'clinicsalt2024'));
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function POST(request: NextRequest) {
  const { email, password } = await request.json();
  const supabase = createClient();

  const { data: admins, error } = await supabase
    .from('admins')
    .select('*')
    .eq('email', email)
    .eq('is_active', true);

  if (error || !admins?.length) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const admin = admins[0];
  const hashedPwd = await hashPassword(password);
  if (admin.password_hash !== hashedPwd) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  // Update last login
  await supabase.from('admins').update({ last_login: new Date().toISOString() }).eq('id', admin.id);

  const response = NextResponse.json({ id: admin.id, email: admin.email, name: admin.full_name_en, role: admin.role });
  response.cookies.set('clinic_auth', JSON.stringify({ id: admin.id, email: admin.email, role: admin.role }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set('clinic_auth', '', { maxAge: 0, path: '/' });
  return response;
}

export async function GET(request: NextRequest) {
  const cookie = request.cookies.get('clinic_auth');
  if (!cookie) return NextResponse.json({ authenticated: false }, { status: 401 });
  try {
    const session = JSON.parse(cookie.value);
    return NextResponse.json({ authenticated: true, ...session });
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
