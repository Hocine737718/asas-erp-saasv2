import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// This middleware runs on the Vercel Edge Network / Cloudflare Workers
// It intercepts requests to enforce tenant resolution and authentication.

const CURRENT_ENV = process.env.NEXT_PUBLIC_APP_ENV || 'development';

export async function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get('host') || '';
  
  // Exclude static assets
  if (url.pathname.startsWith('/_next') || url.pathname.includes('.')) {
    return NextResponse.next();
  }

  // 1. Supabase Authentication Setup
  // We must create a new response object so Supabase can refresh cookies if needed
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: any }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // 2. Enforce Authentication
  const { data: { user } } = await supabase.auth.getUser();

  // Redirect unauthenticated users to login
  if (!user && url.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Redirect authenticated users away from the login page
  if (user && url.pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // 3. Tenant Extraction Logic (Subdomain-based)
  const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'asas-os.com';
  let tenantId = 'unknown';

  if (hostname.includes(mainDomain)) {
    const subdomain = hostname.replace(`.${mainDomain}`, '');
    if (subdomain && subdomain !== 'www' && subdomain !== 'app') {
      tenantId = subdomain;
    }
  }

  if (tenantId === 'unknown') {
    tenantId = request.headers.get('x-tenant-id') || 'unknown';
  }

  // 4. Clone and inject headers for downstream services to use
  supabaseResponse.headers.set('x-resolved-tenant', tenantId);
  supabaseResponse.headers.set('x-environment', CURRENT_ENV);

  const region = request.headers.get('x-vercel-ip-country') || 'global';
  supabaseResponse.headers.set('x-client-region', region);

  // 5. Global Security Headers Enforcements
  supabaseResponse.headers.set('X-Frame-Options', 'DENY');
  supabaseResponse.headers.set('X-Content-Type-Options', 'nosniff');
  supabaseResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  supabaseResponse.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!api/webhook|_next/static|_next/image|favicon.ico).*)',
  ],
};