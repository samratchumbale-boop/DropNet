"use client";

import { useState, useEffect, useCallback, RefObject } from "react";

interface CursorPosition {
  x: number;
  y: number;
  clientX: number;
  clientY: number;
}

export function useCursor() {
  const [position, setPosition] = useState<CursorPosition>({
    x: 0,
    y: 0,
    clientX: 0,
    clientY: 0,
  });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({
        x: e.pageX,
        y: e.pageY,
        clientX: e.clientX,
        clientY: e.clientY,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return { position, isHovering, setIsHovering };
}

export function useElementCursor(ref: RefObject<HTMLElement | null>) {
  const [relativePosition, setRelativePosition] = useState({ x: 0, y: 0 });
  const [isInside, setIsInside] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 to 1
      const y = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1 to 1
      setRelativePosition({ x, y });
    };

    const handleMouseEnter = () => setIsInside(true);
    const handleMouseLeave = () => {
      setIsInside(false);
      setRelativePosition({ x: 0, y: 0 });
    };

    element.addEventListener("mousemove", handleMouseMove);
    element.addEventListener("mouseenter", handleMouseEnter);
    element.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      element.removeEventListener("mousemove", handleMouseMove);
      element.removeEventListener("mouseenter", handleMouseEnter);
      element.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [ref]);

  return { relativePosition, isInside };
}

export function useTilt(ref: RefObject<HTMLElement | null>, intensity: number = 10) {
  const { relativePosition, isInside } = useElementCursor(ref);

  const transform = isInside
    ? `perspective(1000px) rotateX(${-relativePosition.y * intensity}deg) rotateY(${relativePosition.x * intensity}deg)`
    : "perspective(1000px) rotateX(0deg) rotateY(0deg)";

  return { transform, isInside };
}

export function useParallax(ref: RefObject<HTMLElement | null>, intensity: number = 20) {
  const { relativePosition, isInside } = useElementCursor(ref);

  const transform = isInside
    ? `translate(${relativePosition.x * intensity}px, ${relativePosition.y * intensity}px)`
    : "translate(0px, 0px)";

  return { transform, isInside, relativePosition };
}

export function useMagnet(ref: RefObject<HTMLElement | null>, intensity: number = 0.3) {
  const { relativePosition, isInside } = useElementCursor(ref);

  const transform = isInside
    ? `translate(${relativePosition.x * intensity * 50}px, ${relativePosition.y * intensity * 50}px)`
    : "translate(0px, 0px)";

  return { transform, isInside };
}
