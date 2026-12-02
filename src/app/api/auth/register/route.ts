import { revalidatePath } from 'next/cache';

// Simple password hashing helper for Node.js
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + process.env.SECRET_SALT || 'clinicsalt2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function POST(request: Request) {
  const { email, password, nameAr, nameEn } = await request.json();

  try {
    const hashedPassword = await hashPassword(password);

    // Check if admin already exists with this email
    const existing = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/admins?email=eq.${encodeURIComponent(email)}&select=id`, {
      headers: {
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY || ''}`,
        'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY || '',
        'Content-Type': 'application/json',
      },
    });

    if (existing.status === 200) {
      const existingData = await existing.json();
      if (existingData.length > 0) {
        return Response.json({ error: 'Email already registered' }, { status: 400 });
      }
    }

    // Create admin
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/admins`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY || ''}`,
        'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY || '',
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      body: JSON.stringify({
        email,
        password_hash: hashedPassword,
        full_name_ar: nameAr || email,
        full_name_en: nameEn || email,
        role: 'admin',
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return Response.json({ error: err }, { status: 500 });
    }

    const data = await response.json();
    return Response.json({ id: data[0]?.id, email: data[0]?.email });
  } catch (error) {
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
