"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: authError } = isSignUp
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

      if (authError) {
        throw authError;
      }

      // Redirect to dashboard on success
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 font-mono">
      <div className="w-full max-w-md bg-[#111] p-8 rounded-xl shadow-[0_0_20px_rgba(255,102,0,0.15)] border border-[#ff6600]/30">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tighter text-[#ff6600] flex items-center justify-center gap-3">
            <span className="w-3 h-3 bg-[#ff6600] inline-block animate-pulse"></span>
            PORTFOLIOGUARD
          </h1>
          <p className="text-[#888] mt-2 uppercase tracking-widest text-xs">Operator Authentication</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-[#ff6600] text-xs uppercase tracking-widest mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-[#333] rounded p-3 text-[#e0e0e0] focus:border-[#ff6600] focus:outline-none transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-[#ff6600] text-xs uppercase tracking-widest mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-[#333] rounded p-3 text-[#e0e0e0] focus:border-[#ff6600] focus:outline-none transition-colors"
              required
            />
          </div>

          {error && <div className="text-red-500 text-sm mt-2">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#ff6600] hover:bg-[#ff8533] text-black font-bold py-3 rounded mt-4 uppercase tracking-widest transition-colors disabled:opacity-50"
          >
            {loading ? "Processing..." : isSignUp ? "Establish Uplink (Register)" : "Establish Uplink (Login)"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#888] hover:text-[#ff6600] text-sm underline transition-colors"
          >
            {isSignUp ? "Already have access? Log in." : "Request access? Sign up."}
          </button>
        </div>
      </div>
    </div>
  );
}
