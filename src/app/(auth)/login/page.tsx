'use client';

import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Initialize Supabase client
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] text-white">
      <form onSubmit={handleLogin} className="bg-[#111] p-8 rounded-xl border border-gray-800 flex flex-col gap-4 w-96">
        <h1 className="text-2xl font-bold mb-4">ASAS RE-OS Login</h1>
        
        {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
        
        <input
          type="email"
          placeholder="Email (e.g., ceo@asas.dz)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="p-3 bg-black border border-gray-700 rounded-lg text-white"
          required
        />
        <input
          type="password"
          placeholder="Password (e.g., Admin@2025!)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="p-3 bg-black border border-gray-700 rounded-lg text-white"
          required
        />
        <button type="submit" className="bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700">
          Sign In
        </button>
      </form>
    </div>
  );
}