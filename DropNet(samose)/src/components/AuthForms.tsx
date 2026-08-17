"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import InteractiveCard, { RippleButton } from "./InteractiveCard";

interface AuthFormsProps {
  defaultRole?: "user" | "agent";
  onSuccess?: () => void;
}

export default function AuthForms({ defaultRole = "user", onSuccess }: AuthFormsProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"user" | "agent">(defaultRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        const result = await login(email, password);
        if (!result.success) {
          setError(result.error || "Login failed");
        } else {
          onSuccess?.();
        }
      } else {
        const result = await register({ email, password, name, phone, role });
        if (!result.success) {
          setError(result.error || "Registration failed");
        } else {
          onSuccess?.();
        }
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isAgent = role === "agent";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-900">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl animate-float" style={{ animationDelay: "1s" }} />
      </div>

      <InteractiveCard
        className="relative w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl"
        tiltIntensity={5}
        glowColor={isAgent ? "rgba(139, 92, 246, 0.3)" : "rgba(6, 182, 212, 0.3)"}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg ${
              isAgent 
                ? "bg-gradient-to-br from-purple-500 to-indigo-600" 
                : "bg-gradient-to-br from-blue-500 to-cyan-400"
            }`}>
              💧
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">DropNet</h1>
          <p className="text-white/60 text-sm">
            {isAgent ? "Agent Portal — Dispatch Control" : "Resident Portal — Request Water"}
          </p>
        </div>

        {/* Role Toggle */}
        <div className="flex gap-2 p-1 bg-white/10 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => setRole("user")}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              role === "user"
                ? "bg-cyan-500 text-white shadow-lg"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            👤 Resident
          </button>
          <button
            type="button"
            onClick={() => setRole("agent")}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              role === "agent"
                ? "bg-purple-500 text-white shadow-lg"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            🛡️ Agent
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-4 mb-6">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 pb-2 text-sm font-medium border-b-2 transition-all ${
              mode === "login"
                ? "text-white border-white"
                : "text-white/50 border-transparent hover:text-white/70"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 pb-2 text-sm font-medium border-b-2 transition-all ${
              mode === "register"
                ? "text-white border-white"
                : "text-white/50 border-transparent hover:text-white/70"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-200 text-sm animate-slide-up">
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="animate-slide-up">
              <label className="block text-white/70 text-sm mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isAgent ? "Agent name" : "Your name"}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/20 transition-all"
                required
              />
            </div>
          )}

          <div className="animate-slide-up" style={{ animationDelay: "50ms" }}>
            <label className="block text-white/70 text-sm mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isAgent ? "agent@dropnet.gov" : "your@email.com"}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/20 transition-all"
              required
            />
          </div>

          <div className="animate-slide-up" style={{ animationDelay: "100ms" }}>
            <label className="block text-white/70 text-sm mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/20 transition-all"
              required
              minLength={6}
            />
          </div>

          {mode === "register" && (
            <div className="animate-slide-up" style={{ animationDelay: "150ms" }}>
              <label className="block text-white/70 text-sm mb-1.5">Phone (Optional)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/20 transition-all"
              />
            </div>
          )}

          <RippleButton
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all disabled:opacity-50 mt-6 ${
              isAgent
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                : "bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {mode === "login" ? "Signing in..." : "Creating account..."}
              </span>
            ) : (
              <>
                {mode === "login" ? "Sign In" : "Create Account"}
                {isAgent ? " as Agent 🛡️" : " as Resident 👤"}
              </>
            )}
          </RippleButton>
        </form>

        {/* Info */}
        <div className="mt-6 text-center">
          <p className="text-white/40 text-xs">
            {isAgent
              ? "Agents can dispatch tankers and manage water distribution"
              : "Residents can flag tank levels and request water delivery"}
          </p>
        </div>
      </InteractiveCard>
    </div>
  );
}
