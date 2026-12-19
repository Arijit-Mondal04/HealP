"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { TRANSLATIONS, type Language } from "@/lib/i18n";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

interface ParallaxHeroTextProps {
  lang: Language;
}

function renderHighlightedHeadline(text: string, highlightWords: string[]) {
  for (const target of highlightWords) {
    const idx = text.indexOf(target);
    if (idx !== -1) {
      return (
        <>
          {text.slice(0, idx)}
          <span className="text-[#00635D]">{target}</span>
          {text.slice(idx + target.length)}
        </>
      );
    }
  }
  return text;
}

export function ParallaxHeroText({ lang }: ParallaxHeroTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const l = TRANSLATIONS[lang].landing;

  useLenis(() => {
    ScrollTrigger.update();
  });

  useGSAP(
    () => {
      const container = containerRef.current;
      const headline = headlineRef.current;
      if (!container || !headline) return;

      let active = true;
      const splitType = lang === "en" ? "words,chars" : "words";

      const split = SplitText.create(headline, {
        type: splitType,
        wordsClass: "inline-block whitespace-nowrap",
        autoSplit: true,
        onSplit: (self) => {
          const targets = lang === "en" ? self.chars : self.words;
          return gsap.fromTo(
            targets,
            { autoAlpha: 0, y: 60 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.75,
              stagger: { from: "random", each: 0.025 },
              ease: "back.out(1.5)",
              delay: 0.2,
            }
          );
        },
      });

      gsap.from(".parallax-sub", {
        autoAlpha: 0,
        y: 24,
        duration: 0.75,
        delay: 0.65,
        ease: "power2.out",
      });

      const scrollTriggerTarget = container.closest("section") ?? container;

      gsap.to(".parallax-headline-wrap", {
        y: -40,
        ease: "none",
        scrollTrigger: {
          trigger: scrollTriggerTarget,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      gsap.to(".parallax-sub", {
        y: -70,
        ease: "none",
        scrollTrigger: {
          trigger: scrollTriggerTarget,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      void document.fonts.ready.then(() => {
        if (active) {
          ScrollTrigger.refresh();
        }
      });

      return () => {
        active = false;
        split.revert();
      };
    },
    { scope: containerRef, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <div ref={containerRef} className="w-full bg-transparent">
      <div key={lang} className="w-full space-y-5 bg-transparent">
        <div className="parallax-headline-wrap will-change-transform">
          <h2
            ref={headlineRef}
            className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0F172A] leading-[1.15]"
          >
            {renderHighlightedHeadline(l.heroHeadline, [
              "Every Hospital.",
              "বহনযোগ্য চিকিৎসা",
            ])}
          </h2>
        </div>

        <p className="parallax-sub text-base sm:text-lg leading-relaxed text-[#475569] max-w-2xl mx-auto lg:mx-0 will-change-transform">
          {l.heroSubheadline}
        </p>
      </div>
    </div>
  );
}
