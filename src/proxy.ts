import { NextResponse, type NextRequest } from 'next/server';
import { databaseConfigured, query } from '@/server/db';
export async function proxy(req: NextRequest) {
  const currentPath = req.nextUrl.pathname;
  const useWww =
    ['GET', 'HEAD'].includes(req.method) &&
    req.headers.get('host')?.toLowerCase() === 'informersidea.com' &&
    !currentPath.split('/').at(-1)?.includes('.');
  let destination = currentPath;

  if (databaseConfigured()) {
    try {
      const [r] = await query<{ destination: string }>(
        'SELECT destination FROM ssinfo_seo_redirects WHERE source=?',
        [currentPath],
      );
      if (
        r &&
        r.destination.startsWith('/') &&
        !r.destination.startsWith('//') &&
        r.destination !== currentPath
      ) {
        destination = r.destination;
      }
    } catch {
      console.error(JSON.stringify({ event: 'redirect_lookup_failed' }));
    }
  }

  if (useWww || destination !== currentPath) {
    const url = req.nextUrl.clone();
    url.pathname = destination;
    if (useWww) {
      url.protocol = 'https:';
      url.hostname = 'www.informersidea.com';
      url.port = '';
    }
    return NextResponse.redirect(url, destination === currentPath ? 308 : 301);
  }
  return NextResponse.next();
}
export const config = {
  matcher: [
    '/((?!api|admin|_next|workers|logo|images|favicon|robots.txt|sitemap.xml).*)',
  ],
};
