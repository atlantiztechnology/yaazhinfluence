import type { Metadata } from "next";
import { APPROVAL_TIMELINE, SERVICE_OFFERINGS, type ServiceTrackId } from "@/content/services";
import { ServicesExplorer } from "@/components/sections/ServicesExplorer";
import { WordRotate } from "@/components/motion/MagicPrimitives";
import { getCreativeAssetAvailability, type CreativeAssetEntry } from "@/lib/media/manifest";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Creator-led marketing services for brands, influencer events, product launches, and higher education (core specialty) with structured approvals and verified reporting.",
};

export default function ServicesPage() {
  const assets = getCreativeAssetAvailability();
  const pickImg = (ids: readonly string[]) =>
    ids.map((id) => assets.images[id]).find((a) => Boolean(a?.existsOnDisk));
  const pickVid = (ids: readonly string[]) =>
    ids.map((id) => assets.videos[id]).find((a) => Boolean(a?.existsOnDisk));

  const trackMedia: Partial<Record<ServiceTrackId, CreativeAssetEntry>> = {
    admissions: pickImg(["hero-creator-agency", "admissions-counselling"]),
    events: pickImg(["influencer-event-stage", "college-event"]),
    programs: pickImg(["brand-product-shoot", "classroom"]),
    storytelling: pickImg(["live-activation-crowd", "social-content"]),
  };
  const trackVideos: Partial<Record<ServiceTrackId, CreativeAssetEntry>> = {
    admissions: pickVid(["video-hero-brand-studio", "video-admissions-story"]),
    events: pickVid(["video-influencer-summit", "video-event-highlight"]),
    programs: pickVid(["video-brand-launch-reel", "video-campus-tour"]),
    storytelling: pickVid(["video-social-campaign", "video-hero-creation"]),
  };

  return (
    <>
      <section className="studio-grid-bg border-b border-border-warm bg-canvas py-14 sm:py-20">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
            <span className="h-1.5 w-1.5 rounded-full bg-spark" aria-hidden="true" />
            <span>Services &amp; Governance</span>
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.25rem,4.6vw,4rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-ink text-balance">
            Campaign architecture for{" "}
            <WordRotate
              words={["brands & launches", "influencer events", "creator drops", "college campuses"]}
              className="text-cobalt-bright"
            />
          </h1>
          <p className="mt-6 max-w-2xl text-[clamp(1.0625rem,1.25vw,1.2rem)] leading-[1.58] text-ink-muted">
            Four structured service tracks spanning consumer brands, live influencer events,
            product launches, and higher education—our founding core pillar.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <ServicesExplorer
            offerings={SERVICE_OFFERINGS}
            timeline={APPROVAL_TIMELINE}
            trackMedia={trackMedia}
            trackVideos={trackVideos}
          />
        </div>
      </section>
    </>
  );
}
