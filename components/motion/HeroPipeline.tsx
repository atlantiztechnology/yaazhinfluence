"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BarChart3, CheckCircle2, FileText, Radio } from "lucide-react";
import { DURATIONS, EASE_ENTRANCE, SPRING_INTERACTIVE } from "@/lib/motion";
import { BorderBeam } from "@/components/motion/MagicPrimitives";

type PipelineStageId = "brief" | "launch" | "report";

interface PipelineStage {
  id: PipelineStageId;
  index: string;
  label: string;
  headline: string;
  collegeInput: string;
  agencyOutput: string;
  cadence: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "brief",
    index: "01",
    label: "Brief",
    headline: "Brand, Event & Academic Goals",
    collegeInput: "Launch objectives, target audience, event schedule, or admissions priority.",
    agencyOutput: "Structured campaign architecture and private creator vetting criteria.",
    cadence: "Stage 01 — Alignment",
  },
  {
    id: "launch",
    index: "02",
    label: "Launch",
    headline: "Coordinated Creator Rollout",
    collegeInput: "Final sign-off on scripts, visual framing, live access, and disclosures.",
    agencyOutput: "Synchronized creator publishing across brands, live events, and campus drives.",
    cadence: "Stage 02 — Execution",
  },
  {
    id: "report",
    index: "03",
    label: "Report",
    headline: "Substantiated Post-Campaign Audit",
    collegeInput: "Direct stakeholder review with your brand marketing or admissions leadership.",
    agencyOutput: "Verified delivery log, metric definitions, and next-wave optimization notes.",
    cadence: "Stage 03 — Reporting",
  },
];

function StageVisual({ stageId, active }: { stageId: PipelineStageId; active: boolean }) {
  if (stageId === "brief") {
    return (
      <svg viewBox="0 0 240 60" className="h-[60px] w-full" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="238" height="58" rx="10" fill="#0B1120" stroke="rgba(255,255,255,0.14)" />
        <rect x="14" y="14" width="68" height="7" rx="3.5" fill="#F4F7FF" />
        <rect x="14" y="27" width="118" height="5" rx="2.5" fill="#64748B" />
        <rect x="14" y="38" width="90" height="5" rx="2.5" fill="rgba(255,255,255,0.14)" />
        <rect
          x="184"
          y="14"
          width="40"
          height="32"
          rx="8"
          fill={active ? "#2949FF" : "#17234B"}
        />
        <path
          d="M197 30L202 35L212 24"
          stroke={active ? "#FFFFFF" : "#8CA4FF"}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (stageId === "launch") {
    return (
      <svg viewBox="0 0 240 60" className="h-[60px] w-full" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="238" height="58" rx="10" fill="#0B1120" stroke="rgba(255,255,255,0.14)" />
        <line x1="22" y1="30" x2="218" y2="30" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
        <line x1="22" y1="30" x2="148" y2="30" stroke="#8CA4FF" strokeWidth="2.5" />
        <circle cx="38" cy="30" r="6" fill="#F4F7FF" />
        <circle cx="96" cy="30" r="6" fill="#2949FF" />
        <circle cx="154" cy="30" r="8" fill="#17234B" stroke="#8CA4FF" strokeWidth="2" />
        <circle cx="204" cy="30" r="6" fill="#0B1120" stroke="#64748B" strokeWidth="1.75" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 60" className="h-[60px] w-full" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="238" height="58" rx="10" fill="#0B1120" stroke="rgba(255,255,255,0.14)" />
      <rect x="20" y="34" width="16" height="14" rx="3" fill="rgba(255,255,255,0.14)" />
      <rect x="44" y="26" width="16" height="22" rx="3" fill="#475569" />
      <rect x="68" y="20" width="16" height="28" rx="3" fill="#2949FF" />
      <rect x="92" y="14" width="16" height="34" rx="3" fill="#8CA4FF" />
      <rect x="130" y="16" width="90" height="30" rx="8" fill="#17234B" />
      <path
        d="M142 36L156 26L168 32L186 20L208 24"
        stroke="#8CA4FF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Interactive Brief -> Launch -> Report editorial deck with shared-layout active
 * highlight and tactile stage transitions.
 */
export function HeroPipeline() {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<PipelineStageId>("brief");
  const activeStage =
    PIPELINE_STAGES.find((s) => s.id === activeId) ?? PIPELINE_STAGES[0];

  const icons = {
    brief: FileText,
    launch: Radio,
    report: BarChart3,
  };

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0C1222]/92 p-5 text-ink shadow-[0_28px_70px_-34px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-6"
      aria-label="Campaign delivery pipeline: Brief, Launch, Report"
    >
      <BorderBeam durationSeconds={6} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-spark" aria-hidden="true" />
          <span className="font-display text-xs font-bold tracking-tight text-ink">
            Single Point of Accountability
          </span>
        </div>
        <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-ink-muted">
          Brief → Launch → Report
        </span>
      </div>

      {/* Three interactive pipeline cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {PIPELINE_STAGES.map((stage, index) => {
          const isActive = stage.id === activeId;
          const Icon = icons[stage.id];

          return (
            <motion.button
              key={stage.id}
              type="button"
              onClick={() => setActiveId(stage.id)}
              aria-pressed={isActive}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={shouldReduceMotion ? undefined : { y: -3 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.45,
                      delay: 0.08 + index * 0.08,
                      ease: EASE_ENTRANCE,
                    }
              }
              className={`group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors duration-200 touch-manipulation ${
                isActive
                  ? "border-cobalt bg-cobalt-soft/80"
                  : "border-white/12 bg-elevated hover:border-white/30"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums font-display text-xs font-bold text-ink-muted">
                    {stage.index}
                  </span>
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                      isActive
                        ? "bg-cobalt text-white"
                        : "bg-surface text-ink group-hover:bg-cobalt group-hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-2.5 font-display text-base font-bold text-ink">
                  {stage.label}
                </p>
                <p className="mt-1 text-xs leading-snug text-ink-muted">
                  {stage.headline}
                </p>
              </div>

              <div className="mt-3.5">
                <StageVisual stageId={stage.id} active={isActive} />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Animated stage detail panel */}
      <motion.div
        key={activeStage.id}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: DURATIONS.ui, ease: EASE_ENTRANCE }
        }
        className="mt-4 rounded-2xl border border-border-warm bg-canvas/85 p-4"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-xs font-bold text-cobalt-bright">
            {activeStage.cadence}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <CheckCircle2 className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
            Partner sign-off before publish
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <motion.div
            layout={!shouldReduceMotion}
            transition={SPRING_INTERACTIVE}
            className="rounded-xl border border-border-subtle bg-elevated p-3"
          >
            <p className="text-xs font-semibold text-ink-muted">
              Client provides
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink">
              {activeStage.collegeInput}
            </p>
          </motion.div>
          <motion.div
            layout={!shouldReduceMotion}
            transition={SPRING_INTERACTIVE}
            className="rounded-xl border border-cobalt/35 bg-elevated p-3"
          >
            <p className="text-xs font-semibold text-cobalt-bright">
              Yaazh manages
            </p>
            <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-ink">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt-bright" aria-hidden="true" />
              <span>{activeStage.agencyOutput}</span>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
