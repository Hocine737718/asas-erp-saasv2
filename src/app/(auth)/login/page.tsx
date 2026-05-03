'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Building2, Lock, Mail, Loader2, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('ceo2@asas.dz');
  const [password, setPassword] = useState('Admin@2025!');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // ─── Step 1: Client instantiation ─────────────────────────────────────────
  // console.log(`\n${'='.repeat(60)}`);
  // console.log(`🏗️  [LoginPage] Component rendered`);
  // console.log(`   SUPABASE_URL set    : ${!!process.env.NEXT_PUBLIC_SUPABASE_URL}`);
  // console.log(`   SUPABASE_ANON_KEY set: ${!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`);
  // console.log(`   SUPABASE_URL value  : ${process.env.NEXT_PUBLIC_SUPABASE_URL}`);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  // console.log(`   ✅ Supabase browser client created`);

  // ─── Step 2: On-mount cookie inspection ───────────────────────────────────
  useEffect(() => {
    // console.log(`\n${'─'.repeat(60)}`);
    // console.log(`🔍 [LoginPage] Mount — inspecting browser state`);

    const allCookies = document.cookie.split(';').map(c => c.trim());
    const supabaseCookies = allCookies.filter(c => c.startsWith('sb-'));
    // console.log(`   Total cookies     : ${allCookies.length}`);
    // console.log(`   Supabase cookies  : ${supabaseCookies.length}`);
    // supabaseCookies.forEach(c => {
      // const [name, value] = c.split('=');
      // const preview = (value ?? '').slice(0, 50);
      // console.log(`     • ${name} = ${preview}${preview.length >= 50 ? '…' : ''}`);
    // });

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error(`   ❌ getSession() on mount failed:`, error.message);
      } else if (session) {
        console.warn(`   ⚠️  Already authenticated on /login! User: ${session.user.email}`);
        console.warn(`      Should have been redirected by middleware — check proxy.ts`);
      } else {
        // console.log(`   ✅ No existing session — login page is correct`);
      }
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // const startTime = Date.now();

    // console.log(`\n${'='.repeat(60)}`);
    // console.log(`🚀 [Login] Form submitted`);
    // console.log(`   Email     : ${email}`);
    // console.log(`   Password  : ${'*'.repeat(password.length)} (${password.length} chars)`);
    // console.log(`   Timestamp : ${new Date().toISOString()}`);
    // console.log(`${'='.repeat(60)}`);

    setIsLoading(true);
    setError(null);

    // ─── Step 3: signInWithPassword ─────────────────────────────────────────
    // console.log(`\n[Step 3] Calling supabase.auth.signInWithPassword()...`);
    let data: any, authError: any;
    try {
      const result = await supabase.auth.signInWithPassword({ email, password });
      data = result.data;
      authError = result.error;
      // console.log(`   Elapsed: ${Date.now() - startTime}ms`);
    } catch (networkErr) {
      console.error(`   💥 Network/runtime error during signIn:`, networkErr);
      setError("Erreur réseau — impossible de contacter Supabase.");
      setIsLoading(false);
      return;
    }

    if (authError) {
      console.error(`   ❌ Auth error returned`);
      console.error(`      Message : ${authError.message}`);
      console.error(`      Status  : ${authError.status ?? 'n/a'}`);
      console.error(`      Code    : ${authError.code ?? 'n/a'}`);
      setError(authError.message);
      setIsLoading(false);
      return;
    }

    // console.log(`   ✅ signInWithPassword succeeded`);
    // console.log(`      User ID         : ${data.user?.id}`);
    // console.log(`      Email           : ${data.user?.email}`);
    // console.log(`      Role            : ${data.user?.role}`);
    // console.log(`      Email confirmed : ${data.user?.email_confirmed_at ?? 'NO — unconfirmed!'}`);
    // console.log(`      App metadata    :`, JSON.stringify(data.user?.app_metadata));
    // console.log(`      Session exists  : ${!!data.session}`);

    // if (data.session) {
      // const exp = new Date(data.session.expires_at * 1000);
      // console.log(`      Token type      : ${data.session.token_type}`);
      // console.log(`      Expires at      : ${exp.toISOString()}`);
      // console.log(`      Access token    : ${data.session.access_token.slice(0, 40)}…`);
      // console.log(`      Refresh token   : ${data.session.refresh_token.slice(0, 20)}…`);
    // } else {
      // console.warn(`   ⚠️  No session in response — this is unexpected after a successful sign-in`);
    // }

    // ─── Step 4: Cookie inspection post-sign-in ──────────────────────────────
    // console.log(`\n[Step 4] Inspecting cookies immediately after sign-in...`);
    const cookiesAfter = document.cookie.split(';').map(c => c.trim());
    const sbCookiesAfter = cookiesAfter.filter(c => c.startsWith('sb-'));
    // console.log(`   Total cookies    : ${cookiesAfter.length}`);
    // console.log(`   Supabase cookies : ${sbCookiesAfter.length}`);

    if (sbCookiesAfter.length === 0) {
      console.error(`   ❌ NO Supabase cookies set — session will NOT survive a page navigation`);
      console.error(`      Possible causes:`);
      console.error(`        1. Cookie domain mismatch (check SUPABASE_URL vs localhost)`);
      console.error(`        2. Supabase project has "Disable session persistence" enabled`);
      console.error(`        3. Browser is blocking third-party cookies`);
    } else {
      sbCookiesAfter.forEach(c => {
        const [name, value = ''] = c.split('=');
        // console.log(`     • ${name} = ${value.slice(0, 60)}${value.length > 60 ? '…' : ''}`);
      });
    }

    // ─── Step 5: Immediate session verification ──────────────────────────────
    // console.log(`\n[Step 5] Verifying session via getSession()...`);
    const { data: { session }, error: sessionVerifyError } = await supabase.auth.getSession();

    if (sessionVerifyError) {
      console.error(`   ❌ getSession() failed:`, sessionVerifyError.message);
    } else if (session) {
      // console.log(`   ✅ Session confirmed in browser memory`);
      // console.log(`      User : ${session.user.email}`);
      // console.log(`      Exp  : ${new Date(session.expires_at! * 1000).toISOString()}`);
    } else {
      console.warn(`   ⚠️  getSession() returned null — session was NOT persisted`);
      console.warn(`      The middleware will see no cookie and redirect back to /login`);
      console.warn(`      Check: is createBrowserClient using the correct URL + key?`);
    }

    // ─── Step 6: router.refresh() ────────────────────────────────────────────
    // console.log(`\n[Step 6] Calling router.refresh() to flush server cache...`);
    try {
      router.refresh();
      // console.log(`   ✅ router.refresh() called (elapsed: ${Date.now() - startTime}ms)`);
    } catch (refreshErr) {
      console.error(`   ❌ router.refresh() threw:`, refreshErr);
    }

    // ─── Step 7: Navigation ───────────────────────────────────────────────────
    // console.log(`\n[Step 7] Navigating to /dashboard via window.location.href...`);
    // console.log(`   Total time before redirect: ${Date.now() - startTime}ms`);
    // console.log(`   Supabase cookies at redirect: ${document.cookie.split(';').filter(c => c.trim().startsWith('sb-')).length}`);
    // console.log(`${'─'.repeat(60)}\n`);

    router.push('/dashboard');
    // window.location.href = '/dashboard';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] p-4 selection:bg-blue-500/30">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-[#0A0A0A] border border-white/5 rounded-[2.5rem] p-10 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-900 flex items-center justify-center shadow-[0_0_30px_rgba(37,99,235,0.2)] mb-6">
              <Building2 className="w-8 h-8 text-white" strokeWidth={1.5} />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight font-display">ASAS OS</h1>
            <p className="text-[10px] uppercase font-bold tracking-[0.3em] text-blue-400/80 mt-2">Terminal d'Accès</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-center gap-3 text-sm font-medium"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 ml-1">Identifiant</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-sm text-white placeholder:text-gray-700 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
                  placeholder="nom@asas.dz"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 ml-1">Mot de Passe</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-sm text-white placeholder:text-gray-700 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-white text-black py-4 rounded-2xl font-bold text-sm hover:bg-gray-200 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(255,255,255,0.1)] flex items-center justify-center gap-3 mt-4"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Authentification...
                </>
              ) : (
                'Entrer dans le Dashboard'
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">
              Sécurité Chiffrée &bull; ASAS Operating System v4.0
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}