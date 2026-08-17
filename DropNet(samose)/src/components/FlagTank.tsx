"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import type { CommunityTank } from "@/lib/types";
import InteractiveCard, { RippleButton } from "./InteractiveCard";

const levels = [
  { id: "full", label: "Full", percent: 100, color: "bg-blue-500", icon: "🟢", glow: "rgba(59, 130, 246, 0.4)" },
  { id: "three_quarter", label: "¾ Full", percent: 75, color: "bg-cyan-500", icon: "🔵", glow: "rgba(6, 182, 212, 0.4)" },
  { id: "half", label: "Half", percent: 50, color: "bg-amber-500", icon: "🟡", glow: "rgba(245, 158, 11, 0.4)" },
  { id: "quarter", label: "Quarter", percent: 25, color: "bg-orange-500", icon: "🟠", glow: "rgba(249, 115, 22, 0.4)" },
  { id: "empty", label: "Empty", percent: 10, color: "bg-red-400", icon: "🔴", glow: "rgba(248, 113, 113, 0.4)" },
  { id: "critical", label: "Critical — No Water!", percent: 0, color: "bg-red-600", icon: "🚨", glow: "rgba(220, 38, 38, 0.5)" },
];

export default function FlagTank() {
  const { user } = useAuth();
  const [tanks, setTanks] = useState<CommunityTank[]>([]);
  const [selectedTank, setSelectedTank] = useState<string>("");
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    fetch("/api/tanks")
      .then((r) => r.json())
      .then((data) => setTanks(Array.isArray(data) ? data : []))
      .catch(() => setTanks([]));
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const filteredTanks = tanks.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.wardName ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedTankInfo = tanks.find((t) => t.id === selectedTank);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTank || !selectedLevel || !name) {
      setError("Please select a tank, water level, and enter your name.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tankId: selectedTank,
          reportedBy: name,
          phone,
          reportedLevel: selectedLevel,
          notes,
        }),
      });

      if (!res.ok) throw new Error("Failed to submit request");

      setSuccess(true);
      setSelectedTank("");
      setSelectedLevel("");
      setNotes("");

      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Hero */}
      <InteractiveCard
        className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl p-8 text-white mb-8 shadow-xl relative overflow-hidden hover-shine"
        tiltIntensity={6}
        glowColor="rgba(6, 182, 212, 0.3)"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 animate-float" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2 animate-float" style={{ animationDelay: "1s" }} />
        <div className="relative">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 flex items-center gap-3">
            <span className="animate-bounce">🚩</span> Request Water Tanker
          </h2>
          <p className="text-cyan-100 max-w-lg">
            Report your community tank&apos;s water level. DropNet will automatically dispatch
            the nearest available tanker based on priority.
          </p>
        </div>
      </InteractiveCard>

      {/* Success message */}
      {success && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-6 animate-slide-up">
          <div className="flex items-center gap-3">
            <span className="text-3xl animate-bounce">✅</span>
            <div>
              <h3 className="font-bold text-emerald-800">Request Submitted Successfully!</h3>
              <p className="text-sm text-emerald-600">
                Your tank level has been reported. Track your request in &quot;My Requests&quot; tab.
                A tanker will be dispatched based on priority.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm animate-slide-up">
          ⚠️ {error}
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Select Tank */}
        <InteractiveCard className="glass-card rounded-2xl p-6 shadow-sm" tiltIntensity={3}>
          <h3 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-cyan-600 text-white text-sm flex items-center justify-center animate-pulse">1</span>
            Select Your Community Tank
          </h3>
          <p className="text-sm text-slate-500 mb-4 ml-9">Find and select the tank nearest to you</p>

          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search by tank name, ward, or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none mb-4 transition-all duration-200 hover:border-cyan-300"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
            {filteredTanks.map((tank, idx) => (
              <button
                key={tank.id}
                type="button"
                onClick={() => setSelectedTank(tank.id)}
                className={`text-left p-4 rounded-xl border-2 transition-all duration-200 hover-lift click-bounce animate-slide-up ${
                  selectedTank === tank.id
                    ? "border-cyan-500 bg-cyan-50 shadow-md scale-[1.02]"
                    : "border-slate-100 bg-white hover:border-cyan-200 hover:shadow-sm"
                }`}
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-3 h-3 rounded-full mt-1 shrink-0 transition-transform ${
                      selectedTank === tank.id ? "scale-150" : ""
                    } ${
                      tank.currentLevel === "critical" || tank.currentLevel === "empty"
                        ? "bg-red-500"
                        : tank.currentLevel === "quarter"
                        ? "bg-orange-500"
                        : tank.currentLevel === "half"
                        ? "bg-amber-500"
                        : "bg-cyan-500"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-800 truncate">{tank.name}</p>
                    <p className="text-xs text-slate-500 truncate">{tank.wardName} Ward</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Current: {tank.currentLevelPercent ?? 0}% • {tank.householdsServed} families
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {selectedTankInfo && (
            <div className="mt-4 p-4 bg-cyan-50 rounded-xl text-sm animate-slide-up border border-cyan-100">
              <p className="font-semibold text-cyan-800">✅ Selected: {selectedTankInfo.name}</p>
              <p className="text-cyan-600">{selectedTankInfo.address}</p>
              <p className="text-cyan-500 text-xs mt-1">
                Capacity: {(selectedTankInfo.capacityLiters / 1000).toFixed(0)}K liters •
                Currently at {selectedTankInfo.currentLevelPercent ?? 0}%
              </p>
            </div>
          )}
        </InteractiveCard>

        {/* Step 2: Report Level */}
        <InteractiveCard className="glass-card rounded-2xl p-6 shadow-sm" tiltIntensity={3}>
          <h3 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-cyan-600 text-white text-sm flex items-center justify-center animate-pulse">2</span>
            Report Current Water Level
          </h3>
          <p className="text-sm text-slate-500 mb-4 ml-9">How much water is left in the tank?</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {levels.map((level, idx) => (
              <InteractiveCard
                key={level.id}
                className={`p-4 rounded-xl border-2 text-center transition-all click-bounce ${
                  selectedLevel === level.id
                    ? "border-cyan-500 bg-cyan-50 shadow-md scale-[1.02]"
                    : "border-slate-100 bg-white hover:border-cyan-200"
                }`}
                tiltIntensity={8}
                glowColor={level.glow}
                scaleOnHover={1.05}
              >
                <button
                  type="button"
                  onClick={() => setSelectedLevel(level.id)}
                  className="w-full animate-slide-up"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className={`text-2xl mb-2 transition-transform ${selectedLevel === level.id ? "scale-125" : ""}`}>
                    {level.icon}
                  </div>
                  <p className="font-semibold text-sm text-slate-800">{level.label}</p>
                  <div className="mt-2 w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${level.color} transition-all duration-500`}
                      style={{ width: `${Math.max(level.percent, 5)}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{level.percent}%</p>
                </button>
              </InteractiveCard>
            ))}
          </div>
        </InteractiveCard>

        {/* Step 3: Your Info */}
        <InteractiveCard className="glass-card rounded-2xl p-6 shadow-sm" tiltIntensity={3}>
          <h3 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-cyan-600 text-white text-sm flex items-center justify-center animate-pulse">3</span>
            Contact Information
          </h3>
          <p className="text-sm text-slate-500 mb-4 ml-9">Pre-filled from your account</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="group">
              <label className="block text-sm font-medium text-slate-700 mb-1 group-focus-within:text-cyan-600 transition-colors">
                Your Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all duration-200 hover:border-cyan-300 hover:shadow-sm"
                required
              />
            </div>
            <div className="group">
              <label className="block text-sm font-medium text-slate-700 mb-1 group-focus-within:text-cyan-600 transition-colors">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all duration-200 hover:border-cyan-300 hover:shadow-sm"
              />
            </div>
          </div>

          <div className="mt-4 group">
            <label className="block text-sm font-medium text-slate-700 mb-1 group-focus-within:text-cyan-600 transition-colors">
              Additional Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special circumstances? (e.g., elderly residents, medical needs...)"
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none resize-none transition-all duration-200 hover:border-cyan-300 hover:shadow-sm"
            />
          </div>
        </InteractiveCard>

        {/* Submit */}
        <RippleButton
          onClick={() => formRef.current?.requestSubmit()}
          disabled={submitting || !selectedTank || !selectedLevel || !name}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold text-lg shadow-lg shadow-cyan-200 hover:shadow-xl hover:from-cyan-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 hover-glow"
        >
          {submitting ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Submitting...
            </>
          ) : (
            <>🚩 Submit Water Request</>
          )}
        </RippleButton>
      </form>
    </div>
  );
}
