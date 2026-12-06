"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  cardReveal,
  clipMaskReveal,
  DURATIONS,
  EASE_ENTRANCE,
  fadeUp,
  REVEAL_VIEWPORT,
  staggerParent,
} from "@/lib/motion";

export const EDITORIAL_EASE = EASE_ENTRANCE;
export const MOTION_DURATIONS = {
  control: DURATIONS.micro,
  card: 0.45,
  hero: DURATIONS.hero,
} as const;

/**
 * Global MotionConfig + optional Lenis smooth scroll strictly on fine-pointer,
 * non-reduced-motion desktops.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return;
    if (typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [shouldReduceMotion]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * Top 2px scroll progress indicator across the viewport.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      data-testid="scroll-progress"
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-cobalt-bright motion-reduce:hidden"
    />
  );
}

interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "article";
  variant?: "fadeUp" | "clipMask";
}

/**
 * Scroll-triggered entrance with minimal threshold (amount: 0.02, once: true)
 * so tall sections never get stuck at opacity: 0.
 */
export function EditorialReveal({
  children,
  className = "",
  delay = 0,
  as = "div",
  variant = "fadeUp",
}: EditorialRevealProps) {
  const Component =
    as === "section"
      ? motion.section
      : as === "article"
        ? motion.article
        : motion.div;

  const variants = variant === "clipMask" ? clipMaskReveal : fadeUp;

  return (
    <Component
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={REVEAL_VIEWPORT}
      transition={{ delay }}
    >
      {children}
    </Component>
  );
}

export const Reveal = EditorialReveal;

export function StaggerGroup({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial="hidden"
      whileInView="visible"
      viewport={REVEAL_VIEWPORT}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={className} variants={cardReveal}>
      {children}
    </motion.div>
  );
}

/**
 * Kinetic masked line-by-line headline reveal.
 * Renders at opacity: 1 immediately (no LCP hiding), animating y inside clip mask
 * only when motion is allowed.
 */
export function MaskText({
  lines,
  className = "",
  lineClassName = "",
  as: Tag = "h1",
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "p";
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Tag className={className}>
      {lines.map((line, index) => (
        <span key={line} className={`block overflow-hidden pb-[0.08em] ${lineClassName}`}>
          <motion.span
            className="block"
            initial={shouldReduceMotion ? false : { y: "28%" }}
            animate={{ y: "0%" }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : {
                    duration: 0.55,
                    delay: index * 0.07,
                    ease: EASE_ENTRANCE,
                  }
            }
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Interactive 3D tilt + spotlight card for fine pointers; flat under touch and
 * reduced motion.
 */
export function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, active: false });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * 4,
      ry: (nx - 0.5) * 4,
      px: nx * 100,
      py: ny * 100,
      active: true,
    });
  }

  function handlePointerLeave() {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  }

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      animate={
        shouldReduceMotion
          ? undefined
          : {
              rotateX: tilt.rx,
              rotateY: tilt.ry,
            }
      }
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      style={{ transformStyle: "preserve-3d" }}
      className={`relative ${className}`}
    >
      {!shouldReduceMotion && tilt.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
          style={{
            background: `radial-gradient(420px circle at ${tilt.px}% ${tilt.py}%, rgba(36, 64, 255, 0.08), transparent 60%)`,
          }}
        />
      )}
      {children}
    </motion.div>
  );
}

/**
 * Seamless capability marquee (pauses on hover/focus, wraps cleanly statically
 * when prefers-reduced-motion is enabled). Never displays creator names.
 */
export function Marquee({
  items,
  className = "",
}: {
  items: readonly string[];
  className?: string;
}) {
  return (
    <div
      className={`group relative overflow-hidden border-y border-white/10 bg-obsidian py-4 text-ink ${className}`}
    >
      <div className="flex w-max animate-[marquee_32s_linear_infinite] items-center gap-8 group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-4 motion-reduce:px-5">
        {[...items, ...items].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            aria-hidden={idx >= items.length}
            className={`inline-flex shrink-0 items-center gap-3 font-display text-sm font-semibold tracking-tight text-ink/90 sm:text-base ${
              idx >= items.length ? "motion-reduce:hidden" : ""
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF5436]" aria-hidden="true" />
            <span>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Scroll-linked vertical parallax container for generated media plates.
 */
export function ParallaxMedia({
  children,
  className = "",
  offset = 18,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={shouldReduceMotion ? undefined : { y }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

function HighlightWord({
  word,
  index,
  total,
  progress,
  reduceMotion,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const start = index / total;
  const end = Math.min(1, start + 1 / Math.max(4, total * 0.45));
  const color = useTransform(progress, [start, end], ["#8A99BA", "#F4F7FF"]);

  return (
    <motion.span
      style={reduceMotion ? undefined : { color }}
      className="inline-block text-ink"
    >
      {word}
    </motion.span>
  );
}

/**
 * Scroll-driven word-by-word text highlight for /about signature moment.
 */
export function ScrollHighlightText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.45"],
  });

  const words = text.split(" ");
  const reduceMotion = Boolean(shouldReduceMotion);

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`}>
          <HighlightWord
            word={word}
            index={idx}
            total={words.length}
            progress={scrollYProgress}
            reduceMotion={reduceMotion}
          />
          {idx < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

/**
 * Single-DOM pinned horizontal track on desktop (`lg+`) that gracefully flows
 * vertically on mobile/touch (< 1024px) and under prefers-reduced-motion without
 * duplicating children in the accessibility tree.
 */
export function PinnedTrack({
  children,
  itemCount,
  className = "",
}: {
  children: ReactNode;
  itemCount: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const activeHorizontal = isDesktop && !shouldReduceMotion;
  const maxShift = Math.max(0, (itemCount - 1) * 23);
  const x = useTransform(scrollYProgress, [0, 1], ["0%", `-${maxShift}%`]);

  return (
    <div
      ref={trackRef}
      className={`relative ${className}`}
      style={
        activeHorizontal
          ? { minHeight: `${Math.max(135, itemCount * 38)}vh` }
          : undefined
      }
    >
      <div
        className={
          activeHorizontal
            ? "sticky top-24 overflow-hidden py-4"
            : "overflow-visible"
        }
      >
        <motion.div
          data-testid="pinned-track-row"
          style={activeHorizontal ? { x } : undefined}
          className="flex flex-col gap-6 lg:w-max lg:flex-row lg:gap-7 motion-reduce:lg:w-full motion-reduce:lg:flex-col"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
