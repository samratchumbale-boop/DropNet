"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Tanker, Depot } from "@/lib/types";
import InteractiveCard, { FloatingElement } from "./InteractiveCard";

function getStatusBadge(status: string | null): { color: string; label: string; icon: string } {
  switch (status) {
    case "available":
      return { color: "bg-emerald-100 text-emerald-700", label: "Available", icon: "🟢" };
    case "en_route":
      return { color: "bg-blue-100 text-blue-700", label: "En Route", icon: "🔵" };
    case "delivering":
      return { color: "bg-cyan-100 text-cyan-700", label: "Delivering", icon: "🚿" };
    case "returning":
      return { color: "bg-amber-100 text-amber-700", label: "Returning", icon: "🔄" };
    case "maintenance":
      return { color: "bg-slate-100 text-slate-500", label: "Maintenance", icon: "🔧" };
    default:
      return { color: "bg-slate-100 text-slate-500", label: "Unknown", icon: "❓" };
  }
}

export default function TankerFleet() {
  const { user } = useAuth();
  const [tankersList, setTankersList] = useState<Tanker[]>([]);
  const [depotsList, setDepotsList] = useState<Depot[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tankersRes, depotsRes] = await Promise.all([
          fetch("/api/tankers"),
          fetch("/api/depots"),
        ]);
        const tankersData = await tankersRes.json();
        const depotsData = await depotsRes.json();
        setTankersList(Array.isArray(tankersData) ? tankersData : []);
        setDepotsList(Array.isArray(depotsData) ? depotsData : []);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    const iv = setInterval(fetchData, 20000);
    return () => clearInterval(iv);
  }, []);

  const filteredTankers = filterStatus === "all"
    ? tankersList
    : tankersList.filter((t) => t.status === filterStatus);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">🚛</div>
          <p className="text-slate-500">Loading fleet data...</p>
          <div className="mt-4 w-48 h-2 bg-slate-200 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 animate-shimmer rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <InteractiveCard
        className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden hover-shine"
        tiltIntensity={5}
        glowColor="rgba(139, 92, 246, 0.3)"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 animate-float" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2 animate-float" style={{ animationDelay: "1.5s" }} />
        <FloatingElement className="absolute top-10 right-20 text-4xl opacity-20" floatIntensity={25}>
          🚛
        </FloatingElement>
        <FloatingElement className="absolute bottom-10 right-40 text-3xl opacity-15" floatIntensity={20}>
          🏭
        </FloatingElement>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-medium">🛡️ Agent Portal</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 flex items-center gap-3">
            <span className="animate-bounce">🚛</span> Fleet Management
          </h2>
          <p className="text-purple-100 max-w-lg">
            Monitor all DropNet tankers in real-time. Track locations, availability, and daily trip counts
            for optimal fleet utilization across Nagpur.
          </p>
          <p className="text-purple-300 text-sm mt-2">
            👤 Logged in as: <strong>{user?.name}</strong>
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            <div className="bg-white/15 backdrop-blur rounded-lg px-4 py-2 text-sm hover:bg-white/25 transition-colors click-bounce">
              <span className="text-purple-200">Fleet Size: </span>
              <span className="font-semibold">{tankersList.length}</span>
            </div>
            <div className="bg-white/15 backdrop-blur rounded-lg px-4 py-2 text-sm hover:bg-white/25 transition-colors click-bounce">
              <span className="text-purple-200">Available: </span>
              <span className="font-semibold">
                {tankersList.filter((t) => t.status === "available").length}
              </span>
            </div>
            <div className="bg-white/15 backdrop-blur rounded-lg px-4 py-2 text-sm hover:bg-white/25 transition-colors click-bounce">
              <span className="text-purple-200">Trips Today: </span>
              <span className="font-semibold">
                {tankersList.reduce((sum, t) => sum + (t.tripsToday ?? 0), 0)}
              </span>
            </div>
          </div>
        </div>
      </InteractiveCard>

      {/* Water Depots */}
      <div className="glass-card rounded-2xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span className="animate-float">🏭</span> Water Depots
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {depotsList.map((depot, idx) => {
            const fillPct = depot.totalCapacityLiters
              ? Math.round(((depot.currentStockLiters ?? 0) / depot.totalCapacityLiters) * 100)
              : 0;
            return (
              <InteractiveCard
                key={depot.id}
                className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm animate-slide-up"
                tiltIntensity={8}
                glowColor="rgba(139, 92, 246, 0.3)"
                scaleOnHover={1.03}
              >
                <div style={{ animationDelay: `${idx * 100}ms` }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-xl hover:scale-110 transition-transform">
                      🏭
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-slate-800 truncate">{depot.name}</h4>
                      <p className="text-xs text-slate-500 truncate">{depot.address}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Water Stock</span>
                      <span className="font-medium">{fillPct}%</span>
                    </div>
                    <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          fillPct > 50 ? "bg-gradient-to-r from-purple-500 to-indigo-400" : fillPct > 25 ? "bg-gradient-to-r from-amber-500 to-yellow-400" : "bg-gradient-to-r from-red-500 to-orange-400"
                        }`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      {((depot.currentStockLiters ?? 0) / 1000).toFixed(0)}K / {((depot.totalCapacityLiters ?? 0) / 1000).toFixed(0)}K liters
                    </p>
                  </div>

                  <div className={`mt-3 text-xs font-medium flex items-center gap-1 ${depot.isActive ? "text-emerald-600" : "text-red-500"}`}>
                    <span className={depot.isActive ? "animate-pulse" : ""}>{depot.isActive ? "✅" : "❌"}</span>
                    {depot.isActive ? "Active" : "Inactive"}
                  </div>
                </div>
              </InteractiveCard>
            );
          })}
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: "All Tankers" },
          { id: "available", label: "🟢 Available" },
          { id: "en_route", label: "🔵 En Route" },
          { id: "delivering", label: "🚿 Delivering" },
          { id: "returning", label: "🔄 Returning" },
          { id: "maintenance", label: "🔧 Maintenance" },
        ].map((f, idx) => (
          <button
            key={f.id}
            onClick={() => setFilterStatus(f.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all click-bounce hover-lift animate-slide-up ${
              filterStatus === f.id
                ? "bg-purple-600 text-white shadow-md"
                : "bg-white text-slate-600 border border-slate-200 hover:border-purple-300"
            }`}
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Tanker Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTankers.map((tanker, idx) => {
          const badge = getStatusBadge(tanker.status);
          return (
            <InteractiveCard
              key={tanker.id}
              className="glass-card rounded-xl p-5 shadow-sm animate-slide-up"
              tiltIntensity={10}
              glowColor="rgba(139, 92, 246, 0.25)"
              scaleOnHover={1.03}
            >
              <div style={{ animationDelay: `${idx * 50}ms` }}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-2xl text-white shadow-md hover:scale-110 hover:shadow-lg transition-all">
                      🚛
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{tanker.vehicleNumber}</h4>
                      <p className="text-xs text-slate-500">{tanker.driverName}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${badge.color} hover:scale-110 transition-transform`}>
                    {badge.icon} {badge.label}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between group hover:bg-slate-50 p-1 rounded transition-colors">
                    <span className="text-slate-500">Capacity</span>
                    <span className="font-medium text-slate-700 group-hover:text-purple-600 transition-colors">
                      {(tanker.capacityLiters / 1000).toFixed(0)}K liters
                    </span>
                  </div>
                  <div className="flex justify-between group hover:bg-slate-50 p-1 rounded transition-colors">
                    <span className="text-slate-500">Trips Today</span>
                    <span className="font-medium text-slate-700 group-hover:text-purple-600 transition-colors">{tanker.tripsToday ?? 0}</span>
                  </div>
                  {tanker.driverPhone && (
                    <div className="flex justify-between group hover:bg-slate-50 p-1 rounded transition-colors">
                      <span className="text-slate-500">Phone</span>
                      <span className="font-medium text-slate-700 group-hover:text-purple-600 transition-colors">{tanker.driverPhone}</span>
                    </div>
                  )}
                  <div className="flex justify-between group hover:bg-slate-50 p-1 rounded transition-colors">
                    <span className="text-slate-500">Depot</span>
                    <span className="font-medium text-slate-700 text-right text-xs group-hover:text-purple-600 transition-colors">
                      {tanker.depotName ?? "N/A"}
                    </span>
                  </div>
                </div>

                {tanker.currentLat && tanker.currentLng && (
                  <div className="mt-3 pt-3 border-t border-slate-100 group hover:bg-purple-50 rounded-lg p-2 -m-2 transition-colors">
                    <p className="text-xs text-slate-400 group-hover:text-purple-600 transition-colors">
                      📍 {tanker.currentLat.toFixed(4)}, {tanker.currentLng.toFixed(4)}
                    </p>
                  </div>
                )}
              </div>
            </InteractiveCard>
          );
        })}
      </div>
    </div>
  );
}
