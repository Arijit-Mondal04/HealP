"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PREFIX_TEXT = "EVERY HOSPITAL. ONE ";
const BRAND_TEXT = "HEALP";

export function HorizontalRevealSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useLenis(() => {
    ScrollTrigger.update();
  });

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      let active = true;

      const horizontalTween = gsap.to(track, {
        x: () => -Math.max(0, track.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 1,
          start: "top top",
          end: "+=1400",
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      const chars = gsap.utils.toArray<HTMLElement>(".hr-char", track);

      chars.forEach((char) => {
        const charTl = gsap.timeline({
          scrollTrigger: {
            trigger: char,
            containerAnimation: horizontalTween,
            start: "left 95%",
            end: "right 5%",
            scrub: true,
          },
        });

        charTl
          .fromTo(
            char,
            {
              y: -85,
              opacity: 0,
              rotation: -12,
              scale: 0.75,
            },
            {
              y: 16,
              opacity: 1,
              rotation: 5,
              scale: 1.04,
              duration: 0.35,
              ease: "power2.out",
            }
          )
          .to(char, {
            y: -12,
            rotation: -4,
            scale: 1,
            duration: 0.3,
            ease: "sine.inOut",
          })
          .to(char, {
            y: 85,
            opacity: 0,
            rotation: 12,
            scale: 0.75,
            duration: 0.35,
            ease: "power2.in",
          });
      });

      void document.fonts.ready.then(() => {
        if (active) {
          ScrollTrigger.refresh();
        }
      });

      return () => {
        active = false;
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative h-[85vh] min-h-[540px] w-full overflow-hidden bg-transparent text-[#0F172A] flex items-center"
    >
      <div
        ref={trackRef}
        className="relative z-10 flex items-center whitespace-nowrap pl-[55vw] pr-[55vw] select-none"
      >
        <p
          aria-label="EVERY HOSPITAL. ONE HEALP"
          className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight leading-none flex items-center"
        >
          {PREFIX_TEXT.split("").map((char, idx) => (
            <span
              key={`pre-${idx}`}
              style={{ color: "#0F172A" }}
              className="hr-char inline-block will-change-transform"
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
          {BRAND_TEXT.split("").map((char, idx) => (
            <span
              key={`brand-${idx}`}
              style={{
                color: "#00635D",
                textShadow: "3px 3px 0px #CCFBF1",
              }}
              className="hr-char inline-block will-change-transform"
            >
              {char}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
