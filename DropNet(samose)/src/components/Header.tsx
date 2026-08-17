"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { MagneticButton } from "./InteractiveCard";

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const navRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isAgent = user?.role === "agent" || user?.role === "admin";

  // Define tabs based on user role
  const tabs = isAgent
    ? [
        { id: "dashboard", label: "Dashboard", icon: "📊" },
        { id: "map", label: "Live Map", icon: "🗺️" },
        { id: "dispatch", label: "Dispatch", icon: "🚛" },
        { id: "tankers", label: "Fleet", icon: "🚰" },
      ]
    : [
        { id: "dashboard", label: "Dashboard", icon: "📊" },
        { id: "map", label: "Live Map", icon: "🗺️" },
        { id: "flag", label: "Request Water", icon: "🚩" },
        { id: "requests", label: "My Requests", icon: "📋" },
      ];

  // Update indicator position
  useEffect(() => {
    const activeIndex = tabs.findIndex((t) => t.id === activeTab);
    const activeButton = tabRefs.current[activeIndex];
    if (activeButton && navRef.current) {
      const navRect = navRef.current.getBoundingClientRect();
      const buttonRect = activeButton.getBoundingClientRect();
      setIndicatorStyle({
        left: buttonRect.left - navRect.left,
        width: buttonRect.width,
      });
    }
  }, [activeTab, tabs]);

  // Close user menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 glass-card shadow-lg shadow-blue-100/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <MagneticButton className="flex items-center gap-3 p-2 rounded-xl" intensity={0.3}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-xl shadow-md hover:shadow-lg transition-shadow animate-float ${
              isAgent 
                ? "bg-gradient-to-br from-purple-500 to-indigo-600" 
                : "bg-gradient-to-br from-blue-500 to-cyan-400"
            }`}>
              💧
            </div>
            <div>
              <h1 className={`text-lg font-bold bg-clip-text text-transparent ${
                isAgent 
                  ? "bg-gradient-to-r from-purple-700 to-indigo-600" 
                  : "bg-gradient-to-r from-blue-700 to-cyan-600"
              }`}>
                DropNet
              </h1>
              <p className="text-[10px] text-slate-500 -mt-0.5 tracking-wide">
                {isAgent ? "AGENT DISPATCH PORTAL" : "WATER TANKER NETWORK"}
              </p>
            </div>
          </MagneticButton>

          {/* Desktop nav */}
          <nav ref={navRef} className="hidden md:flex items-center gap-1 relative">
            {/* Animated background indicator */}
            <div
              className={`absolute h-10 rounded-lg transition-all duration-300 ease-out shadow-md ${
                isAgent ? "bg-purple-600 shadow-purple-200" : "bg-blue-600 shadow-blue-200"
              }`}
              style={{
                left: indicatorStyle.left,
                width: indicatorStyle.width,
                opacity: indicatorStyle.width > 0 ? 1 : 0,
              }}
            />

            {tabs.map((tab, index) => (
              <button
                key={tab.id}
                ref={(el) => { tabRefs.current[index] = el; }}
                onClick={() => onTabChange(tab.id)}
                onMouseEnter={() => setHoverIndex(index)}
                onMouseLeave={() => setHoverIndex(null)}
                className={`relative z-10 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 click-bounce ${
                  activeTab === tab.id
                    ? "text-white"
                    : isAgent 
                      ? "text-slate-600 hover:text-purple-700"
                      : "text-slate-600 hover:text-blue-700"
                }`}
              >
                <span
                  className={`transition-transform duration-200 ${
                    hoverIndex === index ? "scale-125" : "scale-100"
                  }`}
                >
                  {tab.icon}
                </span>
                <span className="relative">
                  {tab.label}
                  {activeTab !== tab.id && (
                    <span
                      className={`absolute bottom-0 left-0 h-0.5 transition-all duration-300 ${
                        isAgent ? "bg-purple-500" : "bg-blue-500"
                      } ${hoverIndex === index ? "w-full" : "w-0"}`}
                    />
                  )}
                </span>
              </button>
            ))}
          </nav>

          {/* User menu */}
          <div className="flex items-center gap-3">
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all click-bounce ${
                  userMenuOpen 
                    ? isAgent ? "bg-purple-100" : "bg-blue-100"
                    : "hover:bg-slate-100"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                  isAgent 
                    ? "bg-gradient-to-br from-purple-500 to-indigo-600" 
                    : "bg-gradient-to-br from-blue-500 to-cyan-400"
                }`}>
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-slate-700 leading-tight">{user?.name}</p>
                  <p className={`text-xs leading-tight ${isAgent ? "text-purple-600" : "text-cyan-600"}`}>
                    {isAgent ? "🛡️ Agent" : "👤 Resident"}
                  </p>
                </div>
                <svg
                  className={`w-4 h-4 text-slate-400 transition-transform ${userMenuOpen ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 animate-slide-up z-50">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-medium text-slate-800">{user?.name}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors click-bounce"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="md:hidden pb-4 pt-2">
            {tabs.map((tab, index) => (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setMobileOpen(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all flex items-center gap-3 animate-slide-up hover-lift ${
                  activeTab === tab.id
                    ? isAgent ? "bg-purple-600 text-white" : "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-blue-50"
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <span className="text-lg">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
