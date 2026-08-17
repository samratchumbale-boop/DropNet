"use client";

import { useEffect, useState } from "react";

export default function CursorFollower() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPointer, setIsPointer] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [trail, setTrail] = useState<Array<{ x: number; y: number; id: number }>>([]);

  useEffect(() => {
    let trailId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);

      // Add trail particle
      trailId++;
      setTrail((prev) => {
        const newTrail = [...prev, { x: e.clientX, y: e.clientY, id: trailId }];
        return newTrail.slice(-8); // Keep last 8 particles
      });

      // Check if hovering over interactive element
      const target = e.target as HTMLElement;
      const isInteractive =
        target.tagName === "BUTTON" ||
        target.tagName === "A" ||
        !!target.closest("button") ||
        !!target.closest("a") ||
        !!target.closest("[role='button']") ||
        window.getComputedStyle(target).cursor === "pointer";
      setIsPointer(isInteractive);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, []);

  // Remove old trail particles
  useEffect(() => {
    const cleanup = setInterval(() => {
      setTrail((prev) => prev.slice(1));
    }, 50);
    return () => clearInterval(cleanup);
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* Trail particles */}
      {trail.map((particle, index) => (
        <div
          key={particle.id}
          className="pointer-events-none fixed z-[9998] rounded-full bg-gradient-to-r from-blue-400 to-cyan-400"
          style={{
            left: particle.x,
            top: particle.y,
            width: 6 + index * 1.5,
            height: 6 + index * 1.5,
            transform: "translate(-50%, -50%)",
            opacity: (index + 1) / trail.length * 0.4,
            transition: "opacity 0.1s ease-out",
          }}
        />
      ))}

      {/* Main cursor ring */}
      <div
        className="pointer-events-none fixed z-[9999] rounded-full border-2 border-blue-500 mix-blend-difference transition-all duration-150 ease-out"
        style={{
          left: position.x,
          top: position.y,
          width: isPointer ? 50 : isClicking ? 25 : 35,
          height: isPointer ? 50 : isClicking ? 25 : 35,
          transform: "translate(-50%, -50%)",
          backgroundColor: isClicking ? "rgba(59, 130, 246, 0.2)" : "transparent",
        }}
      />

      {/* Inner dot */}
      <div
        className="pointer-events-none fixed z-[9999] rounded-full bg-blue-500 mix-blend-difference transition-all duration-75 ease-out"
        style={{
          left: position.x,
          top: position.y,
          width: isClicking ? 12 : 6,
          height: isClicking ? 12 : 6,
          transform: "translate(-50%, -50%)",
        }}
      />

      {/* Ripple effect on click */}
      {isClicking && (
        <div
          className="pointer-events-none fixed z-[9997] rounded-full border border-blue-400 animate-ping"
          style={{
            left: position.x,
            top: position.y,
            width: 60,
            height: 60,
            transform: "translate(-50%, -50%)",
          }}
        />
      )}
    </>
  );
}
