"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { WaterRequest } from "@/lib/types";
import InteractiveCard from "./InteractiveCard";

function getStatusInfo(status: string | null) {
  switch (status) {
    case "pending":
      return { color: "bg-yellow-100 text-yellow-700 border-yellow-200", icon: "⏳", label: "Pending", description: "Waiting for tanker assignment" };
    case "assigned":
      return { color: "bg-blue-100 text-blue-700 border-blue-200", icon: "✅", label: "Tanker Assigned", description: "A tanker has been assigned to your request" };
    case "in_transit":
      return { color: "bg-cyan-100 text-cyan-700 border-cyan-200", icon: "🚛", label: "On the Way", description: "Tanker is heading to your location" };
    case "delivered":
      return { color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: "💧", label: "Delivered", description: "Water has been delivered successfully" };
    case "cancelled":
      return { color: "bg-slate-100 text-slate-500 border-slate-200", icon: "❌", label: "Cancelled", description: "This request was cancelled" };
    default:
      return { color: "bg-slate-100 text-slate-700 border-slate-200", icon: "❓", label: "Unknown", description: "" };
  }
}

function getTankerStatusInfo(status: string | null) {
  switch (status) {
    case "available":
      return { color: "text-emerald-600", icon: "🟢", label: "Ready" };
    case "en_route":
      return { color: "text-blue-600", icon: "🔵", label: "En Route to You" };
    case "delivering":
      return { color: "text-cyan-600", icon: "🚿", label: "Delivering Water" };
    case "returning":
      return { color: "text-amber-600", icon: "🔄", label: "Returning" };
    default:
      return { color: "text-slate-500", icon: "⚪", label: status || "Unknown" };
  }
}

export default function UserRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<WaterRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      const res = await fetch("/api/requests/my");
      if (!res.ok) {
        if (res.status === 401) {
          setError("Please log in to view your requests");
          return;
        }
        throw new Error("Failed to fetch requests");
      }
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error("Error fetching requests:", err);
      setError("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRequests();
      const iv = setInterval(fetchRequests, 10000); // Refresh every 10 seconds
      return () => clearInterval(iv);
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">📋</div>
          <p className="text-slate-500">Loading your requests...</p>
          <div className="mt-4 w-48 h-2 bg-slate-200 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 animate-shimmer rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="text-center py-16 glass-card rounded-2xl">
          <div className="text-5xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">Error</h3>
          <p className="text-slate-500 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <InteractiveCard
        className="bg-gradient-to-br from-cyan-600 to-blue-700 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden"
        tiltIntensity={5}
        glowColor="rgba(6, 182, 212, 0.3)"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 animate-float" />
        <div className="relative">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 flex items-center gap-3">
            <span className="animate-bounce">📋</span> My Water Requests
          </h2>
          <p className="text-cyan-100">
            Track all your water tanker requests in real-time. You&apos;ll see live updates when a tanker is dispatched and on its way.
          </p>
          <div className="mt-4 flex items-center gap-2 text-cyan-200 text-sm">
            <span className="animate-pulse">🔄</span> Auto-refreshing every 10 seconds
          </div>
        </div>
      </InteractiveCard>

      {/* Requests list */}
      {requests.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl animate-fade-in">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No Requests Yet</h3>
          <p className="text-slate-500 text-sm mb-4">
            You haven&apos;t submitted any water requests yet.
          </p>
          <p className="text-slate-400 text-xs">
            Go to &quot;Request Water&quot; tab to report your tank level and request a tanker.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req, idx) => {
            const status = getStatusInfo(req.status);
            const tankerStatus = getTankerStatusInfo(req.tankerStatus);
            const isActive = req.status !== "delivered" && req.status !== "cancelled";
            
            return (
              <InteractiveCard
                key={req.id}
                className={`glass-card rounded-xl p-5 shadow-sm animate-slide-up ${
                  isActive ? "border-l-4 border-l-cyan-500" : ""
                }`}
                tiltIntensity={4}
                glowColor="rgba(6, 182, 212, 0.2)"
              >
                <div style={{ animationDelay: `${idx * 50}ms` }}>
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-slate-800">{req.tankName}</h4>
                      <p className="text-sm text-slate-500">{req.tankAddress}</p>
                    </div>
                    <span className={`text-xs px-3 py-1.5 rounded-full font-medium border ${status.color}`}>
                      {status.icon} {status.label}
                    </span>
                  </div>

                  {/* Status Description */}
                  <p className="text-sm text-slate-600 mb-3 bg-slate-50 rounded-lg p-2">
                    {status.description}
                  </p>

                  {/* Request Info */}
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 mb-3">
                    <span>💧 Reported Level: <strong>{req.reportedLevelPercent}%</strong></span>
                    <span>📅 {new Date(req.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}</span>
                    <span className={`px-2 py-0.5 rounded ${
                      req.priority === "critical" ? "bg-red-100 text-red-700" :
                      req.priority === "high" ? "bg-orange-100 text-orange-700" :
                      req.priority === "medium" ? "bg-amber-100 text-amber-700" :
                      "bg-green-100 text-green-700"
                    }`}>
                      Priority: {req.priority?.toUpperCase()}
                    </span>
                  </div>

                  {/* Tanker Info - Show when assigned */}
                  {req.tankerVehicle && (
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100 mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-semibold text-blue-800 flex items-center gap-2">
                          🚛 Assigned Tanker
                        </h5>
                        <span className={`text-xs font-medium ${tankerStatus.color}`}>
                          {tankerStatus.icon} {tankerStatus.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-slate-500">Vehicle:</span>
                          <p className="font-medium text-slate-800">{req.tankerVehicle}</p>
                        </div>
                        <div>
                          <span className="text-slate-500">Driver:</span>
                          <p className="font-medium text-slate-800">{req.tankerDriver}</p>
                        </div>
                        {req.tankerPhone && (
                          <div>
                            <span className="text-slate-500">Contact:</span>
                            <p className="font-medium text-slate-800">
                              <a href={`tel:${req.tankerPhone}`} className="text-blue-600 hover:underline">
                                📞 {req.tankerPhone}
                              </a>
                            </p>
                          </div>
                        )}
                        {req.tankerCapacity && (
                          <div>
                            <span className="text-slate-500">Capacity:</span>
                            <p className="font-medium text-slate-800">{(req.tankerCapacity / 1000).toFixed(0)}K Liters</p>
                          </div>
                        )}
                      </div>
                      
                      {/* Live location indicator for in-transit */}
                      {(req.status === "in_transit" || req.tankerStatus === "delivering") && req.tankerLat && req.tankerLng && (
                        <div className="mt-3 pt-3 border-t border-blue-200 flex items-center gap-2 text-xs text-blue-600">
                          <span className="animate-pulse">📍</span>
                          <span>Live Location: {req.tankerLat.toFixed(4)}, {req.tankerLng.toFixed(4)}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Progress Steps */}
                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs mb-2">
                      {["pending", "assigned", "in_transit", "delivered"].map((step, i) => {
                        const steps = ["pending", "assigned", "in_transit", "delivered"];
                        const currentIdx = steps.indexOf(req.status || "pending");
                        const isCompleted = i <= currentIdx;
                        const isCurrent = i === currentIdx;
                        const isCancelled = req.status === "cancelled";
                        
                        return (
                          <div key={step} className="flex items-center">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                                isCancelled
                                  ? "bg-slate-200 text-slate-400"
                                  : isCompleted
                                    ? "bg-gradient-to-br from-cyan-500 to-blue-500 text-white shadow-md"
                                    : "bg-slate-100 text-slate-400"
                              } ${isCurrent && !isCancelled ? "ring-4 ring-cyan-100 scale-110" : ""}`}
                            >
                              {isCompleted ? (
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              ) : i + 1}
                            </div>
                            {i < 3 && (
                              <div
                                className={`w-full h-1.5 mx-1 rounded-full transition-all ${
                                  i < currentIdx && !isCancelled
                                    ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                                    : "bg-slate-200"
                                }`}
                                style={{ width: "2.5rem" }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 px-1">
                      <span>Submitted</span>
                      <span>Assigned</span>
                      <span>En Route</span>
                      <span>Delivered</span>
                    </div>
                  </div>

                  {/* Delivery completion info */}
                  {req.status === "delivered" && req.resolvedAt && (
                    <div className="mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-100 text-sm text-emerald-700">
                      ✅ Delivered on {new Date(req.resolvedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  )}
                </div>
              </InteractiveCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
