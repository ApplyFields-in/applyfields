import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete('x-af-proxy-key');
  headers.delete('x-af-client-ip');
  const secret = process.env.PROXY_SHARED_SECRET;
  const ip =
    request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (secret && ip) {
    headers.set('x-af-proxy-key', secret);
    headers.set('x-af-client-ip', ip);
  }
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: '/api/v1/:path*' };
