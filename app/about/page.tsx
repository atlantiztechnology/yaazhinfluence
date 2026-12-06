import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Shield } from "lucide-react";
import { getPublicBrandConfig } from "@/content/brand";
import { APPROVAL_TIMELINE } from "@/content/services";
import {
  EditorialReveal,
  MaskText,
  ScrollHighlightText,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { MagneticLink } from "@/components/motion/MagneticLink";
import { AnimatedWorkflowBeam } from "@/components/motion/AnimatedWorkflowBeam";
import { WorkflowStrip } from "@/components/sections/WorkflowStrip";
import { getCreativeAssetAvailability } from "@/lib/media/manifest";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "Founder-led influencer marketing across brands, live events, and higher education (core specialty). Learn what partners handle and what Yaazh Influence manages end to end.",
};

const PARTNER_HANDLES = [
  "Campaign priorities, launch calendars, event schedules, and program objectives",
  "Brand messaging guardrails, disclosure standards, and institutional guidelines",
  "Final sign-off on creator shortlists, creative hooks, and live release timing",
  "Designation of an internal point of contact for timely review cycles",
] as const;

const AGENCY_MANAGES = [
  "Campaign architecture, deliverable scoping, and timeline planning",
  "Private creator vetting, contracting, event coordination, and briefing",
  "Pre-publish disclosure checks and synchronized multi-platform rollouts",
  "Post-campaign documentation and verified metric reporting",
] as const;

export default function AboutPage() {
  const brand = getPublicBrandConfig();
  const assets = getCreativeAssetAvailability();
  const teamImage = assets.images["creative-team"];

  return (
    <>
      {/* Stable Founder-Led Hero Intro (no fake founder photo, no invented name) */}
      <section className="studio-grid-bg border-b border-border-warm bg-canvas py-16 sm:py-22">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
                <span className="h-1.5 w-1.5 rounded-full bg-spark" aria-hidden="true" />
                <span>
                  01 — About <span translate="no">{brand.agencyName}</span>
                </span>
              </div>
              <MaskText
                as="h1"
                lines={[
                  "Founder-led creator management",
                  "for brands, events & campuses",
                ]}
                className="mt-5 font-display text-[clamp(2.25rem,4.6vw,4rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink text-balance"
              />
              <p className="mt-6 max-w-2xl text-[clamp(1.0625rem,1.25vw,1.2rem)] leading-[1.58] text-ink-muted">
                We plan, manage, and report on creator campaigns for consumer brands,
                influencer events, and higher education—our founding core.{" "}
                {brand.founderName
                  ? `Led directly by ${brand.founderName}, every`
                  : "Every"}{" "}
                engagement gives marketing leadership one accountable partner from brief to final report.
              </p>
            </div>

            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-border-warm bg-elevated p-6 shadow-[0_12px_36px_rgba(0,0,0,0.3)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-cobalt-bright">
                  Operating Principle
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  We manage strategy, creator coordination, governance, and reporting—without
                  misrepresenting who filmed or published individual student or creator content.
                </p>
                {brand.serviceRegion && (
                  <p className="mt-4 border-t border-border-subtle pt-3 text-xs font-medium text-ink-muted">
                    Region: <span className="font-semibold text-ink">{brand.serviceRegion}</span>
                  </p>
                )}
              </div>

              {teamImage?.existsOnDisk && (
                <EditorialReveal variant="clipMask">
                  <figure className="overflow-hidden rounded-2xl border border-border-warm bg-elevated p-2 shadow-[0_14px_40px_rgba(10,14,23,0.06)]">
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                      <Image
                        src={teamImage.publicUrl}
                        alt="Illustrative creative planning team reviewing university campaign materials"
                        width={teamImage.width ?? 1200}
                        height={teamImage.height ?? 896}
                        priority
                        placeholder={teamImage.blurDataURL ? "blur" : "empty"}
                        blurDataURL={teamImage.blurDataURL}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <figcaption className="px-3 pb-1.5 pt-3 text-[11px] font-medium text-ink-muted">
                      Illustrative agency campaign planning workflow
                    </figcaption>
                  </figure>
                </EditorialReveal>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Signature Scroll-Driven Manifesto */}
      <section className="border-b border-border-subtle bg-surface py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
                Accountability Stance
              </span>
            </div>
            <div className="lg:col-span-9">
              <ScrollHighlightText
                text="We plan, manage, and report on creator campaigns across brands, live influencer events, and higher education—giving marketing teams one accountable partner without publishing private creator directories or unverified claims."
                className="font-display text-[clamp(1.5rem,2.8vw,2.35rem)] font-bold leading-[1.24] tracking-[-0.02em] text-ink"
              />
            </div>
          </div>
        </div>
      </section>

      {/* What the College Handles vs What We Manage */}
      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <EditorialReveal className="max-w-2xl">
            <p className="tabular-nums text-xs font-semibold uppercase tracking-[0.1em] text-cobalt-bright">
              02 — Clear Division of Responsibilities
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.625rem,2.7vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.025em] text-ink text-balance">
              Your team retains editorial control while we carry operational execution
            </h2>
          </EditorialReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <EditorialReveal>
              <TiltCard className="h-full rounded-2xl border border-border-warm bg-elevated p-7 shadow-[0_8px_28px_rgba(10,14,23,0.03)] sm:p-8">
                <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                    What the partner handles
                  </h3>
                  <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink-muted">
                    Brief &amp; Approvals
                  </span>
                </div>
                <ul className="mt-6 space-y-4">
                  {PARTNER_HANDLES.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-border-warm bg-canvas text-ink">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </TiltCard>
            </EditorialReveal>

            <EditorialReveal delay={0.08}>
              <TiltCard className="h-full rounded-2xl border border-cobalt/35 bg-cobalt-soft/45 p-7 shadow-[0_8px_28px_rgba(36,64,255,0.05)] sm:p-8">
                <div className="flex items-center justify-between border-b border-cobalt/20 pb-4">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                    What we manage
                  </h3>
                  <span className="rounded-full bg-cobalt px-3 py-1 text-xs font-semibold text-white">
                    End-to-End Delivery
                  </span>
                </div>
                <ul className="mt-6 space-y-4">
                  {AGENCY_MANAGES.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cobalt text-white">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </TiltCard>
            </EditorialReveal>
          </div>

          {/* Creator Privacy & Institutional Trust Note */}
          <EditorialReveal className="mt-8 rounded-2xl border border-border-warm bg-elevated p-6 shadow-[0_6px_24px_rgba(0,0,0,0.28)] sm:p-7">
            <div className="flex items-start gap-3.5">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt-soft text-cobalt-bright">
                <Shield className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Creator privacy &amp; brand reputation
                </h3>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-muted">
                  We operate as a managed consultancy rather than a public creator marketplace.
                  No creator rosters, private rates, or personal contact details are published on
                  this website.
                </p>
              </div>
            </div>
          </EditorialReveal>

          <EditorialReveal className="mt-10">
            <AnimatedWorkflowBeam />
          </EditorialReveal>
        </div>
      </section>

      {/* Animated 4-Step Delivery Timeline */}
      <WorkflowStrip
        steps={APPROVAL_TIMELINE}
        variant="detailed"
        eyebrow="03 — Four-Step Delivery"
        heading="How every campaign moves from brief to final report"
        intro="Each milestone pauses for documented partner alignment before moving into production or publishing."
      />

      {/* Stable Final CTA */}
      <section className="border-t border-border-warm bg-canvas py-16 md:py-20">
        <div className="mx-auto flex w-full max-w-[1360px] flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center lg:px-12">
          <div>
            <h2 className="font-display text-[clamp(1.5rem,2.4vw,2.15rem)] font-bold tracking-tight text-ink">
              Ready to brief an upcoming brand, event, or campus campaign?
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Speak directly with {brand.founderDisplayRef} about your upcoming launch, live
              event, or admissions schedule.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <MagneticLink
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-cobalt px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(36,64,255,0.22)] transition-colors hover:bg-cobalt-hover touch-manipulation"
            >
              <span>Discuss a Campaign</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticLink>
            <Link
              href="/services"
              className="inline-flex items-center rounded-xl border border-border-warm bg-elevated px-6 py-3.5 text-sm font-semibold text-ink transition-all hover:border-cobalt/50 touch-manipulation"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
