/** /admin/* without a team sign-in cookie → the A2 sign-in page (and back afterwards). The real check is on the server
 * (server/staff.ts: every admin API route and admin action); this only saves a signed-out visitor from an empty page. */
import { NextResponse, type NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === '/admin/sign-in' || req.cookies.get('cid_staff')) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = '/admin/sign-in';
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
