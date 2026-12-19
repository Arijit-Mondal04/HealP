"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const TITLE_CHARS = ["H", "e", "a", "l", "P"] as const;
const REPEL_RADIUS = 210;
const MAX_OFFSET = 28;

interface KineticTitleProps {
  align?: "center" | "responsive-left";
  inline?: boolean;
}

export function KineticTitle({
  align = "center",
  inline = false,
}: KineticTitleProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const container = containerRef.current;
      if (!container || !contextSafe) return;

      const chars = gsap.utils.toArray<HTMLElement>(".kinetic-char", container);
      if (chars.length === 0) return;

      let isInView = true;

      const resetChars = contextSafe(() => {
        gsap.to(chars, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          color: "#0F172A",
          duration: 0.6,
          ease: "elastic.out(1, 0.55)",
          overwrite: "auto",
        });
      });

      const handleMouseMove = contextSafe((event: MouseEvent) => {
        if (!isInView) return;

        for (const char of chars) {
          const rect = char.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;

          const deltaX = centerX - event.clientX;
          const deltaY = centerY - event.clientY;
          const distance = Math.hypot(deltaX, deltaY);
          const safeDistance = distance || 1;

          if (distance < REPEL_RADIUS) {
            const strength = (REPEL_RADIUS - distance) / REPEL_RADIUS;
            const angle = Math.atan2(deltaY, deltaX);
            const moveX = (deltaX / safeDistance) * strength * MAX_OFFSET;
            const moveY = (deltaY / safeDistance) * strength * MAX_OFFSET;
            const rotation = Math.cos(angle) * strength * 9;

            gsap.to(char, {
              x: moveX,
              y: moveY,
              rotation,
              scale: 1 + strength * 0.08,
              color: "#00635D",
              duration: 0.35,
              ease: "power3.out",
              overwrite: "auto",
            });
          } else {
            gsap.to(char, {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              color: "#0F172A",
              duration: 0.45,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
        }
      });

      const handleMouseLeave = contextSafe(() => {
        resetChars();
      });

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInView = entry.isIntersecting;
          if (!isInView) {
            resetChars();
          }
        },
        { threshold: 0.05 }
      );

      const eventTarget = container.parentElement ?? container;

      observer.observe(eventTarget);
      eventTarget.addEventListener("mousemove", handleMouseMove);
      eventTarget.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        observer.disconnect();
        eventTarget.removeEventListener("mousemove", handleMouseMove);
        eventTarget.removeEventListener("mouseleave", handleMouseLeave);
      };
    },
    { scope: containerRef }
  );

  const alignmentClass =
    align === "responsive-left"
      ? "justify-center lg:justify-start"
      : "justify-center";

  return (
    <div
      ref={containerRef}
      className={`${
        inline ? "w-auto inline-flex py-2 md:py-3" : "w-full flex py-4 md:py-6"
      } bg-transparent items-center select-none ${alignmentClass}`}
    >
      <h1
        aria-label="HealP"
        className={`flex items-center text-6xl sm:text-7xl md:text-8xl font-black tracking-tight leading-none ${alignmentClass}`}
      >
        {TITLE_CHARS.map((char, index) => (
          <span
            key={`${char}-${index}`}
            style={{
              color: "#0F172A",
              textShadow: "3px 3px 0px #CCFBF1",
            }}
            className="kinetic-char inline-block will-change-transform cursor-default px-0.5 transition-colors"
          >
            {char}
          </span>
        ))}
      </h1>
    </div>
  );
}
