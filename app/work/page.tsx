import type { Metadata } from "next";
import { getPublicCampaigns, type CampaignType } from "@/content/campaigns";
import { WorkShowcase } from "@/components/sections/WorkShowcase";
import { MaskText } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Campaign Work",
  description:
    "Approved creator, influencer event, and higher-education campaign case studies, execution summaries, and verified reporting metrics.",
};

const VALID_TYPES: readonly CampaignType[] = [
  "admissions",
  "events",
  "programs",
  "storytelling",
];

interface WorkPageProps {
  searchParams?: Promise<{ type?: string | string[]; case?: string | string[] }>;
}

export default async function WorkPage({ searchParams }: WorkPageProps) {
  const { campaigns, isDemoMode } = await getPublicCampaigns();
  const resolved = searchParams ? await searchParams : undefined;
  const rawType = Array.isArray(resolved?.type) ? resolved.type[0] : resolved?.type;
  const rawCase = Array.isArray(resolved?.case) ? resolved.case[0] : resolved?.case;

  const initialFilter =
    rawType && (VALID_TYPES as readonly string[]).includes(rawType)
      ? (rawType as CampaignType)
      : "all";

  const matchedCase = rawCase
    ? campaigns.find((c) => c.id === rawCase || c.slug === rawCase)
    : undefined;

  return (
    <>
      <section className="studio-grid-bg border-b border-border-warm bg-canvas py-14 sm:py-20">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <p className="font-display text-sm font-semibold text-cobalt-bright">
            Campaign Work
          </p>
          <MaskText
            as="h1"
            lines={["Approved brand, event", "& institutional campaigns"]}
            className="mt-3 max-w-4xl font-display text-[clamp(2.25rem,4.6vw,4rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-ink text-balance"
          />
          <p className="mt-6 max-w-2xl text-[clamp(1.0625rem,1.25vw,1.2rem)] leading-[1.58] text-ink-muted">
            Filter by campaign track and expand any entry inline to review the campaign
            objective, our agency role, execution summary, and verified reporting metrics.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <WorkShowcase
            campaigns={campaigns}
            isDemoMode={isDemoMode}
            initialFilter={initialFilter}
            initialExpandedId={matchedCase?.id ?? null}
          />
        </div>
      </section>
    </>
  );
}
