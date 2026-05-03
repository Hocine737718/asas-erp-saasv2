import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  // console.log("\n🚨 EDGE ENV CHECK 🚨");
  // console.log("URL:", process.env.NEXT_PUBLIC_SUPABASE_URL || "UNDEFINED!");
  // console.log("KEY:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 15) || "UNDEFINED!");
  const url = request.nextUrl;
  // const hostname = url.hostname;
  // const startTime = Date.now();

  // console.log(`\n${'='.repeat(60)}`);
  // console.log(`🚀 [Middleware] START ${request.method} ${url.pathname}`);
  // console.log(`   Host: ${hostname}`);
  // console.log(`   Full URL: ${url.toString()}`);
  // console.log(`   Time: ${new Date().toISOString()}`);
  // console.log(`${'='.repeat(60)}`);

  // ─── Step 1: Initialize response ───────────────────────────────────────────
  // console.log(`\n[Step 1] Initializing NextResponse...`);
  let supabaseResponse = NextResponse.next({ request });
  // console.log(`   ✅ supabaseResponse created`);

  // ─── Step 2: Build Supabase client ─────────────────────────────────────────
  // console.log(`\n[Step 2] Creating Supabase SSR client...`);
  // console.log(`   SUPABASE_URL set: ${!!process.env.NEXT_PUBLIC_SUPABASE_URL}`);
  // console.log(`   SUPABASE_ANON_KEY set: ${!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          const cookies = request.cookies.getAll();
          // console.log(`   [cookies.getAll] called — ${cookies.length} cookie(s) present`);
          cookies.forEach(c => {
            // const preview = c.value.length > 40 ? c.value.slice(0, 40) + '…' : c.value;
            // console.log(`     • ${c.name} = ${preview}`);
          });
          return cookies;
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          // console.log(`   [cookies.setAll] called — setting ${cookiesToSet.length} cookie(s)`);
          cookiesToSet.forEach(({ name, value }) => {
            // console.log(`     • Setting on request: ${name}`);
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({ request });
          // console.log(`     ↻ supabaseResponse refreshed to propagate new cookies`);
          cookiesToSet.forEach(({ name, value, options }) => {
            // console.log(`     • Setting on response: ${name}`, options ?? '(no options)');
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );
  // console.log(`   ✅ Supabase client ready`);

  // ─── Step 3: getSession() — local/cached check ─────────────────────────────
  // console.log(`\n[Step 3] Calling supabase.auth.getSession() (local decode, no network)...`);
  // const sessionStart = Date.now();
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  // console.log(`   Elapsed: ${Date.now() - sessionStart}ms`);

  if (sessionError) {
    console.error(`   ❌ getSession() error:`, sessionError.message);
  } //else if (session) {
    // console.log(`   ✅ Session found`);
    // console.log(`      User ID : ${session.user.id}`);
    // console.log(`      Email   : ${session.user.email}`);
    // console.log(`      Role    : ${session.user.role}`);
    // console.log(`      Expires : ${new Date(session.expires_at! * 1000).toISOString()}`);
    // console.log(`      Expired : ${session.expires_at! * 1000 < Date.now()}`);
  //} else {
    // console.log(`   ⚠️  No session found (cookie absent or unparseable)`);
  //}

  // ─── Step 4: getUser() — server-side JWT verification ──────────────────────
  // console.log(`\n[Step 4] Calling supabase.auth.getUser() (network round-trip to Supabase)...`);
  // const userStart = Date.now();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  // console.log(`   Elapsed: ${Date.now() - userStart}ms`);

  if (userError) {
    console.error(`   ❌ getUser() error: ${userError.message}`);
    console.error(`      Status : ${(userError as any).status ?? 'n/a'}`);
    console.error(`      Code   : ${(userError as any).code ?? 'n/a'}`);
  } // else if (user) {
    // console.log(`   ✅ User verified by Supabase`);
    // console.log(`      User ID          : ${user.id}`);
    // console.log(`      Email            : ${user.email}`);
    // console.log(`      Email confirmed  : ${user.email_confirmed_at ?? 'no'}`);
    // console.log(`      Last sign-in     : ${user.last_sign_in_at}`);
    // console.log(`      App metadata     :`, JSON.stringify(user.app_metadata));
    // console.log(`      User metadata    :`, JSON.stringify(user.user_metadata));
  // }  else {
    // console.log(`   ⚠️  No user returned (token invalid, expired, or revoked)`);
  // }

  // ─── Step 5: Auth summary ───────────────────────────────────────────────────
  const isAuthenticated = !!user || !!session;
  // console.log(`\n[Step 5] Auth summary`);
  // console.log(`   Cookie present  : ${request.cookies.has('sb-gnkkwwjknaiyktfhfivt-auth-token')}`);
  // console.log(`   Session (local) : ${!!session}`);
  // console.log(`   User (verified) : ${!!user}`);
  // console.log(`   isAuthenticated : ${isAuthenticated}`);
  if (!user && session) {
    console.warn(`   ⚠️  Session exists but server verification failed — treating as unauthenticated is safer`);
  }

  // ─── Step 6: Redirect logic ─────────────────────────────────────────────────
  // console.log(`\n[Step 6] Redirect logic — pathname: "${url.pathname}"`);

  if (!isAuthenticated && url.pathname.startsWith('/dashboard')) {
    const target = new URL('/login', request.url);
    // console.log(`   🚫 Unauthenticated request to protected route → redirecting to ${target.pathname}`);
    // console.log(`${'─'.repeat(60)}`);
    // console.log(`⏱  Total middleware time: ${Date.now() - startTime}ms\n`);
    return NextResponse.redirect(target);
  }

  if (isAuthenticated && url.pathname === '/login') {
    const target = new URL('/dashboard', request.url);
    // console.log(`   🏠 Authenticated user on /login → redirecting to ${target.pathname}`);
    // console.log(`${'─'.repeat(60)}`);
    // console.log(`⏱  Total middleware time: ${Date.now() - startTime}ms\n`);
    return NextResponse.redirect(target);
  }

  // console.log(`   ✅ No redirect — passing through`);

  // ─── Step 7: Return ────────────────────────────────────────────────────────
  // console.log(`\n[Step 7] Returning supabaseResponse`);
  // const responseCookies = supabaseResponse.cookies.getAll();
  // console.log(`   Response cookie count: ${responseCookies.length}`);
  // responseCookies.forEach(c =>  console.log(`     • ${c.name}`));
  // console.log(`${'─'.repeat(60)}`);
  // console.log(`⏱  Total middleware time: ${Date.now() - startTime}ms\n`);

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!api/webhook|_next/static|_next/image|favicon.ico).*)'],
};