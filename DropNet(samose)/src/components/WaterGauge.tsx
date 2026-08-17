"use client";

interface WaterGaugeProps {
  percent: number;
  size?: "sm" | "md" | "lg";
  label?: string;
  showLabel?: boolean;
}

function getColor(pct: number): string {
  if (pct <= 10) return "from-red-500 to-red-400";
  if (pct <= 25) return "from-orange-500 to-orange-400";
  if (pct <= 50) return "from-amber-500 to-yellow-400";
  if (pct <= 75) return "from-blue-400 to-cyan-400";
  return "from-blue-500 to-cyan-400";
}

function getTextColor(pct: number): string {
  if (pct <= 10) return "text-red-600";
  if (pct <= 25) return "text-orange-600";
  if (pct <= 50) return "text-amber-600";
  return "text-blue-600";
}

export default function WaterGauge({ percent, size = "md", label, showLabel = true }: WaterGaugeProps) {
  const dims = { sm: "w-12 h-16", md: "w-16 h-24", lg: "w-20 h-32" };
  const textSize = { sm: "text-xs", md: "text-sm", lg: "text-lg" };

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`${dims[size]} relative rounded-lg border-2 border-slate-200 bg-slate-50 overflow-hidden`}
      >
        {/* Water fill */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${getColor(percent)} transition-all duration-1000 ease-out`}
          style={{ height: `${Math.max(percent, 3)}%` }}
        >
          {/* Wave effect at top */}
          <div className="absolute top-0 left-0 right-0 h-2">
            <svg
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
              className="w-full h-full"
              style={{ transform: "translateY(-50%)" }}
            >
              <path
                d="M0 5 Q25 0 50 5 Q75 10 100 5 L100 10 L0 10 Z"
                fill="currentColor"
                className="text-white/20"
              />
            </svg>
          </div>
        </div>

        {/* Percentage text */}
        <div className={`absolute inset-0 flex items-center justify-center ${textSize[size]} font-bold ${getTextColor(percent)}`}>
          {percent}%
        </div>

        {/* Critical pulse */}
        {percent <= 10 && (
          <div className="absolute inset-0 rounded-lg border-2 border-red-400 pulse-critical opacity-50" />
        )}
      </div>
      {showLabel && label && (
        <span className="text-xs text-slate-500 text-center max-w-16 truncate">{label}</span>
      )}
    </div>
  );
}
