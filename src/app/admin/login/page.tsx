"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push("/admin");
    } else {
      setError("Falsches Passwort. / Wrong password.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-soft flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white border border-border rounded-sm shadow-sm p-10">
          <div className="text-center mb-8">
            <span className="text-2xl font-bold tracking-[0.15em] text-ink">
              VISUAL <span className="text-gold">LABS</span>
            </span>
            <p className="text-xs tracking-widest uppercase text-muted mt-2">Admin Panel</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs tracking-widest uppercase text-ink-soft font-medium mb-2">
                Passwort / Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-bg-soft border border-border text-ink px-4 py-3 text-sm focus:border-gold transition-colors rounded-sm"
                autoFocus
              />
            </div>

            {error && (
              <p className="text-xs text-red-500">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gold hover:bg-gold-dark disabled:bg-gold/60 text-white text-xs font-bold tracking-[0.2em] uppercase py-4 transition-colors rounded-sm"
            >
              {loading ? "..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
