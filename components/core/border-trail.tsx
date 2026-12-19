"use client";

import type { CSSProperties } from "react";
import { motion, useReducedMotion, type Transition } from "framer-motion";

interface BorderTrailProps {
  className?: string;
  size?: number;
  transition?: Transition;
  onAnimationComplete?: () => void;
  style?: CSSProperties;
}

const DEFAULT_TRANSITION: Transition = {
  repeat: Infinity,
  duration: 9,
  ease: "linear",
};

/**
 * Subtle animated perimeter beam masked strictly to a 1.5px rounded border track.
 */
export function BorderTrail({
  className,
  size = 110,
  transition,
  onAnimationComplete,
  style,
}: BorderTrailProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border-[1.5px] border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)] motion-reduce:hidden"
    >
      <motion.div
        className={`aspect-square bg-gradient-to-l from-[#00635D]/70 via-[#5EEAD4] to-transparent ${
          className ?? ""
        }`}
        style={{
          width: size,
          offsetPath: "rect(0 auto auto 0 round 16px)",
          ...style,
        }}
        animate={{
          offsetDistance: ["0%", "100%"],
        }}
        transition={transition ?? DEFAULT_TRANSITION}
        onAnimationComplete={onAnimationComplete}
      />
    </div>
  );
}
