"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { WaterRequest } from "@/lib/types";
import InteractiveCard, { RippleButton, MagneticButton } from "./InteractiveCard";

function getPriorityColor(priority: string | null): string {
  switch (priority) {
    case "critical": return "bg-red-100 text-red-700 border-red-200";
    case "high": return "bg-orange-100 text-orange-700 border-orange-200";
    case "medium": return "bg-amber-100 text-amber-700 border-amber-200";
    case "low": return "bg-green-100 text-green-700 border-green-200";
    default: return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function getStatusColor(status: string | null): string {
  switch (status) {
    case "pending": return "bg-yellow-100 text-yellow-700";
    case "assigned": return "bg-purple-100 text-purple-700";
    case "in_transit": return "bg-cyan-100 text-cyan-700";
    case "delivered": return "bg-emerald-100 text-emerald-700";
    case "cancelled": return "bg-slate-100 text-slate-500";
    default: return "bg-slate-100 text-slate-700";
  }
}

function getStatusIcon(status: string | null): string {
  switch (status) {
    case "pending": return "⏳";
    case "assigned": return "✅";
    case "in_transit": return "🚛";
    case "delivered": return "💧";
    case "cancelled": return "❌";
    default: return "❓";
  }
}

function getTankerStatusBadge(status: string | null) {
  switch (status) {
    case "available": return { color: "bg-emerald-100 text-emerald-700", label: "Available" };
    case "en_route": return { color: "bg-blue-100 text-blue-700", label: "En Route" };
    case "delivering": return { color: "bg-cyan-100 text-cyan-700", label: "Delivering" };
    case "returning": return { color: "bg-amber-100 text-amber-700", label: "Returning" };
    default: return { color: "bg-slate-100 text-slate-500", label: status || "Unknown" };
  }
}

export default function DispatchPanel() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<WaterRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [dispatching, setDispatching] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const fetchRequests = async () => {
    try {
      const res = await fetch("/api/requests");
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    const iv = setInterval(fetchRequests, 10000);
    return () => clearInterval(iv);
  }, []);

  const handleDispatch = async (requestId: string) => {
    setDispatching(requestId);
    setMessage(null);
    try {
      const res = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({
          type: "success",
          text: `🚛 Tanker ${data.tanker.vehicleNumber} dispatched! Driver: ${data.tanker.driverName} | Distance: ${data.estimatedDistanceKm ?? "—"} km`,
        });
        fetchRequests();
      } else {
        setMessage({ type: "error", text: data.error || "Dispatch failed" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setDispatching(null);
    }
  };

  const handleStatusUpdate = async (requestId: string, newStatus: string) => {
    setUpdatingStatus(requestId);
    setMessage(null);
    try {
      const res = await fetch(`/api/requests/${requestId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({
          type: "success",
          text: `✅ Request status updated to "${newStatus.replace("_", " ").toUpperCase()}"`,
        });
        fetchRequests();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to update status" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error." });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleOptimizeAll = async () => {
    setOptimizing(true);
    setMessage(null);
    try {
      const res = await fetch("/api/dispatch", { method: "PUT" });
      const data = await res.json();
      if (res.ok) {
        setMessage({
          type: "success",
          text: `⚡ Optimization complete! ${data.assignedCount} of ${data.totalPending} requests assigned to nearest tankers.`,
        });
        fetchRequests();
      } else {
        setMessage({ type: "error", text: data.error || "Optimization failed" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error." });
    } finally {
      setOptimizing(false);
    }
  };

  const filteredRequests = filterStatus === "all"
    ? requests
    : requests.filter((r) => r.status === filterStatus);

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const assignedCount = requests.filter((r) => r.status === "assigned").length;
  const inTransitCount = requests.filter((r) => r.status === "in_transit").length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">🚛</div>
          <p className="text-slate-500">Loading dispatch queue...</p>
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
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-white/20 px-2 py-0.5 rounded text-xs font-medium">🛡️ Agent Portal</span>
              <span className="bg-purple-500/30 px-2 py-0.5 rounded text-xs">Auto-refresh: 10s</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2 flex items-center gap-3">
              <span className="animate-bounce">🚛</span> Dispatch Center
            </h2>
            <p className="text-purple-200 max-w-lg">
              Manage water delivery requests. Dispatch tankers, track progress, and mark deliveries complete.
            </p>
            <p className="text-purple-300 text-sm mt-2">
              👤 Agent: <strong>{user?.name}</strong>
            </p>
            
            {/* Quick Stats */}
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="bg-yellow-500/30 px-3 py-1 rounded-full text-xs">⏳ {pendingCount} Pending</span>
              <span className="bg-blue-500/30 px-3 py-1 rounded-full text-xs">✅ {assignedCount} Assigned</span>
              <span className="bg-cyan-500/30 px-3 py-1 rounded-full text-xs">🚛 {inTransitCount} In Transit</span>
            </div>
          </div>
          
          {pendingCount > 0 && (
            <MagneticButton
              onClick={handleOptimizeAll}
              disabled={optimizing}
              className="shrink-0 px-6 py-3 bg-white text-purple-700 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2 hover-glow"
              intensity={0.3}
            >
              {optimizing ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Optimizing...
                </>
              ) : (
                <>⚡ Auto-Dispatch All ({pendingCount})</>
              )}
            </MagneticButton>
          )}
        </div>
      </InteractiveCard>

      {/* Messages */}
      {message && (
        <div
          className={`p-4 rounded-xl text-sm animate-slide-up ${
            message.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: "All", count: requests.length },
          { id: "pending", label: "⏳ Pending", count: pendingCount },
          { id: "assigned", label: "✅ Assigned", count: assignedCount },
          { id: "in_transit", label: "🚛 In Transit", count: inTransitCount },
          { id: "delivered", label: "💧 Delivered", count: requests.filter((r) => r.status === "delivered").length },
        ].map((f, idx) => (
          <button
            key={f.id}
            onClick={() => setFilterStatus(f.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 click-bounce hover-lift animate-slide-up ${
              filterStatus === f.id
                ? "bg-purple-600 text-white shadow-md"
                : "bg-white text-slate-600 border border-slate-200 hover:border-purple-300"
            }`}
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            {f.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${filterStatus === f.id ? "bg-white/20" : "bg-slate-100"}`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Request list */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="text-center py-12 glass-card rounded-2xl animate-fade-in">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-slate-500">No requests found for this filter.</p>
          </div>
        ) : (
          filteredRequests.map((req, idx) => {
            const tankerStatusBadge = getTankerStatusBadge(req.tankerStatus);
            
            return (
              <InteractiveCard
                key={req.id}
                className={`glass-card rounded-xl p-5 shadow-sm animate-slide-up ${
                  req.status === "pending" ? "border-l-4 border-l-yellow-500" :
                  req.status === "assigned" ? "border-l-4 border-l-purple-500" :
                  req.status === "in_transit" ? "border-l-4 border-l-cyan-500" : ""
                }`}
                tiltIntensity={4}
                glowColor="rgba(139, 92, 246, 0.2)"
                scaleOnHover={1.01}
              >
                <div style={{ animationDelay: `${idx * 50}ms` }}>
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${getPriorityColor(req.priority)}`}>
                        {(req.priority ?? "medium").toUpperCase()}
                      </span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusColor(req.status)}`}>
                        {getStatusIcon(req.status)} {(req.status ?? "pending").replace("_", " ").toUpperCase()}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {new Date(req.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {/* Tank Info */}
                  <h4 className="font-semibold text-slate-800 mb-1">{req.tankName ?? "Unknown Tank"}</h4>
                  <p className="text-sm text-slate-500 mb-2">{req.tankAddress}</p>

                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 mb-3">
                    <span>👤 {req.reportedBy}</span>
                    {req.phone && <span>📱 {req.phone}</span>}
                    <span>💧 Level: {req.reportedLevelPercent}%</span>
                  </div>

                  {req.notes && (
                    <p className="text-xs text-slate-400 italic bg-slate-50 rounded-lg p-2 mb-3">
                      📝 {req.notes}
                    </p>
                  )}

                  {/* Assigned Tanker Info */}
                  {req.tankerVehicle && (
                    <div className="p-3 bg-purple-50 rounded-lg border border-purple-100 mb-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-semibold text-purple-800">
                          🚛 {req.tankerVehicle}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${tankerStatusBadge.color}`}>
                          {tankerStatusBadge.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-purple-600">
                        <span>👤 {req.tankerDriver}</span>
                        {req.tankerPhone && <span>📞 {req.tankerPhone}</span>}
                        {req.tankerLat && req.tankerLng && (
                          <span className="text-purple-500">
                            📍 {req.tankerLat.toFixed(4)}, {req.tankerLng.toFixed(4)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                    {req.status === "pending" && (
                      <RippleButton
                        onClick={() => handleDispatch(req.id)}
                        disabled={dispatching === req.id}
                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
                      >
                        {dispatching === req.id ? (
                          <>
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Dispatching...
                          </>
                        ) : (
                          <>🚛 Dispatch Tanker</>
                        )}
                      </RippleButton>
                    )}

                    {req.status === "assigned" && (
                      <RippleButton
                        onClick={() => handleStatusUpdate(req.id, "in_transit")}
                        disabled={updatingStatus === req.id}
                        className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
                      >
                        {updatingStatus === req.id ? "Updating..." : "🚛 Mark In Transit"}
                      </RippleButton>
                    )}

                    {req.status === "in_transit" && (
                      <RippleButton
                        onClick={() => handleStatusUpdate(req.id, "delivered")}
                        disabled={updatingStatus === req.id}
                        className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-lg font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
                      >
                        {updatingStatus === req.id ? "Updating..." : "💧 Mark Delivered"}
                      </RippleButton>
                    )}

                    {(req.status === "pending" || req.status === "assigned") && (
                      <button
                        onClick={() => handleStatusUpdate(req.id, "cancelled")}
                        disabled={updatingStatus === req.id}
                        className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-medium text-sm hover:bg-slate-200 transition-all disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </InteractiveCard>
            );
          })
        )}
      </div>
    </div>
  );
}
