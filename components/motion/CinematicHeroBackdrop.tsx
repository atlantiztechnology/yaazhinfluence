"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";

interface CinematicHeroBackdropProps {
  heroVideoClips: string[];
  heroMobileVideo: string | null;
  heroPoster: string | null;
  heroMobilePoster: string | null;
}

/**
 * Full-bleed campus video/poster backdrop. Plays only while in viewport via
 * IntersectionObserver, keeps SSR & reduced-motion DOM identical, uses
 * preload="metadata", and exposes a WCAG 2.5.3 Pause/Play control.
 */
export function CinematicHeroBackdrop({
  heroVideoClips,
  heroMobileVideo,
  heroPoster,
  heroMobilePoster,
}: CinematicHeroBackdropProps) {
  const shouldReduceMotion = useReducedMotion();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const desktopVideoRef = useRef<HTMLVideoElement | null>(null);
  const mobileVideoRef = useRef<HTMLVideoElement | null>(null);

  const hasVideo = heroVideoClips.length > 0;
  const activeSrc = hasVideo ? heroVideoClips[sceneIndex % heroVideoClips.length] : null;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const videos = [desktopVideoRef.current, mobileVideoRef.current];
    for (const video of videos) {
      if (!video) continue;
      if (shouldReduceMotion || isPaused || !inView) {
        video.pause();
      } else {
        video.play().catch(() => {
          // Ignore autoplay policy rejection cleanly
        });
      }
    }
  }, [shouldReduceMotion, isPaused, inView, activeSrc]);

  if (!hasVideo && !heroPoster && !heroMobilePoster && !heroMobileVideo) {
    return null;
  }

  const desktopFallback = heroPoster;
  const mobileFallback = heroMobilePoster ?? heroPoster;

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Desktop video + reduced-motion poster */}
      {activeSrc && (
        <video
          ref={desktopVideoRef}
          key={activeSrc}
          src={activeSrc}
          poster={desktopFallback ?? undefined}
          autoPlay={!isPaused}
          muted
          playsInline
          preload="metadata"
          loop={heroVideoClips.length === 1}
          aria-hidden="true"
          onEnded={() => {
            if (heroVideoClips.length > 1) {
              setSceneIndex((prev) => (prev + 1) % heroVideoClips.length);
            }
          }}
          className="hidden h-full w-full object-cover motion-safe:md:block"
        />
      )}
      {desktopFallback && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={desktopFallback}
          alt=""
          aria-hidden="true"
          className={`hidden h-full w-full object-cover ${
            activeSrc ? "motion-reduce:md:block" : "md:block"
          }`}
        />
      )}

      {/* Mobile video + reduced-motion poster */}
      {heroMobileVideo && (
        <video
          ref={mobileVideoRef}
          src={heroMobileVideo}
          poster={mobileFallback ?? undefined}
          autoPlay={!isPaused}
          muted
          playsInline
          preload="metadata"
          loop
          aria-hidden="true"
          className="block h-full w-full object-cover motion-reduce:hidden md:hidden"
        />
      )}
      {mobileFallback && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mobileFallback}
          alt=""
          aria-hidden="true"
          className={`h-full w-full object-cover md:hidden ${
            heroMobileVideo ? "hidden motion-reduce:block" : "block"
          }`}
        />
      )}

      {/* Studio Obsidian directional scrim — leaves right hero frame bright & open for video */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#050811]/94 via-[#070B14]/62 to-[#070B14]/15"
        aria-hidden="true"
      />
      <div className="studio-grain absolute inset-0 opacity-45" aria-hidden="true" />

      {/* Accessible ambient video control */}
      {(hasVideo || heroMobileVideo) && (
        <div className="pointer-events-auto absolute bottom-4 right-5 z-20 motion-reduce:hidden sm:right-8 lg:right-12">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#050811]/85 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-editorial hover:bg-cobalt"
          >
            {isPaused ? (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play ambient video</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause ambient video</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
