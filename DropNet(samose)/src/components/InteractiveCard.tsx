"use client";

import { useRef, useState, useEffect, ReactNode } from "react";

interface InteractiveCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  tiltIntensity?: number;
  scaleOnHover?: number;
}

export default function InteractiveCard({
  children,
  className = "",
  glowColor = "rgba(59, 130, 246, 0.4)",
  tiltIntensity = 8,
  scaleOnHover = 1.02,
}: InteractiveCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState("");
  const [glowPosition, setGlowPosition] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      setTransform(
        `perspective(1000px) rotateX(${-y * tiltIntensity}deg) rotateY(${x * tiltIntensity}deg) scale(${scaleOnHover})`
      );

      // Glow follows cursor
      const glowX = ((e.clientX - rect.left) / rect.width) * 100;
      const glowY = ((e.clientY - rect.top) / rect.height) * 100;
      setGlowPosition({ x: glowX, y: glowY });
    };

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => {
      setIsHovered(false);
      setTransform("");
      setGlowPosition({ x: 50, y: 50 });
    };

    card.addEventListener("mousemove", handleMouseMove);
    card.addEventListener("mouseenter", handleMouseEnter);
    card.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      card.removeEventListener("mousemove", handleMouseMove);
      card.removeEventListener("mouseenter", handleMouseEnter);
      card.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [tiltIntensity, scaleOnHover]);

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden transition-all duration-200 ease-out ${className}`}
      style={{
        transform: transform || "perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Cursor glow effect */}
      {isHovered && (
        <div
          className="pointer-events-none absolute inset-0 z-10 opacity-60 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${glowPosition.x}% ${glowPosition.y}%, ${glowColor}, transparent 50%)`,
          }}
        />
      )}
      {/* Content */}
      <div className="relative z-20">{children}</div>
    </div>
  );
}

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  intensity?: number;
}

export function MagneticButton({
  children,
  className = "",
  onClick,
  disabled = false,
  intensity = 0.4,
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [transform, setTransform] = useState("");

  useEffect(() => {
    const button = buttonRef.current;
    if (!button || disabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      setTransform(`translate(${x * intensity}px, ${y * intensity}px)`);
    };

    const handleMouseLeave = () => setTransform("");

    button.addEventListener("mousemove", handleMouseMove);
    button.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      button.removeEventListener("mousemove", handleMouseMove);
      button.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [disabled, intensity]);

  return (
    <button
      ref={buttonRef}
      className={`transition-transform duration-150 ease-out ${className}`}
      style={{ transform }}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

interface FloatingElementProps {
  children: ReactNode;
  className?: string;
  floatIntensity?: number;
}

export function FloatingElement({
  children,
  className = "",
  floatIntensity = 15,
}: FloatingElementProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState("");

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distanceX = (e.clientX - centerX) / window.innerWidth;
      const distanceY = (e.clientY - centerY) / window.innerHeight;
      setTransform(`translate(${distanceX * floatIntensity}px, ${distanceY * floatIntensity}px)`);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [floatIntensity]);

  return (
    <div
      ref={ref}
      className={`transition-transform duration-500 ease-out ${className}`}
      style={{ transform }}
    >
      {children}
    </div>
  );
}

interface RippleButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export function RippleButton({
  children,
  className = "",
  onClick,
  disabled = false,
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const button = buttonRef.current;
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();

    setRipples((prev) => [...prev, { x, y, id }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);

    onClick?.();
  };

  return (
    <button
      ref={buttonRef}
      className={`relative overflow-hidden ${className}`}
      onClick={handleClick}
      disabled={disabled}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-white/30 animate-ping pointer-events-none"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
          }}
        />
      ))}
      {children}
    </button>
  );
}
