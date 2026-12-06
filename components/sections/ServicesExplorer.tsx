"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Clock, Eye, ShieldCheck } from "lucide-react";
import type { ApprovalMilestone, ServiceOffering, ServiceTrackId } from "@/content/services";
import type { CreativeAssetEntry } from "@/lib/media/manifest";
import {
  EditorialReveal,
  PinnedTrack,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { BorderBeam } from "@/components/motion/MagicPrimitives";
import { ServiceVideoPreview } from "@/components/motion/ServiceVideoPreview";
import { DURATIONS, EASE_ENTRANCE, REVEAL_VIEWPORT } from "@/lib/motion";

interface ServicesExplorerProps {
  offerings: ServiceOffering[];
  timeline: ApprovalMilestone[];
  trackMedia?: Partial<Record<ServiceTrackId, CreativeAssetEntry>>;
  trackVideos?: Partial<Record<ServiceTrackId, CreativeAssetEntry>>;
}

const TRACK_VISUAL_ACCENTS: Record<
  ServiceTrackId,
  { tag: string; darkCard?: boolean; patternLabel: string }
> = {
  admissions: {
    tag: "Cycle-Aligned",
    darkCard: true,
    patternLabel: "Awareness & Program Discovery",
  },
  events: {
    tag: "Calendar-Driven",
    patternLabel: "Pre-Event Build & Recap",
  },
  programs: {
    tag: "Launch-Focused",
    patternLabel: "Curriculum & Career Context",
  },
  storytelling: {
    tag: "Always-On",
    patternLabel: "Authentic Student Perspective",
  },
};

/**
 * Services explorer featuring a desktop pinned horizontal service track
 * (vertical stack on mobile & reduced motion), always-visible deliverables/metrics
 * for touch parity, hover/tap MP4 video previews, and a drawn approval cadence line.
 */
export function ServicesExplorer({
  offerings,
  timeline,
  trackMedia,
  trackVideos,
}: ServicesExplorerProps) {
  const shouldReduceMotion = useReducedMotion();
  const [highlightedId, setHighlightedId] = useState<ServiceTrackId>(
    offerings[0]?.id ?? "admissions"
  );

  return (
    <div className="space-y-20 md:space-y-28">
      {/* Pinned Horizontal Service Track (desktop) / Vertical Stack (mobile) */}
      <section aria-labelledby="service-tracks-heading">
        <div className="mb-10 flex flex-col gap-4 border-b border-border-warm pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-sm font-semibold text-cobalt-bright">
              Campaign Tracks
            </p>
            <h2
              id="service-tracks-heading"
              className="mt-2 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink text-balance"
            >
              Four structured scopes across brands, events &amp; campuses
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Scroll on desktop to glide across all four campaign tracks, or select any card
            directly. All deliverables and measurements stay visible on touch screens.
          </p>
        </div>

        <PinnedTrack itemCount={offerings.length}>
          {offerings.map((offering) => {
            const isHighlighted = highlightedId === offering.id;
            const visual = TRACK_VISUAL_ACCENTS[offering.id];
            const isDark = Boolean(visual.darkCard);

            return (
              <div
                key={offering.id}
                id={offering.id}
                className="w-full shrink-0 lg:w-[760px] xl:w-[820px] motion-reduce:lg:w-full"
              >
                <TiltCard className="h-full rounded-3xl">
                  <article
                    onMouseEnter={() => setHighlightedId(offering.id)}
                    onFocusCapture={() => setHighlightedId(offering.id)}
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border p-6 sm:p-8 transition-editorial ${
                      isDark
                        ? "border-cobalt/50 bg-elevated text-ink shadow-[0_18px_48px_rgba(36,64,255,0.12)]"
                        : "border-border-warm bg-elevated text-ink shadow-[0_12px_32px_rgba(15,23,42,0.05)]"
                    } ${
                      isHighlighted
                        ? "ring-2 ring-cobalt-bright ring-offset-2 ring-offset-canvas"
                        : "hover:border-cobalt-bright/50"
                    }`}
                  >
                    {isDark && <BorderBeam durationSeconds={7} />}
                    <div className="relative z-10">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`tabular-nums inline-flex items-center rounded-full px-3 py-1 font-display text-xs font-bold ${
                              isDark
                                ? "bg-cobalt text-white"
                                : "bg-cobalt-soft text-cobalt-bright"
                            }`}
                          >
                            Track {offering.index}
                          </span>
                          <span className="rounded-full border border-border-warm bg-surface px-3 py-1 text-xs font-medium text-ink-muted">
                            {visual.tag}
                          </span>
                        </div>
                        <span className="tabular-nums inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                          <Clock className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
                          {offering.timelineWeeks}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-[clamp(1.5rem,2.3vw,2.1rem)] font-bold leading-[1.12] tracking-tight text-ink">
                        {offering.title}
                      </h3>
                      <p className="mt-2 text-base font-medium leading-relaxed text-ink-muted">
                        {offering.subtitle}
                      </p>

                      <div className="mt-5 rounded-2xl border border-border-subtle bg-surface/75 p-4">
                        <p className="text-xs font-semibold text-cobalt-bright">
                          Who It Is For
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-ink">
                          {offering.whoItIsFor}
                        </p>
                      </div>

                      {/* Deliverables & Measurement (always visible for touch parity) */}
                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-border-subtle bg-surface/75 p-4">
                          <h4 className="font-display text-xs font-bold uppercase tracking-[0.06em] text-ink">
                            What We Deliver
                          </h4>
                          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-muted">
                            {offering.deliverables.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt-bright"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-2xl border border-border-subtle bg-surface/75 p-4">
                          <h4 className="font-display text-xs font-bold uppercase tracking-[0.06em] text-ink">
                            What We Measure
                          </h4>
                          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-muted">
                            {offering.whatWeMeasure.map((metric) => (
                              <li key={metric} className="flex items-start gap-2">
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-spark"
                                  aria-hidden="true"
                                />
                                <span>{metric}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Execution Brief Preview with Video/Poster Card */}
                      <div
                        className={`mt-4 rounded-2xl border p-4 transition-editorial ${
                          isHighlighted
                            ? "border-cobalt/45 bg-cobalt-soft/55"
                            : "border-border-subtle bg-surface/75"
                        }`}
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                          {trackMedia?.[offering.id]?.existsOnDisk && (
                            <div className="w-full shrink-0 sm:w-48">
                              <ServiceVideoPreview
                                posterSrc={trackMedia[offering.id]!.publicUrl}
                                posterAlt={`Illustrative ${offering.title.toLowerCase()} production frame`}
                                posterWidth={trackMedia[offering.id]!.width ?? 1200}
                                posterHeight={trackMedia[offering.id]!.height ?? 896}
                                blurDataURL={trackMedia[offering.id]!.blurDataURL}
                                videoSrc={
                                  trackVideos?.[offering.id]?.existsOnDisk
                                    ? trackVideos[offering.id]!.publicUrl
                                    : null
                                }
                              />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-cobalt-bright">
                              Execution Preview — {visual.patternLabel}
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-ink">
                              {offering.previewSummary}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setHighlightedId(offering.id)}
                        aria-pressed={isHighlighted}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-editorial touch-manipulation ${
                          isHighlighted
                            ? "border-cobalt bg-cobalt text-white"
                            : "border-border-warm bg-surface text-ink hover:border-cobalt-bright"
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {isHighlighted ? "Preview Active" : "Highlight Preview"}
                      </button>

                      <Link
                        href={`/contact?goal=${offering.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2 text-xs font-semibold text-white transition-editorial hover:bg-cobalt-hover touch-manipulation"
                      >
                        <span>Scope {offering.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </TiltCard>
              </div>
            );
          })}
        </PinnedTrack>
      </section>

      {/* Approvals & Reporting Cadence with Drawn Step Connector */}
      <section aria-labelledby="approvals-heading" className="relative">
        <EditorialReveal className="flex flex-col gap-4 border-b border-border-warm pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-sm font-semibold text-cobalt-bright">
              Approvals &amp; Reporting Cadence
            </p>
            <h2
              id="approvals-heading"
              className="mt-2 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink text-balance"
            >
              Clear approval gates before anything goes live
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Marketing teams, event organizers, and admissions leaders keep final sign-off on
            messaging, brand guidelines, and creator publishing windows at every stage.
          </p>
        </EditorialReveal>

        {/* Animated step connector line (desktop) */}
        <div className="relative mt-8 hidden lg:block" aria-hidden="true">
          <svg viewBox="0 0 1000 12" className="h-3 w-full" fill="none">
            <line
              x1="40"
              y1="6"
              x2="960"
              y2="6"
              stroke="var(--beam-track)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <motion.line
              x1="40"
              y1="6"
              x2="960"
              y2="6"
              stroke="var(--cobalt-bright)"
              strokeWidth="2.5"
              initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={REVEAL_VIEWPORT}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.9, ease: EASE_ENTRANCE }
              }
            />
          </svg>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {timeline.map((milestone, idx) => (
            <motion.article
              key={milestone.step}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: DURATIONS.section,
                      delay: idx * 0.06,
                      ease: EASE_ENTRANCE,
                    }
              }
              className="flex flex-col justify-between rounded-3xl border border-border-warm bg-elevated p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-4">
                  <span className="tabular-nums font-display text-sm font-bold text-cobalt-bright">
                    {milestone.step} · {milestone.phase}
                  </span>
                  <span className="tabular-nums whitespace-nowrap rounded-full border border-border-warm bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                    {milestone.turnaround}
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-ink-muted">
                      Partner approves
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink">
                      {milestone.collegeHandles}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-cobalt-bright">
                      Yaazh manages
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {milestone.agencyManages}
                    </p>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Truthful Guardrail Notice */}
        <EditorialReveal className="mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl border border-cobalt/35 bg-cobalt-soft/65 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-cobalt-bright"
              aria-hidden="true"
            />
            <p className="text-sm leading-relaxed text-ink">
              <strong className="font-semibold">No enrollment, sales, or reach guarantees:</strong>{" "}
              Every engagement is scoped around documented creative delivery, brand safety
              approvals, and transparent post-campaign reporting of verified platform metrics.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-semibold text-white transition-editorial hover:bg-cobalt-hover touch-manipulation"
          >
            <span>Discuss a Campaign</span>
          </Link>
        </EditorialReveal>
      </section>
    </div>
  );
}
