"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { EASE_ENTRANCE } from "@/lib/motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Magic UI-style animated rotating text display.
 * Renders the initial word at opacity: 1 immediately (no LCP hide),
 * then cross-morphs smoothly across subsequent words or controlled index changes.
 */
export function WordRotate({
  words,
  activeIndex,
  durationMs = 3200,
  className = "",
}: {
  words: readonly string[];
  activeIndex?: number;
  durationMs?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [internalIndex, setInternalIndex] = useState(0);
  const currentIndex = activeIndex !== undefined ? activeIndex % words.length : internalIndex;

  useEffect(() => {
    if (activeIndex !== undefined || shouldReduceMotion || words.length <= 1) return;
    const id = window.setInterval(() => {
      setInternalIndex((prev) => (prev + 1) % words.length);
    }, durationMs);
    return () => window.clearInterval(id);
  }, [activeIndex, durationMs, shouldReduceMotion, words.length]);

  const currentWord = words[currentIndex] ?? words[0] ?? "";

  return (
    <span className={`relative inline-grid overflow-hidden align-baseline ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={currentWord}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -18 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.3, ease: EASE_ENTRANCE }
          }
          className="col-start-1 row-start-1 inline-block"
        >
          {currentWord}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Magic UI BorderBeam: smooth conic luminance sweep masked cleanly inside a 1.5px rim.
 */
export function BorderBeam({
  colorFrom = "#2440FF",
  colorTo = "#FF5436",
  durationSeconds = 7,
  className = "",
}: {
  colorFrom?: string;
  colorTo?: string;
  durationSeconds?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] p-[1.5px] motion-reduce:hidden ${className}`}
      style={{
        WebkitMask:
          "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
      }}
    >
      <div
        className="absolute left-1/2 top-1/2 aspect-square w-[220%] animate-[border-beam-spin_linear_infinite]"
        style={{
          animationDuration: `${durationSeconds}s`,
          background: `conic-gradient(from 0deg, transparent 0deg 255deg, ${colorFrom} 305deg, ${colorTo} 345deg, transparent 360deg)`,
        }}
      />
    </div>
  );
}

/**
 * Magic UI spotlight card using GPU-composited motion values (zero mousemove re-renders)
 * plus optional luminous perimeter beam on featured/active states.
 */
export function MagicCard({
  children,
  className = "",
  spotlightColor = "rgba(36, 64, 255, 0.12)",
  beam = false,
}: {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  beam?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const background = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 70%)`;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (shouldReduceMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  function handlePointerLeave() {
    mouseX.set(-300);
    mouseY.set(-300);
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative overflow-hidden ${className}`}
    >
      {beam && <BorderBeam />}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
        style={{ background }}
      />
      {children}
    </div>
  );
}

/**
 * Dual-band scroll-velocity marquee ribbon inspired by Magic UI VelocityScroll.
 * Accelerates proportionally to scroll velocity; wraps cleanly under reduced motion.
 */
export function ScrollVelocityRibbon({
  primaryItems,
  secondaryItems,
  className = "",
}: {
  primaryItems: readonly string[];
  secondaryItems: readonly string[];
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 320 });
  const skewX = useTransform(smoothVelocity, [-1800, 0, 1800], [-3.5, 0, 3.5]);

  return (
    <div
      className={`relative overflow-hidden border-y border-white/10 bg-[#070B13] py-5 text-ivory ${className}`}
    >
      <motion.div
        style={shouldReduceMotion ? undefined : { skewX }}
        className="space-y-3"
      >
        <div className="group flex overflow-hidden">
          <div className="flex w-max animate-[marquee_34s_linear_infinite] items-center gap-8 group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-4 motion-reduce:px-5">
            {[...primaryItems, ...primaryItems].map((item, idx) => (
              <span
                key={`p-${item}-${idx}`}
                aria-hidden={idx >= primaryItems.length}
                className={`inline-flex shrink-0 items-center gap-3 font-display text-sm font-semibold tracking-tight text-white/90 sm:text-base ${
                  idx >= primaryItems.length ? "motion-reduce:hidden" : ""
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#FF5436]" aria-hidden="true" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="group hidden overflow-hidden sm:flex">
          <div
            className="flex w-max animate-[marquee_40s_linear_infinite_reverse] items-center gap-8 group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-4 motion-reduce:px-5"
          >
            {[...secondaryItems, ...secondaryItems].map((item, idx) => (
              <span
                key={`s-${item}-${idx}`}
                aria-hidden={idx >= secondaryItems.length}
                className={`inline-flex shrink-0 items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-white/60 ${
                  idx >= secondaryItems.length ? "motion-reduce:hidden" : ""
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#2440FF]" aria-hidden="true" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * GSAP ScrollTrigger scrubbed stage that smoothly scales & settles a visual theater container
 * on desktop while staying completely safe and full-opacity on mobile & reduced-motion.
 */
export function GsapScrubStage({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        gsap.fromTo(
          el,
          { scale: 0.96, y: 18 },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              end: "top 32%",
              scrub: 0.75,
            },
          }
        );
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={stageRef} className={className}>
      {children}
    </div>
  );
}

/**
 * GSAP ScrollTrigger staggered entrance for non-section card grids (never hides parent <section>).
 */
export function GsapStaggerGrid({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = gridRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = container.querySelectorAll<HTMLElement>("[data-gsap-card]");
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { y: 24, scale: 0.98 },
        {
          y: 0,
          scale: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: container,
            start: "top 85%",
            once: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={gridRef} className={className}>
      {children}
    </div>
  );
}
