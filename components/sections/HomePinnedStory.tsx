"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { CreativeAssetEntry } from "@/lib/media/manifest";
import { ServiceVideoPreview } from "@/components/motion/ServiceVideoPreview";
import { DURATIONS, EASE_ENTRANCE, REVEAL_VIEWPORT } from "@/lib/motion";

interface StoryStage {
  step: string;
  phase: string;
  title: string;
  collegeControl: string;
  agencyAction: string;
  deliverable: string;
  image?: CreativeAssetEntry;
  video?: CreativeAssetEntry;
}

interface HomePinnedStoryProps {
  stages: StoryStage[];
}

/**
 * Home signature scroll-pinned story: sticky left institutional control rail +
 * scrolling media-backed proof stages (Brief -> Approval -> Launch).
 */
export function HomePinnedStory({ stages }: HomePinnedStoryProps) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(
      stages.length - 1,
      Math.max(0, Math.floor(latest * stages.length))
    );
    if (next !== activeIndex) {
      setActiveIndex(next);
    }
  });

  return (
    <section
      ref={containerRef}
      className="border-b border-border-warm bg-canvas py-16 md:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Sticky left editorial rail */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <p className="font-display text-sm font-semibold text-cobalt-bright">
              How every campaign stays accountable
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,3.2vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-ink text-balance">
              From client brief to verified launch report
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ink-muted">
              Marketing heads, event producers, and admissions teams never chase creator
              spreadsheets or unapproved reels. Every milestone pauses for documented
              sign-off before anything goes live.
            </p>

            {/* Live step indicator driven by scroll progress */}
            <div className="mt-8 space-y-2.5">
              {stages.map((stage, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <div
                    key={stage.step}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 transition-colors duration-200 ${
                      isCurrent
                        ? "border-cobalt bg-cobalt text-white shadow-[0_8px_24px_rgba(41,73,255,0.3)]"
                        : "border-border-warm bg-elevated text-ink-muted"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`tabular-nums font-display text-xs font-bold ${
                          isCurrent ? "text-white" : "text-cobalt-bright"
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span className="font-display text-sm font-bold">
                        {stage.phase}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        isCurrent ? "text-white/95" : "text-ink-muted"
                      }`}
                    >
                      {stage.deliverable}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-elevated px-5 py-2.5 text-sm font-semibold text-ink transition-editorial hover:border-cobalt-bright hover:bg-surface"
              >
                <span>See division of responsibilities</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Scrolling right editorial stage cards */}
          <div className="space-y-8 lg:col-span-7">
            {stages.map((stage, idx) => (
              <motion.article
                key={stage.step}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : {
                        duration: DURATIONS.section,
                        delay: idx === 0 ? 0 : 0.05,
                        ease: EASE_ENTRANCE,
                      }
                }
                className="overflow-hidden rounded-3xl border border-border-warm bg-elevated"
              >
                {stage.image?.existsOnDisk && (
                  <div className="border-b border-border-subtle bg-surface">
                    {stage.video?.existsOnDisk ? (
                      <ServiceVideoPreview
                        posterSrc={stage.image.publicUrl}
                        posterAlt={stage.title}
                        posterWidth={stage.image.width ?? 1376}
                        posterHeight={stage.image.height ?? 768}
                        blurDataURL={stage.image.blurDataURL}
                        videoSrc={stage.video.publicUrl}
                        aspectClass="aspect-[16/9] rounded-none border-0"
                      />
                    ) : (
                      <div className="aspect-[16/9] w-full overflow-hidden">
                        <Image
                          src={stage.image.publicUrl}
                          alt={stage.title}
                          width={stage.image.width ?? 1200}
                          height={stage.image.height ?? 896}
                          placeholder={stage.image.blurDataURL ? "blur" : "empty"}
                          blurDataURL={stage.image.blurDataURL}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="tabular-nums rounded-full bg-cobalt-soft px-3 py-1 font-display text-xs font-bold text-cobalt-bright">
                      Step {stage.step} · {stage.phase}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                      <CheckCircle2 className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
                      {stage.deliverable}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
                    {stage.title}
                  </h3>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-border-subtle pt-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-ink-muted">
                        Your team approves
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink">
                        {stage.collegeControl}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-cobalt-bright">
                        We coordinate
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink">
                        {stage.agencyAction}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
