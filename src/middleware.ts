import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ADMIN_PATH = '/admin';
const API_AUTH_PREFIX = '/api/auth';
const PUBLIC_API_PREFIX = '/api/public';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith(API_AUTH_PREFIX)) return NextResponse.next();

  if (pathname.startsWith(ADMIN_PATH) && !pathname.startsWith('/admin/api')) {
    const token = request.cookies.get('clinic_auth')?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  if (pathname === ADMIN_PATH) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
