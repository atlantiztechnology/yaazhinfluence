"use client";

import { ArrowRight } from "lucide-react";
import type { ApprovalMilestone } from "@/content/services";
import { EditorialReveal, StaggerGroup, StaggerItem } from "@/components/motion/MotionPrimitives";

interface WorkflowStripProps {
  steps: ApprovalMilestone[];
  variant?: "compact" | "detailed";
  eyebrow?: string;
  heading?: string;
  intro?: string;
}

/**
 * Four-step Brief -> Plan -> Launch -> Report delivery strip.
 * Animates sequentially on scroll once and falls back statically for reduced motion.
 */
export function WorkflowStrip({
  steps,
  variant = "compact",
  eyebrow = "03 — How We Work",
  heading = "Brief → Plan → Launch → Report",
  intro = "A four-stage operating cadence built around institutional review gates and single-point accountability.",
}: WorkflowStripProps) {
  return (
    <section className="border-t border-border-warm bg-surface/65 py-16 md:py-24">
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <EditorialReveal className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
              <span className="h-1.5 w-1.5 rounded-full bg-spark" aria-hidden="true" />
              <span>{eyebrow}</span>
            </span>
            <h2 className="mt-4 font-display text-[clamp(1.625rem,2.7vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.025em] text-ink text-balance">
              {heading}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-ink-muted">{intro}</p>
          </div>
        </EditorialReveal>

        <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((milestone, index) => (
            <StaggerItem key={milestone.step} className="h-full">
              <article className="flex h-full flex-col justify-between rounded-2xl border border-border-warm bg-elevated p-6 shadow-[0_6px_24px_rgba(10,14,23,0.03)] transition-all hover:border-cobalt/40">
                <div>
                  <div className="flex items-center justify-between gap-2.5 border-b border-border-subtle pb-4">
                    <span className="tabular-nums inline-flex items-center rounded-full bg-cobalt-soft px-2.5 py-1 font-display text-xs font-bold tracking-[0.06em] text-cobalt-bright">
                      {milestone.step}
                    </span>
                    <span className="tabular-nums rounded-full bg-surface px-2.5 py-1 text-right text-[11px] font-medium leading-tight text-ink-muted">
                      {milestone.turnaround}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                      {milestone.phase}
                    </h3>
                    {index < steps.length - 1 && (
                      <ArrowRight
                        className="hidden h-4 w-4 text-cobalt-bright/80 lg:inline-block"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className={`mt-5 space-y-4 ${variant === "detailed" ? "text-sm" : "text-sm"}`}>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                        Partner Handles
                      </p>
                      <p className="mt-1 leading-relaxed text-ink">
                        {milestone.collegeHandles}
                      </p>
                    </div>

                    <div className="border-t border-border-subtle pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
                        We Manage
                      </p>
                      <p className="mt-1 leading-relaxed text-ink-muted">
                        {milestone.agencyManages}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
