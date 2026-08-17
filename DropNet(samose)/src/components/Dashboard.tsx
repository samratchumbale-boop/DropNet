"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Stats, CommunityTank } from "@/lib/types";
import WaterGauge from "./WaterGauge";
import InteractiveCard, { FloatingElement } from "./InteractiveCard";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [tanks, setTanks] = useState<CommunityTank[]>([]);
  const [loading, setLoading] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const isAgent = user?.role === "agent" || user?.role === "admin";

  const fetchData = async () => {
    try {
      const [statsRes, tanksRes] = await Promise.all([
        fetch("/api/stats"),
        fetch("/api/tanks"),
      ]);
      const statsData = await statsRes.json();
      const tanksData = await tanksRes.json();
      setStats(statsData);
      setTanks(Array.isArray(tanksData) ? tanksData : []);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Track mouse for parallax effects
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">💧</div>
          <p className="text-slate-500">Loading dashboard...</p>
          <div className="mt-4 w-48 h-2 bg-slate-200 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 animate-shimmer rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const criticalTanks = tanks.filter(
    (t) => t.currentLevel === "critical" || t.currentLevel === "empty"
  );
  const lowTanks = tanks.filter((t) => t.currentLevel === "quarter");

  const statCards = [
    { label: "Total Wards", value: stats.totalWards, icon: "🏘️", color: isAgent ? "from-purple-500 to-purple-600" : "from-blue-500 to-blue-600" },
    { label: "Community Tanks", value: stats.totalTanks, icon: "🏗️", color: "from-cyan-500 to-teal-600" },
    { label: "Active Tankers", value: stats.totalTankers, icon: "🚛", color: "from-indigo-500 to-purple-600" },
    { label: "Available Now", value: stats.availableTankers, icon: "✅", color: "from-emerald-500 to-green-600" },
    { label: "Pending Requests", value: stats.pendingRequests, icon: "⏳", color: "from-amber-500 to-orange-600" },
    { label: "Critical Tanks", value: stats.criticalTanks, icon: "🚨", color: "from-red-500 to-rose-600" },
    { label: "Deliveries Made", value: stats.totalDeliveries, icon: "📦", color: "from-violet-500 to-purple-600" },
    { label: "Liters Delivered", value: stats.totalLitersDelivered.toLocaleString(), icon: "💧", color: "from-sky-500 to-blue-600" },
  ];

  // Calculate parallax offsets
  const parallaxX = typeof window !== "undefined" ? (mousePos.x - window.innerWidth / 2) / 50 : 0;
  const parallaxY = typeof window !== "undefined" ? (mousePos.y - window.innerHeight / 2) / 50 : 0;

  return (
    <div className="space-y-8">
      {/* Hero banner with parallax */}
      <div
        className={`relative overflow-hidden rounded-2xl p-8 text-white shadow-xl hover-shine ${
          isAgent 
            ? "bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-700" 
            : "bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-700"
        }`}
      >
        {/* Parallax background elements */}
        <div
          className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full transition-transform duration-300 ease-out"
          style={{
            transform: `translate(${50 + parallaxX * 2}%, ${-50 + parallaxY * 2}%)`,
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full transition-transform duration-300 ease-out"
          style={{
            transform: `translate(${-50 - parallaxX * 1.5}%, ${50 - parallaxY * 1.5}%)`,
          }}
        />
        <FloatingElement className="absolute top-10 right-20 text-4xl opacity-20" floatIntensity={25}>
          💧
        </FloatingElement>
        <FloatingElement className="absolute bottom-10 right-40 text-3xl opacity-15" floatIntensity={20}>
          🚛
        </FloatingElement>

        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${isAgent ? "bg-purple-500/30" : "bg-cyan-500/30"}`}>
              {isAgent ? "🛡️ Agent View" : "👤 Resident View"}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            DropNet Intelligence Dashboard
          </h2>
          <p className={`max-w-2xl ${isAgent ? "text-purple-100" : "text-blue-100"}`}>
            {isAgent 
              ? "Monitor water distribution across Nagpur. Dispatch tankers, track fleet status, and optimize routes."
              : "Real-time water supply status in your area. Track community tank levels and request water delivery."}
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <div className="bg-white/15 backdrop-blur rounded-lg px-4 py-2 text-sm hover:bg-white/25 transition-colors click-bounce">
              <span className={isAgent ? "text-purple-200" : "text-blue-200"}>Coverage: </span>
              <span className="font-semibold">{stats.totalWards} Wards</span>
            </div>
            <div className="bg-white/15 backdrop-blur rounded-lg px-4 py-2 text-sm hover:bg-white/25 transition-colors click-bounce">
              <span className={isAgent ? "text-purple-200" : "text-blue-200"}>Monitoring: </span>
              <span className="font-semibold">{stats.totalTanks} Tanks</span>
            </div>
            {stats.criticalTanks > 0 && (
              <div className="bg-red-500/30 backdrop-blur rounded-lg px-4 py-2 text-sm border border-red-400/30 animate-pulse">
                <span className="text-red-200">🚨 Alerts: </span>
                <span className="font-semibold">{stats.criticalTanks} Critical</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <InteractiveCard
            key={card.label}
            className="glass-card rounded-xl p-4 animate-slide-up hover-border-glow"
            tiltIntensity={12}
            scaleOnHover={1.03}
            glowColor={isAgent ? "rgba(139, 92, 246, 0.3)" : "rgba(59, 130, 246, 0.3)"}
          >
            <div style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl animate-float" style={{ animationDelay: `${i * 100}ms` }}>{card.icon}</span>
                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${card.color}`} />
              </div>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              <p className="text-xs text-slate-500 mt-1">{card.label}</p>
            </div>
          </InteractiveCard>
        ))}
      </div>

      {/* Critical alerts */}
      {criticalTanks.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
          <h3 className="text-lg font-bold text-red-700 flex items-center gap-2 mb-4">
            <span className="animate-pulse">🚨</span> Critical Water Shortage Alerts
            <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full animate-bounce">
              {criticalTanks.length}
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {criticalTanks.map((tank, idx) => (
              <InteractiveCard
                key={tank.id}
                className="bg-white rounded-xl p-4 border border-red-100 shadow-sm"
                tiltIntensity={6}
                glowColor="rgba(239, 68, 68, 0.3)"
              >
                <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: `${idx * 100}ms` }}>
                  <WaterGauge percent={tank.currentLevelPercent ?? 0} size="sm" showLabel={false} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 truncate">{tank.name}</p>
                    <p className="text-xs text-slate-500 truncate">{tank.wardName} Ward</p>
                    <p className="text-xs text-red-600 mt-1">{tank.householdsServed} families affected</p>
                  </div>
                  <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium whitespace-nowrap">
                    {tank.currentLevel === "critical" ? "CRITICAL" : "EMPTY"}
                  </span>
                </div>
              </InteractiveCard>
            ))}
          </div>
        </div>
      )}

      {/* Low-level warnings */}
      {lowTanks.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
          <h3 className="text-lg font-bold text-amber-700 flex items-center gap-2 mb-4">
            ⚠️ Low Water Level Warnings
            <span className="bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full">
              {lowTanks.length}
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowTanks.map((tank, idx) => (
              <InteractiveCard
                key={tank.id}
                className="bg-white rounded-xl p-4 border border-amber-100 shadow-sm"
                tiltIntensity={6}
                glowColor="rgba(245, 158, 11, 0.3)"
              >
                <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: `${idx * 100}ms` }}>
                  <WaterGauge percent={tank.currentLevelPercent ?? 25} size="sm" showLabel={false} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 truncate">{tank.name}</p>
                    <p className="text-xs text-slate-500 truncate">{tank.wardName} Ward</p>
                    <p className="text-xs text-amber-600 mt-1">{tank.householdsServed} families depend on this</p>
                  </div>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium">LOW</span>
                </div>
              </InteractiveCard>
            ))}
          </div>
        </div>
      )}

      {/* Distribution charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InteractiveCard className="glass-card rounded-2xl p-6 shadow-sm" tiltIntensity={5}>
          <h3 className="text-lg font-bold text-slate-800 mb-4">Tank Level Distribution</h3>
          <div className="space-y-3">
            {stats.levelDistribution.map((item, idx) => {
              const colors: Record<string, string> = {
                full: "bg-blue-500", three_quarter: "bg-cyan-500", half: "bg-amber-400",
                quarter: "bg-orange-500", empty: "bg-red-400", critical: "bg-red-600",
              };
              const labels: Record<string, string> = {
                full: "Full (100%)", three_quarter: "¾ (75%)", half: "Half (50%)",
                quarter: "Quarter (25%)", empty: "Empty (10%)", critical: "Critical (0%)",
              };
              const pct = stats.totalTanks > 0 ? (item.count / stats.totalTanks) * 100 : 0;
              return (
                <div key={item.level} className="flex items-center gap-3 group hover:bg-slate-50 p-2 rounded-lg transition-colors">
                  <span className="text-xs text-slate-500 w-24 shrink-0">{labels[item.level ?? ""] ?? item.level}</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors[item.level ?? ""] ?? "bg-slate-400"} transition-all duration-1000`}
                      style={{ width: `${pct}%`, transitionDelay: `${idx * 100}ms` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-slate-700 w-8 text-right">{item.count}</span>
                </div>
              );
            })}
          </div>
        </InteractiveCard>

        <InteractiveCard className="glass-card rounded-2xl p-6 shadow-sm" tiltIntensity={5}>
          <h3 className="text-lg font-bold text-slate-800 mb-4">Tanker Fleet Status</h3>
          <div className="space-y-3">
            {stats.tankerDistribution.map((item, idx) => {
              const colors: Record<string, string> = {
                available: "bg-emerald-500", en_route: "bg-blue-500", delivering: "bg-cyan-500",
                returning: "bg-amber-500", maintenance: "bg-slate-400",
              };
              const labels: Record<string, string> = {
                available: "Available", en_route: "En Route", delivering: "Delivering",
                returning: "Returning", maintenance: "Maintenance",
              };
              const icons: Record<string, string> = {
                available: "🟢", en_route: "🔵", delivering: "🚿", returning: "🔄", maintenance: "🔧",
              };
              const pct = stats.totalTankers > 0 ? (item.count / stats.totalTankers) * 100 : 0;
              return (
                <div key={item.status} className="flex items-center gap-3 group hover:bg-slate-50 p-2 rounded-lg transition-colors">
                  <span className="text-sm group-hover:scale-125 transition-transform">{icons[item.status ?? ""] ?? "⚪"}</span>
                  <span className="text-xs text-slate-500 w-20 shrink-0">{labels[item.status ?? ""] ?? item.status}</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors[item.status ?? ""] ?? "bg-slate-400"} transition-all duration-1000`}
                      style={{ width: `${pct}%`, transitionDelay: `${idx * 100}ms` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-slate-700 w-8 text-right">{item.count}</span>
                </div>
              );
            })}
          </div>
        </InteractiveCard>
      </div>

      {/* All tanks table */}
      <InteractiveCard className="glass-card rounded-2xl p-6 shadow-sm" tiltIntensity={2}>
        <h3 className="text-lg font-bold text-slate-800 mb-4">All Community Tanks</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-2 text-slate-500 font-medium">Tank</th>
                <th className="text-left py-3 px-2 text-slate-500 font-medium">Ward</th>
                <th className="text-center py-3 px-2 text-slate-500 font-medium">Level</th>
                <th className="text-right py-3 px-2 text-slate-500 font-medium">Capacity</th>
                <th className="text-right py-3 px-2 text-slate-500 font-medium">Families</th>
                <th className="text-right py-3 px-2 text-slate-500 font-medium hidden sm:table-cell">Last Refilled</th>
              </tr>
            </thead>
            <tbody>
              {tanks.map((tank, idx) => (
                <tr
                  key={tank.id}
                  className={`border-b border-slate-100 transition-all duration-200 hover:scale-[1.01] origin-left animate-slide-up ${
                    isAgent ? "hover:bg-purple-50/50" : "hover:bg-blue-50/50"
                  }`}
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  <td className="py-3 px-2 font-medium text-slate-700">{tank.name}</td>
                  <td className="py-3 px-2 text-slate-500">{tank.wardName}</td>
                  <td className="py-3 px-2">
                    <div className="flex justify-center">
                      <WaterGauge percent={tank.currentLevelPercent ?? 0} size="sm" showLabel={false} />
                    </div>
                  </td>
                  <td className="py-3 px-2 text-right text-slate-600">{(tank.capacityLiters / 1000).toFixed(0)}K L</td>
                  <td className="py-3 px-2 text-right text-slate-600">{tank.householdsServed}</td>
                  <td className="py-3 px-2 text-right text-slate-500 hidden sm:table-cell">
                    {tank.lastRefilled
                      ? new Date(tank.lastRefilled).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </InteractiveCard>
    </div>
  );
}
