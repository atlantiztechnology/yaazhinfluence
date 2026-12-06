import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { getPublicBrandConfig } from "@/content/brand";
import { getPublicCampaigns } from "@/content/campaigns";
import { SERVICE_OFFERINGS } from "@/content/services";
import { VERTICAL_MODES } from "@/content/verticals";
import { CinematicHeroBackdrop } from "@/components/motion/CinematicHeroBackdrop";
import { MagneticLink } from "@/components/motion/MagneticLink";
import {
  EditorialReveal,
  ParallaxMedia,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import {
  GsapStaggerGrid,
  MagicCard,
  ScrollVelocityRibbon,
  WordRotate,
} from "@/components/motion/MagicPrimitives";
import { AnimatedWorkflowBeam } from "@/components/motion/AnimatedWorkflowBeam";
import { ServiceVideoPreview } from "@/components/motion/ServiceVideoPreview";
import { HomePinnedStory } from "@/components/sections/HomePinnedStory";
import { InteractiveVerticalStage } from "@/components/sections/InteractiveVerticalStage";
import { CampaignDiagram } from "@/components/ui/CampaignDiagram";
import { getCreativeAssetAvailability } from "@/lib/media/manifest";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Yaazh Influence — Creator & Influencer Marketing Agency",
  },
  description:
    "Full-spectrum creator and influencer marketing for brands, live influencer events, product launches, and higher education (core specialty) with founder-led governance.",
};

const PRIMARY_MARQUEE = [
  "Brand Collaborations",
  "Regional Creator Reels",
  "Influencer & Live Events",
  "D2C & Product Promotions",
  "College Admissions Core",
  "Verified Campaign Reporting",
] as const;

const SECONDARY_MARQUEE = [
  "Creator Seeding & Barter",
  "Paid Brand Partnerships",
  "Store Openings & Pop-Ups",
  "Tamil & Pan-India Voices",
  "Tech & App Launches",
  "ASCI Disclosure Governance",
] as const;

export default async function HomePage() {
  const brand = getPublicBrandConfig();
  const { campaigns, isDemoMode } = await getPublicCampaigns();
  const featuredCampaigns = campaigns.slice(0, 3);
  const assets = getCreativeAssetAvailability();

  const hasCinematicBackdrop = Boolean(
    assets.heroVideoClips.length > 0 ||
      assets.heroMobileVideo ||
      assets.heroPoster ||
      assets.heroMobilePoster
  );

  const pickImage = (ids: readonly string[]) =>
    ids.map((id) => assets.images[id]).find((a) => Boolean(a?.existsOnDisk));
  const pickVideo = (ids: readonly string[]) =>
    ids.map((id) => assets.videos[id]).find((a) => Boolean(a?.existsOnDisk));

  const storyStages = [
    {
      step: "01",
      phase: "Brief",
      title: "Align brand, event, or academic goals before creator outreach",
      collegeControl:
        "Share campaign milestones, priority product or program notes, mandatory disclosures, and messaging boundaries.",
      agencyAction:
        "Translate partner objectives into structured creator briefs, deliverable specs, and approval checkpoints.",
      deliverable: "2–3 business days",
      image: pickImage(["hero-creator-agency", "campaign-planning"]),
    },
    {
      step: "02",
      phase: "Approval",
      title: "Approve vetted hooks, scripts, event access, and edits in one queue",
      collegeControl:
        "Review or request edits on creator shortlists, talking points, event coverage rules, and final cuts.",
      agencyAction:
        "Coordinate creator contracting, on-ground logistics, revision rounds, and sponsorship compliance checks.",
      deliverable: "Pre-launch sign-off",
      image: pickImage(["brand-product-shoot", "admissions-counselling"]),
      video: pickVideo(["video-brand-launch-reel", "video-admissions-story"]),
    },
    {
      step: "03",
      phase: "Launch & Report",
      title: "Synchronized creator rollout backed by verified delivery logs",
      collegeControl:
        "Track live campaign waves across events, social drops, or admissions portals with executive clarity.",
      agencyAction:
        "Manage on-schedule posting, compile approved URLs, and deliver platform-reported metrics with clear definitions.",
      deliverable: "5 business days post-campaign",
      image: pickImage(["influencer-event-stage", "college-event"]),
      video: pickVideo(["video-influencer-summit", "video-event-highlight"]),
    },
  ];

  const galleryItems = [
    {
      id: assets.images["influencer-event-stage"]?.existsOnDisk
        ? "influencer-event-stage"
        : "college-event",
      videoId: assets.videos["video-influencer-summit"]?.existsOnDisk
        ? "video-influencer-summit"
        : "video-event-highlight",
      label: "Influencer & Live Events",
      caption: "Summits, brand activations, and festival creator coverage",
    },
    {
      id: assets.images["brand-product-shoot"]?.existsOnDisk
        ? "brand-product-shoot"
        : "campus-filming",
      videoId: assets.videos["video-brand-launch-reel"]?.existsOnDisk
        ? "video-brand-launch-reel"
        : null,
      label: "Commercial Production",
      caption: "Structured brand shoots, product reels, and creator direction",
    },
    {
      id: assets.images["live-activation-crowd"]?.existsOnDisk
        ? "live-activation-crowd"
        : "social-content",
      videoId: "video-social-campaign",
      label: "Social & Field Reels",
      caption: "Short-form storytelling built for launches and pop-ups",
    },
    {
      id: "campus-aerial",
      videoId: "video-campus-tour",
      label: "Higher Education · Core",
      caption: "Admissions waves, campus walk-throughs, and institutional trust",
    },
    {
      id: "engineering-lab",
      videoId: null,
      label: "Program Showcases · Core",
      caption: "Laboratories, innovation tracks, and specialist faculty context",
    },
    {
      id: "creative-team",
      videoId: null,
      label: "Strategy & Governance",
      caption: "Editorial planning, brand compliance, and milestone sign-offs",
    },
  ]
    .map((item) => ({
      ...item,
      asset: assets.images[item.id],
      videoAsset: item.videoId ? assets.videos[item.videoId] : undefined,
    }))
    .filter((item) => Boolean(item.asset?.existsOnDisk));

  return (
    <>
      {/* Hero Signature — Open Full-Bleed Cinema Backdrop + Kinetic Headline */}
      <section
        className={`relative flex min-h-[76vh] items-center overflow-hidden border-b border-border-warm ${
          hasCinematicBackdrop ? "bg-obsidian text-ink" : "studio-grid-bg bg-canvas text-ink"
        }`}
      >
        <CinematicHeroBackdrop
          heroVideoClips={assets.heroVideoClips}
          heroMobileVideo={assets.heroMobileVideo}
          heroPoster={assets.heroPoster}
          heroMobilePoster={assets.heroMobilePoster}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#050811]/80 px-3.5 py-1.5 text-xs font-semibold text-[#F4F7FF] backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-spark" aria-hidden="true" />
              <span>Brand Collaborations · Events · College Core</span>
            </div>

            <h1 className="mt-5 font-display text-[clamp(2.5rem,5.4vw,4.75rem)] font-extrabold leading-[1.0] tracking-[-0.035em] text-[#F4F7FF] text-balance">
              Scaling creator collaborations for{" "}
              <WordRotate
                words={[
                  "modern brands",
                  "influencer events",
                  "product launches",
                  "regional audiences",
                  "leading colleges",
                ]}
                className="text-[#8CA4FF]"
              />
            </h1>

            <p className="mt-6 max-w-xl text-[clamp(1.0625rem,1.25vw,1.2rem)] leading-[1.58] text-[#D7E0F4]">
              From pan-India brand collaborations, D2C promotions, and phygital creator events to
              regional storytelling—with higher education as our founding core. Work directly with{" "}
              {brand.founderDisplayRef} from brief to verified report.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticLink
                href="/work"
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(41,73,255,0.65)] transition-editorial hover:bg-cobalt-hover touch-manipulation"
              >
                <span>Explore Our Work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </MagneticLink>

              <MagneticLink
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#050811]/70 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-editorial hover:border-white hover:bg-[#050811]/90 touch-manipulation"
              >
                <span>Discuss a Campaign</span>
              </MagneticLink>
            </div>

            <dl className="mt-10 grid max-w-2xl grid-cols-1 gap-4 border-t border-white/20 pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-[#B6C2DC]">
                  Promotions &amp; Collabs
                </dt>
                <dd className="mt-1 font-display text-sm font-bold text-[#F4F7FF]">
                  Brands, Events &amp; College Core
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#B6C2DC]">
                  Governance
                </dt>
                <dd className="mt-1 font-display text-sm font-bold text-[#F4F7FF]">
                  Pre-Launch Approvals
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#B6C2DC]">
                  Reporting
                </dt>
                <dd className="mt-1 font-display text-sm font-bold text-[#F4F7FF]">
                  Verified Metrics Only
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Scroll-Velocity Dual Marquee Ribbon */}
      <ScrollVelocityRibbon
        primaryItems={PRIMARY_MARQUEE}
        secondaryItems={SECONDARY_MARQUEE}
      />

      {/* Interactive Dynamic Vertical Stage (Brands, Events, Launches, College Core) */}
      <InteractiveVerticalStage
        verticals={VERTICAL_MODES}
        images={assets.images}
        videos={assets.videos}
      />

      {/* Signature Scroll-Pinned Operating Story */}
      <HomePinnedStory stages={storyStages} />

      {/* Services Architecture — MagicCard Spotlight + GSAP Stagger */}
      <section className="border-b border-border-warm bg-surface/65 py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <EditorialReveal className="flex flex-col gap-5 pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display text-sm font-semibold text-cobalt-bright">
                Campaign Services
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink text-balance">
                Four campaign scopes across brands, live events, and education
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-warm bg-elevated px-4 py-2 text-sm font-semibold text-ink transition-editorial hover:border-cobalt-bright hover:text-cobalt-bright"
            >
              <span>Explore interactive services</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </EditorialReveal>

          <GsapStaggerGrid className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {SERVICE_OFFERINGS.map((service, idx) => (
              <div key={service.id} data-gsap-card className="h-full">
                <MagicCard
                  beam={idx === 0}
                  spotlightColor={
                    idx === 0
                      ? "rgba(255, 84, 54, 0.14)"
                      : "rgba(36, 64, 255, 0.10)"
                  }
                  className={`flex h-full flex-col justify-between rounded-3xl border p-6 transition-editorial ${
                    idx === 0
                      ? "border-cobalt/50 bg-elevated text-ink shadow-[0_14px_40px_rgba(36,64,255,0.12)]"
                      : "border-border-warm bg-elevated text-ink hover:border-cobalt-bright/50 shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
                  }`}
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between border-b border-border-subtle pb-3.5">
                      <span className="tabular-nums font-display text-xs font-bold text-cobalt-bright">
                        Track {service.index}
                      </span>
                      <span className="tabular-nums text-xs font-medium text-ink-muted">
                        {service.timelineWeeks}
                      </span>
                    </div>

                    <p
                      className={`mt-3 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                        idx === 0 ? "text-spark" : "text-cobalt-bright"
                      }`}
                    >
                      {service.verticalTag}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-bold tracking-tight text-ink">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {service.subtitle}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 border-t border-border-subtle pt-4">
                    <p className="text-xs font-semibold text-ink-muted">
                      Measurement focus
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink">
                      {service.whatWeMeasure[0]}
                    </p>
                    <Link
                      href={`/services#${service.id}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt-bright hover:underline"
                    >
                      <span>Review deliverables</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </MagicCard>
              </div>
            ))}
          </GsapStaggerGrid>
        </div>
      </section>

      {/* Operating Spine Beam + Visual Production Environments Showcase */}
      {galleryItems.length > 0 && (
        <section className="border-b border-border-warm bg-canvas py-16 md:py-24">
          <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
            <EditorialReveal className="mb-12">
              <AnimatedWorkflowBeam />
            </EditorialReveal>

            <EditorialReveal className="grid grid-cols-1 gap-6 pb-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="font-display text-sm font-semibold text-cobalt-bright">
                  Production &amp; Event Environments
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink text-balance">
                  Visual direction across studios, live stages, and campuses
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-ink-muted lg:col-span-5">
                Illustrative campaign production frames spanning live influencer events,
                commercial shoots, and our higher-education core environments.
              </p>
            </EditorialReveal>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
              {galleryItems.map((item, idx) => (
                <EditorialReveal
                  key={item.id}
                  variant="clipMask"
                  delay={idx * 0.04}
                  className="md:col-span-6 lg:col-span-4"
                >
                  <figure className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border-warm bg-elevated transition-editorial hover:border-cobalt/50">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                      {item.videoAsset?.existsOnDisk ? (
                        <ServiceVideoPreview
                          posterSrc={item.asset.publicUrl}
                          posterAlt={item.caption}
                          posterWidth={item.asset.width ?? 1376}
                          posterHeight={item.asset.height ?? 768}
                          blurDataURL={item.asset.blurDataURL}
                          videoSrc={item.videoAsset.publicUrl}
                          aspectClass="aspect-[16/10] rounded-none border-0"
                        />
                      ) : (
                        <ParallaxMedia offset={idx % 2 === 0 ? 12 : -12} className="h-full w-full">
                          <Image
                            src={item.asset.publicUrl}
                            alt={item.caption}
                            width={item.asset.width ?? 1200}
                            height={item.asset.height ?? 896}
                            placeholder={item.asset.blurDataURL ? "blur" : "empty"}
                            blurDataURL={item.asset.blurDataURL}
                            className="h-full w-full scale-105 object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                          />
                        </ParallaxMedia>
                      )}
                    </div>
                    <figcaption className="border-t border-border-subtle px-5 py-4">
                      <p className="font-display text-xs font-bold text-cobalt-bright">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-ink">{item.caption}</p>
                    </figcaption>
                  </figure>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Approved Campaigns (Truthful Empty State or Local Preview Bento) */}
      <section className="border-b border-border-warm bg-surface py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <EditorialReveal className="flex flex-col gap-5 pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display text-sm font-semibold text-cobalt-bright">
                Campaign Archive
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink text-balance">
                Verified executions and documented reporting
              </h2>
            </div>
            <Link
              href="/work"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-warm bg-elevated px-4 py-2 text-sm font-semibold text-ink transition-editorial hover:border-cobalt-bright hover:text-cobalt-bright"
            >
              <span>Open Campaign Work</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </EditorialReveal>

          {featuredCampaigns.length === 0 ? (
            <EditorialReveal className="rounded-3xl border border-border-warm bg-canvas p-8 sm:p-10">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-elevated px-3.5 py-1 text-xs font-semibold text-ink-muted">
                    <Layers className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
                    Approved Portfolio Archive
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
                    Case studies appear here only once partner brands or institutions approve publication
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
                    We never publish fabricated campaign numbers, stock creator photos, or
                    unapproved client details. Request a private walkthrough of our campaign
                    planning and reporting structure directly.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                  <MagneticLink
                    href="/contact"
                    className="inline-flex items-center justify-center rounded-full bg-cobalt px-6 py-3 text-sm font-semibold text-white transition-editorial hover:bg-cobalt-hover"
                  >
                    Request Walkthrough
                  </MagneticLink>
                </div>
              </div>
            </EditorialReveal>
          ) : (
            <div className="space-y-6">
              {isDemoMode && (
                <div className="rounded-2xl border border-cobalt/40 bg-cobalt-soft px-4 py-3 text-xs font-medium text-ink">
                  <strong className="font-semibold text-cobalt-bright">Local Preview Mode:</strong>{" "}
                  Displaying sample preview case studies configured for local development only.
                </div>
              )}

              <StaggerGroup className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {featuredCampaigns.map((study, idx) => (
                  <StaggerItem
                    key={study.id}
                    className={idx === 0 ? "lg:col-span-6" : "lg:col-span-3"}
                  >
                    <MagicCard className="flex h-full flex-col justify-between rounded-3xl border border-border-warm bg-elevated p-5 transition-editorial hover:border-cobalt-bright/50">
                      <div className="relative z-10">
                        <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-subtle bg-obsidian">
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

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-cobalt-soft px-2.5 py-0.5 text-[11px] font-semibold text-cobalt-bright">
                            {study.campaignTypeLabel}
                          </span>
                          <span className="text-xs text-ink-muted">{study.clientLabel}</span>
                        </div>

                        <h3 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight text-ink">
                          {study.approvedTitle}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                          {study.objective}
                        </p>
                      </div>

                      <div className="relative z-10 mt-5 border-t border-border-warm pt-4">
                        {study.metrics[0] && (
                          <div className="mb-3">
                            <p className="tabular-nums font-display text-lg font-bold text-cobalt-bright">
                              {study.metrics[0].value}
                            </p>
                            <p className="text-xs font-medium text-ink">
                              {study.metrics[0].label}
                            </p>
                          </div>
                        )}
                        <Link
                          href={`/work?case=${encodeURIComponent(study.id)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-cobalt-bright"
                        >
                          <span>Expand full report</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </MagicCard>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          )}
        </div>
      </section>

      {/* Final Conversion Band */}
      <section className="cobalt-grid-bg border-t border-border-warm bg-surface py-16 text-ink md:py-24">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <EditorialReveal className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <p className="font-display text-sm font-semibold text-cobalt-bright">
                Start a Conversation
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.85rem,3.3vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink text-balance">
                Planning a brand launch, influencer event, or college admissions cycle?
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
                Share your campaign window and objectives. You will work directly with{" "}
                {brand.founderDisplayRef} on scope, creator governance, and reporting.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-ink-muted">
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
                  No creator contact leakage
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
                  Written partner sign-off
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
                  Transparent post-campaign reporting
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <MagneticLink
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3.5 text-sm font-semibold text-white transition-editorial hover:bg-cobalt-hover touch-manipulation"
              >
                <span>Discuss a Campaign</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </MagneticLink>
              <Link
                href="/about"
                className="inline-flex items-center rounded-full border border-border-warm bg-elevated px-5 py-3.5 text-sm font-semibold text-ink transition-editorial hover:border-cobalt-bright hover:bg-canvas touch-manipulation"
              >
                About Our Approach
              </Link>
            </div>
          </EditorialReveal>
        </div>
      </section>
    </>
  );
}
