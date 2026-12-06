"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowRight, CheckCircle2, Layers, Sparkles } from "lucide-react";
import type { VerticalModeId, VerticalModeSpec } from "@/content/verticals";
import type { CreativeAssetEntry } from "@/lib/media/manifest";
import { GsapScrubStage, MagicCard, WordRotate } from "@/components/motion/MagicPrimitives";
import { ServiceVideoPreview } from "@/components/motion/ServiceVideoPreview";
import { MagneticLink } from "@/components/motion/MagneticLink";
import { DURATIONS, EASE_ENTRANCE } from "@/lib/motion";

interface InteractiveVerticalStageProps {
  verticals: readonly VerticalModeSpec[];
  images: Record<string, CreativeAssetEntry>;
  videos: Record<string, CreativeAssetEntry>;
}

function pickFirstAvailable(
  ids: readonly string[],
  map: Record<string, CreativeAssetEntry>
): CreativeAssetEntry | undefined {
  for (const id of ids) {
    const candidate = map[id];
    if (candidate?.existsOnDisk) return candidate;
  }
  return undefined;
}

/**
 * Dynamic text-changing multi-vertical stage showcasing Brands, Influencer & Live Events,
 * Product Drops, and Colleges (Core Pillar) with morphing headlines, deliverables, and video loops.
 */
export function InteractiveVerticalStage({
  verticals,
  images,
  videos,
}: InteractiveVerticalStageProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<VerticalModeId>(verticals[0]?.id ?? "brands");

  const activeIndex = Math.max(
    0,
    verticals.findIndex((v) => v.id === activeId)
  );
  const active = verticals[activeIndex] ?? verticals[0];
  const activeImage = pickFirstAvailable(active.preferredImageIds, images);
  const activeVideo = pickFirstAvailable(active.preferredVideoIds, videos);

  return (
    <section
      aria-labelledby="vertical-stage-heading"
      className="relative overflow-hidden border-b border-border-warm bg-canvas py-16 md:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
              <Sparkles className="h-3.5 w-3.5 text-spark" aria-hidden="true" />
              <span>Multi-Vertical Creator Engine</span>
            </span>
            <h2
              id="vertical-stage-heading"
              className="mt-4 font-display text-[clamp(1.85rem,3.4vw,3.1rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink text-balance"
            >
              One agency architecture built for{" "}
              <WordRotate
                words={verticals.map((v) => v.rotatingWord)}
                activeIndex={activeIndex}
                className="text-cobalt-bright"
              />
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
            Switch campaign modes below to inspect how our strategy, creator vetting, and
            live-event coordination adapt across commercial brands, events, and our higher-education core.
          </p>
        </div>

        {/* Interactive Mode Switcher Bar */}
        <LayoutGroup id="vertical-stage-tabs">
          <div
            role="group"
            aria-label="Campaign focus mode"
            className="mt-8 flex flex-wrap items-center gap-2.5 rounded-2xl border border-border-warm bg-elevated p-2 shadow-[0_6px_24px_rgba(10,14,23,0.03)]"
          >
            {verticals.map((item) => {
              const selected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  aria-pressed={selected}
                  className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-semibold transition-colors touch-manipulation ${
                    selected ? "text-white" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="vertical-stage-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 360, damping: 32 }
                      }
                      className="absolute inset-0 rounded-xl bg-cobalt"
                    />
                  )}
                  <span className="tabular-nums relative z-10 text-xs opacity-75">
                    {item.index}
                  </span>
                  <span className="relative z-10">{item.label}</span>
                  {item.id === "colleges" && (
                    <span
                      className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${
                        selected
                          ? "bg-[#FF5436] text-white"
                          : "bg-cobalt-soft text-cobalt-bright"
                      }`}
                    >
                      Core
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Scrubbed Stage Panel with Theme-Aware Studio Surface + Video Theater */}
        <GsapScrubStage className="mt-6">
          <MagicCard
            beam
            spotlightColor="rgba(29, 78, 216, 0.12)"
            className="rounded-3xl border border-[var(--stage-border)] bg-[var(--stage-bg)] p-6 text-[var(--stage-ink)] shadow-[0_24px_64px_rgba(15,23,42,0.08)] sm:p-8 lg:p-10"
          >
            <div
              data-testid="vertical-stage-active"
              data-active-vertical={active.id}
              aria-live="polite"
              className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
            >
              {/* Left Dynamic Copy */}
              <div className="lg:col-span-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { duration: DURATIONS.ui, ease: EASE_ENTRANCE }
                    }
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-full bg-cobalt px-3 py-1 text-xs font-bold text-white">
                        {active.label}
                      </span>
                      <span className="rounded-full border border-[var(--stage-border)] bg-[var(--stage-card)] px-3 py-1 text-xs font-medium text-[var(--stage-muted)]">
                        {active.badge}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--stage-ink)] text-balance">
                      {active.headline}
                    </h3>

                    <p className="mt-4 text-sm leading-relaxed text-[var(--stage-muted)] sm:text-base">
                      {active.summary}
                    </p>

                    <div className="mt-5 rounded-2xl border border-[var(--stage-border)] bg-[var(--stage-card)] p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-cobalt-bright">
                        Designed For: {active.whoItIsFor}
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {active.highlights.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-sm leading-snug text-[var(--stage-ink)]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-spark"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <MagneticLink
                        href={`/contact?goal=${active.goalParam}`}
                        className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(36,64,255,0.28)] transition-colors hover:bg-cobalt-hover touch-manipulation"
                      >
                        <span>{active.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </MagneticLink>
                      <Link
                        href={`/services#${active.goalParam === "other" ? "events" : active.goalParam}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--stage-ink)] underline decoration-[var(--stage-border)] underline-offset-4 transition-colors hover:text-cobalt-bright"
                      >
                        <Layers className="h-4 w-4 text-cobalt-bright" aria-hidden="true" />
                        <span>View full deliverable scope</span>
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Dynamic Media Theater */}
              <div className="lg:col-span-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${active.id}-media`}
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { duration: 0.35, ease: EASE_ENTRANCE }
                    }
                    className="overflow-hidden rounded-2xl border border-[var(--stage-border)] bg-[var(--stage-card)] p-3"
                  >
                    {activeImage ? (
                      <ServiceVideoPreview
                        posterSrc={activeImage.publicUrl}
                        posterAlt={`${active.label} — illustrative creator campaign production scene`}
                        posterWidth={activeImage.width ?? 1376}
                        posterHeight={activeImage.height ?? 768}
                        blurDataURL={activeImage.blurDataURL}
                        videoSrc={activeVideo?.existsOnDisk ? activeVideo.publicUrl : null}
                        label={active.label}
                        aspectClass="aspect-[16/9] rounded-xl border-border-subtle"
                      />
                    ) : (
                      <div className="flex aspect-[16/9] w-full items-center justify-center rounded-xl border border-border-subtle bg-surface p-6 text-center text-sm text-ink-muted">
                        {active.label} showcase frame
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1.5 pb-1 text-xs text-[var(--stage-muted)]">
                      <span>{active.governanceNote}</span>
                      <span className="rounded-full border border-[var(--stage-border)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--stage-ink)]">
                        Illustrative Visual Plate
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </MagicCard>
        </GsapScrubStage>
      </div>
    </section>
  );
}
