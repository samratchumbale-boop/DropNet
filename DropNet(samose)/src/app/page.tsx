"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Header from "@/components/Header";
import Dashboard from "@/components/Dashboard";
import MapView from "@/components/MapView";
import FlagTank from "@/components/FlagTank";
import DispatchPanel from "@/components/DispatchPanel";
import TankerFleet from "@/components/TankerFleet";
import UserRequests from "@/components/UserRequests";
import AuthForms from "@/components/AuthForms";
import CursorFollower from "@/components/CursorFollower";
import { RippleButton } from "@/components/InteractiveCard";

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [seeded, setSeeded] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const isAgent = user?.role === "agent" || user?.role === "admin";

  // Check if mobile for cursor
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.matchMedia("(hover: none)").matches);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Check if data exists
  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => {
        if (data.totalTanks > 0) {
          setSeeded(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      if (res.ok) {
        setSeeded(true);
        window.location.reload();
      }
    } catch (err) {
      console.error("Seed error:", err);
    } finally {
      setSeeding(false);
    }
  };

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-900">
        <div className="text-center text-white">
          <div className="text-5xl mb-4 animate-bounce">💧</div>
          <h2 className="text-xl font-bold mb-2">DropNet</h2>
          <p className="text-white/60">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth forms if not logged in
  if (!user) {
    return (
      <>
        {!isMobile && <CursorFollower />}
        <AuthForms />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-cyan-50/20">
      {/* Custom cursor (only on desktop) */}
      {!isMobile && <CursorFollower />}

      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Seed prompt */}
        {!seeded && (
          <div className={`mb-8 rounded-2xl p-8 text-white text-center shadow-xl relative overflow-hidden animate-gradient ${
            isAgent 
              ? "bg-gradient-to-r from-purple-600 to-indigo-600" 
              : "bg-gradient-to-r from-blue-600 to-cyan-600"
          }`}>
            {/* Animated background shapes */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-float" />
              <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-cyan-300/10 rounded-full blur-2xl animate-float" style={{ animationDelay: "1s" }} />
            </div>

            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-3 animate-slide-up">👋 Welcome to DropNet</h2>
              <p className="text-white/80 mb-6 max-w-lg mx-auto animate-slide-up" style={{ animationDelay: "100ms" }}>
                The database is empty. Load sample data for Nagpur&apos;s wards, community tanks, tankers, and
                water depots to explore the system.
              </p>
              <RippleButton
                onClick={handleSeed}
                disabled={seeding}
                className="px-8 py-4 bg-white text-blue-700 font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 text-lg animate-slide-up"
              >
                {seeding ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Loading Nagpur data...
                  </span>
                ) : (
                  "🌱 Load Nagpur Sample Data"
                )}
              </RippleButton>
            </div>
          </div>
        )}

        {/* Tab content with fade transition */}
        <div className="animate-fade-in" key={activeTab}>
          {activeTab === "dashboard" && <Dashboard />}
          {activeTab === "map" && <MapView />}
          {activeTab === "flag" && <FlagTank />}
          {activeTab === "dispatch" && <DispatchPanel />}
          {activeTab === "tankers" && <TankerFleet />}
          {activeTab === "requests" && <UserRequests />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/50 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="animate-slide-up">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl animate-float">💧</span>
                <span className="font-bold text-slate-800">DropNet</span>
              </div>
              <p className="text-sm text-slate-500">
                Smart water tanker network for Nagpur. Demand-prediction and route-optimization
                to ensure equitable water distribution.
              </p>
            </div>
            <div className="animate-slide-up" style={{ animationDelay: "100ms" }}>
              <h4 className="font-semibold text-slate-700 mb-3">How It Works</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li className="flex items-center gap-2 hover:text-blue-600 transition-colors">
                  <span>🚩</span> Residents flag community tank levels
                </li>
                <li className="flex items-center gap-2 hover:text-blue-600 transition-colors">
                  <span>📊</span> AI predicts demand patterns
                </li>
                <li className="flex items-center gap-2 hover:text-blue-600 transition-colors">
                  <span>🚛</span> Agents dispatch nearest tanker
                </li>
                <li className="flex items-center gap-2 hover:text-blue-600 transition-colors">
                  <span>📍</span> Real-time tracking on map
                </li>
              </ul>
            </div>
            <div className="animate-slide-up" style={{ animationDelay: "200ms" }}>
              <h4 className="font-semibold text-slate-700 mb-3">Impact</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li className="flex items-center gap-2 hover:text-emerald-600 transition-colors">
                  <span>⏱️</span> 40% faster water delivery
                </li>
                <li className="flex items-center gap-2 hover:text-emerald-600 transition-colors">
                  <span>💰</span> Zero water-mafia middlemen
                </li>
                <li className="flex items-center gap-2 hover:text-emerald-600 transition-colors">
                  <span>🌍</span> Equitable supply distribution
                </li>
                <li className="flex items-center gap-2 hover:text-emerald-600 transition-colors">
                  <span>📉</span> Reduced tanker fuel wastage
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-200 text-center text-xs text-slate-400">
            <p>DropNet — Transparent Water Supply for Every Settlement</p>
            <p className="mt-1">Built for Nagpur Municipal Corporation&apos;s water governance reform</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
