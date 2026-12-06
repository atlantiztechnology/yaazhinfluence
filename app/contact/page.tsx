import type { Metadata } from "next";
import Image from "next/image";
import { getPublicBrandConfig } from "@/content/brand";
import { CAMPAIGN_GOALS, type CampaignGoal } from "@/lib/validation/inquiry";
import { EditorialReveal, MaskText } from "@/components/motion/MotionPrimitives";
import { InquiryForm } from "@/components/sections/InquiryForm";
import { getCreativeAssetAvailability } from "@/lib/media/manifest";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a creator marketing inquiry for your brand, live event, or college directly with Yaazh Influence. Review privacy handling and direct contact options.",
};

interface ContactPageProps {
  searchParams?: Promise<{ goal?: string | string[] }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const brand = getPublicBrandConfig();
  const assets = getCreativeAssetAvailability();
  const contactBanner = assets.images["contact-banner"];

  const resolvedParams = searchParams ? await searchParams : undefined;
  const rawGoal = Array.isArray(resolvedParams?.goal)
    ? resolvedParams.goal[0]
    : resolvedParams?.goal;

  const initialGoal =
    rawGoal && (CAMPAIGN_GOALS as readonly string[]).includes(rawGoal)
      ? (rawGoal as CampaignGoal)
      : undefined;

  return (
    <>
      <section className="studio-grid-bg border-b border-border-warm bg-canvas py-16 sm:py-22">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className={contactBanner?.existsOnDisk ? "lg:col-span-7" : "lg:col-span-10"}>
              <div className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
                <span className="h-1.5 w-1.5 rounded-full bg-spark" aria-hidden="true" />
                <span>Contact &amp; Inquiries</span>
              </div>
              <MaskText
                as="h1"
                lines={["Discuss a creator campaign", "for your brand, event, or college"]}
                className="mt-5 max-w-4xl font-display text-[clamp(2.25rem,4.6vw,4rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink text-balance"
              />
              <p className="mt-6 max-w-2xl text-[clamp(1.0625rem,1.25vw,1.2rem)] leading-[1.58] text-ink-muted">
                Share your launch window, influencer event schedule, or admissions wave. You work
                directly with {brand.founderDisplayRef} from initial scoping to final post-campaign
                reporting.
              </p>
            </div>

            {contactBanner?.existsOnDisk && (
              <div className="lg:col-span-5">
                <EditorialReveal variant="clipMask">
                  <figure className="overflow-hidden rounded-2xl border border-border-warm bg-elevated p-2 shadow-[0_14px_40px_rgba(10,14,23,0.06)]">
                    <div className="aspect-[16/9] w-full overflow-hidden rounded-xl">
                      <Image
                        src={contactBanner.publicUrl}
                        alt="Illustrative sunlit academic campus walkway"
                        width={contactBanner.width ?? 1376}
                        height={contactBanner.height ?? 768}
                        priority
                        placeholder={contactBanner.blurDataURL ? "blur" : "empty"}
                        blurDataURL={contactBanner.blurDataURL}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </figure>
                </EditorialReveal>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-canvas py-16 sm:py-22">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <InquiryForm brand={brand} initialGoal={initialGoal} />
        </div>
      </section>
    </>
  );
}
