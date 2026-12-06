"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, ChevronDown, ChevronUp, FileSpreadsheet, Layers } from "lucide-react";
import type { CampaignCaseStudy, CampaignType } from "@/content/campaigns";
import { DURATIONS, EASE_ENTRANCE, SPRING_INTERACTIVE } from "@/lib/motion";
import { CampaignDiagram } from "@/components/ui/CampaignDiagram";

type FilterValue = "all" | CampaignType;

const FILTER_OPTIONS: ReadonlyArray<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All" },
  { value: "admissions", label: "Admissions Awareness" },
  { value: "events", label: "Influencer & Live Events" },
  { value: "programs", label: "Product & Program Launches" },
  { value: "storytelling", label: "Creator Storytelling" },
];

interface WorkShowcaseProps {
  campaigns: CampaignCaseStudy[];
  isDemoMode: boolean;
  initialFilter?: FilterValue;
  initialExpandedId?: string | null;
}

/**
 * Filterable, inline-expandable campaign work showcase featuring sliding
 * layoutId filter pills, shared-layout card reflow, animated expansion, and
 * truthful production empty state.
 */
export function WorkShowcase({
  campaigns,
  isDemoMode,
  initialFilter = "all",
  initialExpandedId = null,
}: WorkShowcaseProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<FilterValue>(initialFilter);
  const [expandedId, setExpandedId] = useState<string | null>(initialExpandedId);
  const [announcement, setAnnouncement] = useState<string>("");

  const filteredCampaigns = useMemo(() => {
    if (activeFilter === "all") return campaigns;
    return campaigns.filter((c) => c.campaignType === activeFilter);
  }, [activeFilter, campaigns]);

  const handleFilterChange = (nextFilter: FilterValue) => {
    setActiveFilter(nextFilter);
    const label =
      FILTER_OPTIONS.find((opt) => opt.value === nextFilter)?.label ?? "All";
    const nextCount =
      nextFilter === "all"
        ? campaigns.length
        : campaigns.filter((c) => c.campaignType === nextFilter).length;

    setAnnouncement(
      `Showing ${nextCount} ${label === "All" ? "" : `${label} `}campaign${
        nextCount === 1 ? "" : "s"
      }.`
    );

    if (expandedId) {
      const stillVisible =
        nextFilter === "all" ||
        campaigns.some((c) => c.id === expandedId && c.campaignType === nextFilter);
      if (!stillVisible) {
        setExpandedId(null);
      }
    }

    const url = new URL(window.location.href);
    if (nextFilter === "all") {
      url.searchParams.delete("type");
    } else {
      url.searchParams.set("type", nextFilter);
    }
    window.history.replaceState({}, "", url.toString());
  };

  const toggleExpand = (study: CampaignCaseStudy) => {
    const nextExpanded = expandedId === study.id ? null : study.id;
    setExpandedId(nextExpanded);
    setAnnouncement(
      nextExpanded
        ? `Expanded details for ${study.approvedTitle}.`
        : `Collapsed details for ${study.approvedTitle}.`
    );
  };

  return (
    <div className="space-y-10">
      {/* Non-dismissible Local Preview Banner */}
      {isDemoMode && (
        <div
          role="region"
          aria-label="Local preview notice"
          className="rounded-3xl border border-cobalt/40 bg-cobalt-soft/80 p-5 text-ink"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-cobalt-bright"
              aria-hidden="true"
            />
            <div>
              <p className="font-display text-xs font-bold text-cobalt-bright">
                Local Preview Mode — Illustrative Examples Only
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                These sample case studies are displayed solely for local development preview (
                <code className="rounded bg-elevated px-1.5 py-0.5 font-mono text-xs text-cobalt-bright">
                  ALLOW_DEMO_CASES=true
                </code>
                ). They are excluded from production builds and must not be treated as live client claims.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Truthful Editorial Empty State */}
      {campaigns.length === 0 ? (
        <section
          aria-labelledby="empty-work-heading"
          className="rounded-3xl border border-border-warm bg-elevated p-8 sm:p-12"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-surface px-3.5 py-1 text-xs font-semibold text-ink-muted">
                <Layers className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
                Verified Archive Pending Publication
              </div>
              <h2
                id="empty-work-heading"
                className="mt-4 font-display text-[clamp(1.6rem,2.5vw,2.25rem)] font-bold leading-tight tracking-tight text-ink text-balance"
              >
                Approved case studies are published only after partner sign-off
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
                We do not publish unverified metrics, placeholder screenshots, or creator-identifying
                records. As partner brands, event organizers, or institutions approve redacted campaign
                summaries and reporting windows, they appear directly on this page.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-cobalt px-6 py-3 text-sm font-semibold text-white transition-editorial hover:bg-cobalt-hover touch-manipulation"
                >
                  Request a Private Walkthrough
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center justify-center rounded-full border border-border-warm bg-canvas px-6 py-3 text-sm font-semibold text-ink transition-editorial hover:border-ink/40 touch-manipulation"
                >
                  Review Campaign Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border-warm bg-canvas p-4">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-border-subtle">
                  <CampaignDiagram variant="brief-flow" />
                </div>
                <p className="mt-3 text-xs font-medium text-ink-muted">
                  Illustrative architecture preview: Brief approval → Creator coordination → Verified reporting.
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Filter Pills with sliding layoutId highlight & aria-live announcement */}
          <div className="flex flex-col gap-4 border-b border-border-warm pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Filter campaigns by type"
              className="flex flex-wrap gap-2 rounded-3xl border border-border-warm/80 bg-elevated p-1.5 lg:shrink-0"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleFilterChange(option.value)}
                    className={`relative z-10 inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 whitespace-nowrap touch-manipulation ${
                      isActive ? "text-white" : "text-ink-muted hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="work-filter-pill"
                        transition={
                          shouldReduceMotion ? { duration: 0 } : SPRING_INTERACTIVE
                        }
                        className="absolute inset-0 -z-10 rounded-full bg-cobalt"
                        aria-hidden="true"
                      />
                    )}
                    {option.label}
                  </button>
                );
              })}
            </div>

            <p
              aria-live="polite"
              className="tabular-nums text-xs font-semibold text-ink-muted lg:max-w-xs lg:text-right"
            >
              {announcement ||
                `Showing ${filteredCampaigns.length} campaign${
                  filteredCampaigns.length === 1 ? "" : "s"
                }`}
            </p>
          </div>

          {filteredCampaigns.length === 0 ? (
            <div className="rounded-3xl border border-border-warm bg-elevated p-8 text-center">
              <p className="font-display text-lg font-bold text-ink">
                No published campaigns in this category yet
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                Select “All” to view available approved case studies or discuss a campaign in this track.
              </p>
              <button
                type="button"
                onClick={() => handleFilterChange("all")}
                className="mt-5 inline-flex items-center justify-center rounded-full border border-border-warm bg-canvas px-5 py-2.5 text-sm font-semibold text-ink transition-editorial hover:border-ink/40"
              >
                Show All Campaigns
              </button>
            </div>
          ) : (
            <LayoutGroup>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {filteredCampaigns.map((study, index) => {
                    const isExpanded = expandedId === study.id;
                    const panelId = `case-panel-${study.id}`;
                    const isLeadCard = index === 0 && activeFilter === "all";

                    return (
                      <motion.article
                        key={study.id}
                        layout={!shouldReduceMotion}
                        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.96 }
                        }
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { duration: DURATIONS.ui, ease: EASE_ENTRANCE }
                        }
                        className={`flex flex-col justify-between rounded-3xl border border-border-warm bg-elevated p-6 sm:p-7 transition-colors hover:border-cobalt/40 ${
                          isLeadCard || isExpanded ? "lg:col-span-2" : ""
                        }`}
                      >
                        <div>
                          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                            <div
                              className={`${
                                isLeadCard || isExpanded ? "lg:col-span-5" : "lg:col-span-12"
                              }`}
                            >
                              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-subtle bg-canvas">
                                {study.approvedMedia ? (
                                  <Image
                                    src={study.approvedMedia.src}
                                    alt={study.approvedMedia.alt}
                                    width={study.approvedMedia.width}
                                    height={study.approvedMedia.height}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <CampaignDiagram variant={study.visualVariant} />
                                )}
                              </div>
                              <p className="mt-2 text-[11px] font-medium text-ink-muted">
                                {study.approvedMedia
                                  ? "Approved redacted campaign visual"
                                  : "Illustrative campaign architecture (abstract)"}
                              </p>
                            </div>

                            <div
                              className={`${
                                isLeadCard || isExpanded ? "lg:col-span-7" : "lg:col-span-12"
                              }`}
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-cobalt-soft px-3 py-1 text-xs font-semibold text-cobalt-bright">
                                  {study.campaignTypeLabel}
                                </span>
                                <span className="rounded-full border border-border-warm bg-canvas px-3 py-1 text-xs font-medium text-ink-muted">
                                  {study.clientLabel}
                                </span>
                                {study.isDemoPreview && (
                                  <span className="rounded-full border border-cobalt/40 bg-elevated px-3 py-1 text-xs font-semibold text-cobalt-bright">
                                    Local Preview Sample
                                  </span>
                                )}
                              </div>

                              <h2 className="mt-4 font-display text-[clamp(1.35rem,2vw,1.8rem)] font-bold leading-[1.18] tracking-tight text-ink">
                                {study.approvedTitle}
                              </h2>

                              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                                <strong className="font-semibold text-ink">Objective: </strong>
                                {study.objective}
                              </p>

                              {study.metrics.length > 0 && (
                                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  {study.metrics.slice(0, 2).map((metric) => (
                                    <div
                                      key={`${study.id}-${metric.label}`}
                                      className="rounded-2xl border border-border-subtle bg-canvas/80 p-3.5"
                                    >
                                      <p className="tabular-nums font-display text-lg font-bold text-cobalt-bright">
                                        {metric.value}
                                      </p>
                                      <p className="mt-0.5 text-xs font-semibold text-ink">
                                        {metric.label}
                                      </p>
                                      <p className="mt-1 text-[11px] text-ink-muted">
                                        {metric.period}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Smooth Inline Expansion Panel (No 6th Route) */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                id={panelId}
                                initial={
                                  shouldReduceMotion
                                    ? false
                                    : { opacity: 0, y: 8 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                exit={
                                  shouldReduceMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: -4 }
                                }
                                transition={
                                  shouldReduceMotion
                                    ? { duration: 0 }
                                    : { duration: DURATIONS.ui, ease: EASE_ENTRANCE }
                                }
                                className="mt-6 border-t border-border-warm pt-6"
                              >
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                  <div className="rounded-2xl border border-border-subtle bg-surface/65 p-5">
                                    <h3 className="font-display text-xs font-bold uppercase tracking-[0.08em] text-cobalt-bright">
                                      Our Role
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-ink">
                                      {study.agencyRole}
                                    </p>
                                  </div>

                                  <div className="rounded-2xl border border-border-subtle bg-surface/65 p-5">
                                    <h3 className="font-display text-xs font-bold uppercase tracking-[0.08em] text-ink">
                                      Execution Summary
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                                      {study.executionSummary}
                                    </p>
                                  </div>
                                </div>

                                <div className="mt-6 rounded-2xl border border-border-warm bg-canvas p-5">
                                  <div className="flex items-center gap-2">
                                    <FileSpreadsheet
                                      className="h-4 w-4 text-cobalt-bright"
                                      aria-hidden="true"
                                    />
                                    <h3 className="font-display text-xs font-bold uppercase tracking-[0.08em] text-ink">
                                      Verified Reporting &amp; Metric Definitions
                                    </h3>
                                  </div>

                                  {study.metrics.length > 0 ? (
                                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                                      {study.metrics.map((metric, mIdx) => (
                                        <motion.div
                                          key={`${study.id}-full-${metric.label}`}
                                          initial={
                                            shouldReduceMotion
                                              ? false
                                              : { opacity: 0, y: 10 }
                                          }
                                          animate={{ opacity: 1, y: 0 }}
                                          transition={
                                            shouldReduceMotion
                                              ? { duration: 0 }
                                              : {
                                                  duration: 0.25,
                                                  delay: mIdx * 0.05,
                                                  ease: EASE_ENTRANCE,
                                                }
                                          }
                                          className="rounded-xl border border-border-subtle bg-elevated p-4"
                                        >
                                          <p className="tabular-nums font-display text-xl font-bold text-ink">
                                            {metric.value}
                                          </p>
                                          <p className="mt-1 text-xs font-semibold text-cobalt-bright">
                                            {metric.label}
                                          </p>
                                          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                                            {metric.definition}
                                          </p>
                                          <p className="mt-2 tabular-nums text-[11px] font-medium text-ink">
                                            Period: {metric.period}
                                          </p>
                                        </motion.div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="mt-3 text-sm text-ink-muted">
                                      Verified reporting metrics for this campaign are shared privately with institutional stakeholders.
                                    </p>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-controls={panelId}
                            onClick={() => toggleExpand(study)}
                            className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-canvas px-4 py-2 text-sm font-semibold text-ink transition-editorial hover:border-cobalt-bright hover:text-cobalt-bright touch-manipulation"
                          >
                            <span>
                              {isExpanded ? "Hide Campaign Details" : "View Campaign Details"}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>

                          <Link
                            href={`/contact?goal=${study.campaignType}`}
                            className="text-sm font-semibold text-cobalt-bright hover:underline"
                          >
                            Discuss a similar campaign →
                          </Link>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            </LayoutGroup>
          )}
        </>
      )}
    </div>
  );
}
