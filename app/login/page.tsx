"use client";

import { useState } from "react";
import { Scissors, Lock, User, Phone } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed");
        return;
      }
      window.location.assign("/");
    } catch {
      setError("Network error, please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/70 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden">
        {/* Clean Light Professional Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-6 text-white text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white text-blue-600 flex items-center justify-center shadow-sm">
            <Scissors className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              New President Tailors
            </h1>
            <p className="text-xs text-blue-100 uppercase tracking-widest font-semibold mt-0.5">
              Specialist in Gents Garments
            </p>
          </div>
          <p className="text-xs text-blue-100 flex items-center justify-center gap-1">
            <Phone className="w-3 h-3" />
            Prop: Nadeemuddin • 9989443514
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Tailor CRM Login</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Measurements, Bills aur Voice Notes open karne ke liye login karein.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Username / Shop Phone
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin ya 9989443514"
                  autoFocus
                  className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                PIN / Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••"
                  className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Logging in..." : "Login to CRM →"}
          </button>

          <p className="text-[11px] text-center text-slate-400">
            Default Login: <span className="font-mono font-semibold text-slate-600">admin</span> /{" "}
            <span className="font-mono font-semibold text-slate-600">1234</span>
          </p>
        </form>
      </div>
    </div>
  );
}
