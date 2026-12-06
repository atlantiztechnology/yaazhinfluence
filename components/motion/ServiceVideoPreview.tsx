"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";

interface ServiceVideoPreviewProps {
  posterSrc: string;
  posterAlt: string;
  posterWidth?: number;
  posterHeight?: number;
  blurDataURL?: string;
  videoSrc?: string | null;
  label?: string;
  aspectClass?: string;
}

/**
 * Scroll-ready hover/tap/keyboard video preview card.
 * Always renders the crisp WebP poster immediately (CLS = 0); when a verified MP4
 * exists on disk and reduced motion is off, plays smoothly on hover, tap, or explicit
 * button toggle without autoplaying unexpectedly.
 */
export function ServiceVideoPreview({
  posterSrc,
  posterAlt,
  posterWidth = 1200,
  posterHeight = 896,
  blurDataURL,
  videoSrc,
  label = "Preview clip",
  aspectClass = "aspect-[4/3]",
}: ServiceVideoPreviewProps) {
  const shouldReduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const hasVideo = Boolean(videoSrc);

  function startPlayback() {
    if (!hasVideo || shouldReduceMotion || !videoRef.current) return;
    videoRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }

  function stopPlayback() {
    if (!videoRef.current) return;
    videoRef.current.pause();
    videoRef.current.currentTime = 0;
    setIsPlaying(false);
  }

  function togglePlayback() {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  }

  return (
    <div
      className={`group relative ${aspectClass} w-full overflow-hidden rounded-md border border-border-warm bg-surface`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") startPlayback();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") stopPlayback();
      }}
    >
      <Image
        src={posterSrc}
        alt={posterAlt}
        width={posterWidth}
        height={posterHeight}
        placeholder={blurDataURL ? "blur" : "empty"}
        blurDataURL={blurDataURL}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          isPlaying ? "opacity-0" : "opacity-100"
        }`}
      />

      {hasVideo && (
        <video
          ref={videoRef}
          src={videoSrc ?? undefined}
          poster={posterSrc}
          muted
          playsInline
          loop
          preload="none"
          aria-hidden="true"
          className={`absolute inset-0 hidden h-full w-full object-cover motion-safe:block ${
            isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        />
      )}

      {hasVideo && (
        <button
          type="button"
          onClick={togglePlayback}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? `Pause: ${posterAlt}` : `${label}: ${posterAlt}`}
          className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 rounded bg-ink/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-ivory backdrop-blur-sm transition-editorial hover:bg-cobalt motion-reduce:hidden"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3 w-3" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>{label}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
