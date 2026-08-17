"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { CommunityTank, Tanker, Depot } from "@/lib/types";

const NAGPUR_CENTER = { lat: 21.1458, lng: 79.0882 };

function getLevelColor(level: string | null): string {
  switch (level) {
    case "critical": return "#dc2626";
    case "empty": return "#ef4444";
    case "quarter": return "#f59e0b";
    case "half": return "#eab308";
    case "three_quarter": return "#3b82f6";
    case "full": return "#10b981";
    default: return "#6b7280";
  }
}

function getLevelLabel(level: string | null): string {
  switch (level) {
    case "critical": return "CRITICAL";
    case "empty": return "EMPTY";
    case "quarter": return "25%";
    case "half": return "50%";
    case "three_quarter": return "75%";
    case "full": return "FULL";
    default: return "Unknown";
  }
}

function getTankerIcon(status: string | null): string {
  switch (status) {
    case "available": return "🟢";
    case "en_route": return "🔵";
    case "delivering": return "🚿";
    case "returning": return "🔄";
    case "maintenance": return "🔧";
    default: return "⚪";
  }
}

export default function MapView() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);

  const [tanks, setTanks] = useState<CommunityTank[]>([]);
  const [tankersList, setTankersList] = useState<Tanker[]>([]);
  const [depotsList, setDepotsList] = useState<Depot[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [mapLoaded, setMapLoaded] = useState(false);
  const [apiLoaded, setApiLoaded] = useState(false);
  const [showTankers, setShowTankers] = useState(true);
  const [showDepots, setShowDepots] = useState(true);

  const apiKey = typeof window !== "undefined"
    ? (document.querySelector("meta[name='gmap-key']")?.getAttribute("content") || "")
    : "";

  // Fetch data
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [tanksRes, tankersRes, depotsRes] = await Promise.all([
          fetch("/api/tanks"),
          fetch("/api/tankers"),
          fetch("/api/depots"),
        ]);
        const tanksData = await tanksRes.json();
        const tankersData = await tankersRes.json();
        const depotsData = await depotsRes.json();
        setTanks(Array.isArray(tanksData) ? tanksData : []);
        setTankersList(Array.isArray(tankersData) ? tankersData : []);
        setDepotsList(Array.isArray(depotsData) ? depotsData : []);
      } catch (err) {
        console.error("Map data fetch error:", err);
      }
    };
    fetchAll();
    const iv = setInterval(fetchAll, 30000);
    return () => clearInterval(iv);
  }, []);

  // Load Google Maps script
  useEffect(() => {
    if (apiLoaded) return;
    if (typeof google !== "undefined" && google.maps) {
      setApiLoaded(true);
      return;
    }
    // Use a global callback approach
    const callbackName = "__initGoogleMaps";
    (window as unknown as Record<string, unknown>)[callbackName] = () => {
      setApiLoaded(true);
    };

    const existingScript = document.querySelector("script[src*='maps.googleapis.com']");
    if (existingScript) {
      // Already loading
      const check = setInterval(() => {
        if (typeof google !== "undefined" && google.maps) {
          setApiLoaded(true);
          clearInterval(check);
        }
      }, 200);
      return () => clearInterval(check);
    }

    const script = document.createElement("script");
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=marker&callback=${callbackName}`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);

    return () => {
      delete (window as unknown as Record<string, unknown>)[callbackName];
    };
  }, [apiLoaded]);

  // Init map
  useEffect(() => {
    if (!apiLoaded || !mapRef.current || mapInstanceRef.current) return;

    const mapId = "jalseva-map-" + Date.now();

    const map = new google.maps.Map(mapRef.current, {
      center: NAGPUR_CENTER,
      zoom: 12,
      mapId,
      disableDefaultUI: false,
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      styles: [
        { featureType: "water", elementType: "geometry.fill", stylers: [{ color: "#a3ccff" }] },
        { featureType: "landscape", elementType: "geometry.fill", stylers: [{ color: "#f0f4f8" }] },
      ],
    });

    mapInstanceRef.current = map;
    infoWindowRef.current = new google.maps.InfoWindow();
    setMapLoaded(true);
  }, [apiLoaded]);

  // Update markers
  const updateMarkers = useCallback(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;

    // Clear existing
    markersRef.current.forEach((m) => (m.map = null));
    markersRef.current = [];

    const map = mapInstanceRef.current;
    const iw = infoWindowRef.current;

    // Filter tanks
    const filteredTanks = filter === "all"
      ? tanks
      : tanks.filter((t) => t.currentLevel === filter);

    // Tank markers
    filteredTanks.forEach((tank) => {
      const el = document.createElement("div");
      el.style.cssText = `
        width: 36px; height: 36px; border-radius: 50%;
        background: ${getLevelColor(tank.currentLevel)};
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex; align-items: center; justify-content: center;
        color: white; font-size: 14px; cursor: pointer;
        transition: transform 0.2s;
      `;
      el.innerHTML = "💧";
      el.onmouseenter = () => { el.style.transform = "scale(1.3)"; };
      el.onmouseleave = () => { el.style.transform = "scale(1)"; };

      // Add pulse for critical
      if (tank.currentLevel === "critical" || tank.currentLevel === "empty") {
        const pulse = document.createElement("div");
        pulse.style.cssText = `
          position: absolute; width: 36px; height: 36px; border-radius: 50%;
          border: 2px solid ${getLevelColor(tank.currentLevel)};
          animation: pulse-ring 1.5s infinite;
        `;
        const wrapper = document.createElement("div");
        wrapper.style.position = "relative";
        wrapper.appendChild(pulse);
        wrapper.appendChild(el);

        try {
          const marker = new google.maps.marker.AdvancedMarkerElement({
            position: { lat: tank.lat, lng: tank.lng },
            map,
            content: wrapper,
            title: tank.name,
          });

          marker.addListener("click", () => {
            if (iw) {
              iw.setContent(`
                <div style="padding:8px;min-width:200px;font-family:system-ui;">
                  <h3 style="font-weight:700;font-size:14px;margin:0 0 4px 0;">${tank.name}</h3>
                  <p style="color:#666;font-size:12px;margin:0 0 8px 0;">${tank.address}</p>
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                    <div style="width:60px;height:20px;background:#e5e7eb;border-radius:10px;overflow:hidden;">
                      <div style="width:${tank.currentLevelPercent ?? 0}%;height:100%;background:${getLevelColor(tank.currentLevel)};border-radius:10px;"></div>
                    </div>
                    <span style="font-weight:600;color:${getLevelColor(tank.currentLevel)}">${getLevelLabel(tank.currentLevel)}</span>
                  </div>
                  <p style="font-size:12px;color:#666;margin:0;">👨‍👩‍👧‍👦 ${tank.householdsServed} families • ${(tank.capacityLiters / 1000).toFixed(0)}K L capacity</p>
                  <p style="font-size:11px;color:#999;margin:4px 0 0 0;">Ward: ${tank.wardName ?? "N/A"} (Zone ${tank.zoneNumber ?? "—"})</p>
                </div>
              `);
              iw.open(map, marker);
            }
          });

          markersRef.current.push(marker);
        } catch {
          // AdvancedMarkerElement not available, use fallback
        }
      } else {
        try {
          const marker = new google.maps.marker.AdvancedMarkerElement({
            position: { lat: tank.lat, lng: tank.lng },
            map,
            content: el,
            title: tank.name,
          });

          marker.addListener("click", () => {
            if (iw) {
              iw.setContent(`
                <div style="padding:8px;min-width:200px;font-family:system-ui;">
                  <h3 style="font-weight:700;font-size:14px;margin:0 0 4px 0;">${tank.name}</h3>
                  <p style="color:#666;font-size:12px;margin:0 0 8px 0;">${tank.address}</p>
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                    <div style="width:60px;height:20px;background:#e5e7eb;border-radius:10px;overflow:hidden;">
                      <div style="width:${tank.currentLevelPercent ?? 0}%;height:100%;background:${getLevelColor(tank.currentLevel)};border-radius:10px;"></div>
                    </div>
                    <span style="font-weight:600;color:${getLevelColor(tank.currentLevel)}">${getLevelLabel(tank.currentLevel)}</span>
                  </div>
                  <p style="font-size:12px;color:#666;margin:0;">👨‍👩‍👧‍👦 ${tank.householdsServed} families • ${(tank.capacityLiters / 1000).toFixed(0)}K L capacity</p>
                  <p style="font-size:11px;color:#999;margin:4px 0 0 0;">Ward: ${tank.wardName ?? "N/A"} (Zone ${tank.zoneNumber ?? "—"})</p>
                </div>
              `);
              iw.open(map, marker);
            }
          });

          markersRef.current.push(marker);
        } catch {
          // fallback
        }
      }
    });

    // Tanker markers
    if (showTankers) {
      tankersList.forEach((tanker) => {
        if (!tanker.currentLat || !tanker.currentLng) return;
        const el = document.createElement("div");
        el.style.cssText = `
          width: 32px; height: 32px; border-radius: 8px;
          background: white; border: 2px solid #3b82f6;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          display: flex; align-items: center; justify-content: center;
          font-size: 16px; cursor: pointer;
        `;
        el.textContent = "🚛";

        try {
          const marker = new google.maps.marker.AdvancedMarkerElement({
            position: { lat: tanker.currentLat, lng: tanker.currentLng },
            map,
            content: el,
            title: tanker.vehicleNumber,
          });

          marker.addListener("click", () => {
            if (iw) {
              iw.setContent(`
                <div style="padding:8px;min-width:180px;font-family:system-ui;">
                  <h3 style="font-weight:700;font-size:14px;margin:0 0 4px 0;">🚛 ${tanker.vehicleNumber}</h3>
                  <p style="font-size:12px;color:#666;margin:0 0 4px 0;">Driver: ${tanker.driverName}</p>
                  <p style="font-size:12px;margin:0 0 4px 0;">${getTankerIcon(tanker.status)} Status: <strong>${tanker.status}</strong></p>
                  <p style="font-size:12px;color:#666;margin:0;">Capacity: ${(tanker.capacityLiters / 1000).toFixed(0)}K L • Trips today: ${tanker.tripsToday}</p>
                  <p style="font-size:11px;color:#999;margin:4px 0 0 0;">Depot: ${tanker.depotName ?? "N/A"}</p>
                </div>
              `);
              iw.open(map, marker);
            }
          });

          markersRef.current.push(marker);
        } catch {
          // fallback
        }
      });
    }

    // Depot markers
    if (showDepots) {
      depotsList.forEach((depot) => {
        const el = document.createElement("div");
        el.style.cssText = `
          width: 40px; height: 40px; border-radius: 12px;
          background: linear-gradient(135deg, #1d4ed8, #2563eb);
          border: 3px solid white;
          box-shadow: 0 2px 10px rgba(0,0,0,0.3);
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; cursor: pointer;
        `;
        el.textContent = "🏭";

        try {
          const marker = new google.maps.marker.AdvancedMarkerElement({
            position: { lat: depot.lat, lng: depot.lng },
            map,
            content: el,
            title: depot.name,
          });

          marker.addListener("click", () => {
            if (iw) {
              iw.setContent(`
                <div style="padding:8px;min-width:200px;font-family:system-ui;">
                  <h3 style="font-weight:700;font-size:14px;margin:0 0 4px 0;">🏭 ${depot.name}</h3>
                  <p style="font-size:12px;color:#666;margin:0 0 8px 0;">${depot.address}</p>
                  <p style="font-size:12px;margin:0;">Stock: ${((depot.currentStockLiters ?? 0) / 1000).toFixed(0)}K / ${((depot.totalCapacityLiters ?? 0) / 1000).toFixed(0)}K liters</p>
                  <p style="font-size:12px;color:${depot.isActive ? '#10b981' : '#ef4444'};margin:4px 0 0 0;">${depot.isActive ? '✅ Active' : '❌ Inactive'}</p>
                </div>
              `);
              iw.open(map, marker);
            }
          });

          markersRef.current.push(marker);
        } catch {
          // fallback
        }
      });
    }
  }, [tanks, tankersList, depotsList, filter, mapLoaded, showTankers, showDepots]);

  useEffect(() => {
    updateMarkers();
  }, [updateMarkers]);

  const levelFilters = [
    { id: "all", label: "All Tanks", color: "bg-slate-500" },
    { id: "critical", label: "Critical", color: "bg-red-600" },
    { id: "empty", label: "Empty", color: "bg-red-400" },
    { id: "quarter", label: "Quarter", color: "bg-orange-500" },
    { id: "half", label: "Half", color: "bg-amber-500" },
    { id: "three_quarter", label: "¾ Full", color: "bg-blue-400" },
    { id: "full", label: "Full", color: "bg-emerald-500" },
  ];

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="glass-card rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="text-sm font-semibold text-slate-700">Filter by Level:</span>
          {levelFilters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                filter === f.id
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-blue-300"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${f.color}`} />
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showTankers}
              onChange={(e) => setShowTankers(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600"
            />
            🚛 Show Tankers
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showDepots}
              onChange={(e) => setShowDepots(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600"
            />
            🏭 Show Depots
          </label>
          <div className="flex items-center gap-4 ml-auto text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> Critical/Empty
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Low
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> Good
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Full
            </span>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200">
        <div ref={mapRef} className="w-full h-[600px] bg-slate-200">
          {!apiLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
              <div className="text-center">
                <div className="text-5xl mb-4">🗺️</div>
                <p className="text-slate-500 text-sm">Loading Google Maps...</p>
                <p className="text-slate-400 text-xs mt-1">
                  {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
                    ? "Connecting..."
                    : "API key not configured — add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Floating stats */}
        <div className="absolute top-4 right-4 glass-card rounded-xl p-3 shadow-lg max-w-[200px]">
          <p className="text-xs font-semibold text-slate-700 mb-2">📍 Map Summary</p>
          <div className="space-y-1 text-xs text-slate-600">
            <p>💧 {tanks.length} Community Tanks</p>
            <p>🚛 {tankersList.length} Tankers</p>
            <p>🏭 {depotsList.length} Water Depots</p>
            <p className="text-red-600 font-medium">
              🚨 {tanks.filter((t) => t.currentLevel === "critical" || t.currentLevel === "empty").length} Need Water
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
