import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkRateLimit, rateLimitConfig } from '@/lib/rate-limit';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0] ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  // 1. Rate Limiting on Auth Endpoints
  if (pathname.startsWith('/api/auth')) {
    const rateCheck = checkRateLimit(
      `auth_${ip}`,
      rateLimitConfig.auth.limit,
      rateLimitConfig.auth.windowMs
    );

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many authentication attempts. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((rateCheck.resetTime - Date.now()) / 1000)),
          },
        }
      );
    }
  }

  // 2. Rate Limiting on Pre-signed Upload Endpoint
  if (pathname.startsWith('/api/academics/upload-url')) {
    const rateCheck = checkRateLimit(
      `upload_${ip}`,
      rateLimitConfig.uploadUrl.limit,
      rateLimitConfig.uploadUrl.windowMs
    );

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many upload requests. Please slow down.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((rateCheck.resetTime - Date.now()) / 1000)),
          },
        }
      );
    }
  }

  // 3. Route Protection
  const isProtectedRoute =
    pathname.startsWith('/home') ||
    pathname.startsWith('/academics') ||
    pathname.startsWith('/skills');

  const sessionToken =
    request.cookies.get('authjs.session-token')?.value ||
    request.cookies.get('__Secure-authjs.session-token')?.value ||
    request.cookies.get('next-auth.session-token')?.value ||
    request.cookies.get('__Secure-next-auth.session-token')?.value;

  // If unauthenticated on protected route and not in local dev bypass
  if (isProtectedRoute && !sessionToken && process.env.NODE_ENV === 'production') {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', encodeURI(pathname));
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/home/:path*',
    '/academics/:path*',
    '/skills/:path*',
    '/api/auth/:path*',
    '/api/academics/upload-url',
  ],
};
