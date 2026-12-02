import { NextRequest, NextResponse } from 'next/server';

const protectedRoutes = ['/chat', '/library', '/archived', '/settings'];

export function middleware(request: NextRequest) {
  const isProtected = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route));
  const hasSession = Boolean(request.cookies.get('access_token') || request.cookies.get('refresh_token'));
  if (isProtected && !hasSession) return NextResponse.redirect(new URL('/login', request.url));
  if ((request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup') && hasSession) return NextResponse.redirect(new URL('/chat', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/chat/:path*', '/library/:path*', '/archived/:path*', '/settings/:path*', '/login', '/signup'] };
