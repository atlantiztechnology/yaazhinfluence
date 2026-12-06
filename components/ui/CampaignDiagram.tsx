import type { CampaignCaseStudy } from "@/content/campaigns";

interface CampaignDiagramProps {
  variant: CampaignCaseStudy["visualVariant"];
  className?: string;
}

/**
 * Abstract architectural SVG campaign diagrams styled for Deep Obsidian studio cards.
 * Never depicts faces, handles, or fake metrics.
 */
export function CampaignDiagram({
  variant,
  className = "h-full w-full bg-obsidian",
}: CampaignDiagramProps) {
  if (variant === "brief-flow") {
    return (
      <svg
        viewBox="0 0 400 250"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="400" height="250" fill="#080D1B" />
        <path d="M24 52H376M24 125H376M24 198H376" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <rect x="34" y="68" width="94" height="114" rx="8" fill="#121A30" stroke="rgba(255,255,255,0.16)" />
        <rect x="48" y="86" width="50" height="8" rx="2" fill="#F4F7FF" />
        <rect x="48" y="104" width="66" height="6" rx="2" fill="rgba(255,255,255,0.22)" />
        <rect x="48" y="118" width="54" height="6" rx="2" fill="rgba(255,255,255,0.14)" />
        <rect x="48" y="144" width="66" height="22" rx="4" fill="#17234B" />
        <path d="M134 125H158" stroke="#3B5BFF" strokeWidth="2" />
        <rect x="164" y="54" width="96" height="142" rx="8" fill="#121A30" stroke="#3B5BFF" />
        <circle cx="212" cy="96" r="18" fill="#17234B" stroke="#8CA4FF" strokeWidth="1.5" />
        <rect x="182" y="130" width="60" height="7" rx="2" fill="#F4F7FF" />
        <rect x="182" y="146" width="48" height="6" rx="2" fill="rgba(255,255,255,0.22)" />
        <rect x="182" y="162" width="56" height="6" rx="2" fill="rgba(255,255,255,0.14)" />
        <path d="M266 125H290" stroke="#FF5436" strokeWidth="2" />
        <rect x="296" y="76" width="76" height="98" rx="8" fill="#17234B" stroke="#8CA4FF" strokeOpacity="0.4" />
        <rect x="312" y="96" width="44" height="7" rx="2" fill="#F4F7FF" />
        <rect x="312" y="114" width="32" height="6" rx="2" fill="#8CA4FF" fillOpacity="0.65" />
        <rect x="312" y="132" width="44" height="24" rx="4" fill="#2949FF" />
      </svg>
    );
  }

  if (variant === "campus-pulse") {
    return (
      <svg
        viewBox="0 0 400 250"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="400" height="250" fill="#0A1020" />
        <circle cx="200" cy="125" r="88" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
        <circle
          cx="200"
          cy="125"
          r="58"
          stroke="#8CA4FF"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <circle cx="200" cy="125" r="24" fill="#2949FF" />
        <circle cx="200" cy="125" r="7" fill="#FF5436" />
        <rect x="44" y="42" width="96" height="44" rx="6" fill="#121A30" stroke="rgba(255,255,255,0.16)" />
        <rect x="58" y="56" width="52" height="6" rx="2" fill="#F4F7FF" />
        <rect x="58" y="68" width="68" height="5" rx="2" fill="rgba(255,255,255,0.22)" />
        <rect x="260" y="164" width="96" height="44" rx="6" fill="#121A30" stroke="#3B5BFF" />
        <rect x="274" y="178" width="56" height="6" rx="2" fill="#8CA4FF" />
        <rect x="274" y="190" width="64" height="5" rx="2" fill="rgba(255,255,255,0.22)" />
      </svg>
    );
  }

  if (variant === "launch-arc") {
    return (
      <svg
        viewBox="0 0 400 250"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="400" height="250" fill="#080D1B" />
        <path d="M36 196C112 184 184 134 364 54" stroke="#8CA4FF" strokeWidth="2.5" />
        <line x1="36" y1="196" x2="364" y2="196" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
        <rect x="56" y="148" width="44" height="48" rx="4" fill="#121A30" stroke="rgba(255,255,255,0.16)" />
        <rect x="138" y="120" width="44" height="76" rx="4" fill="#121A30" stroke="rgba(255,255,255,0.2)" />
        <rect x="220" y="92" width="44" height="104" rx="4" fill="#17234B" stroke="#3B5BFF" />
        <rect x="302" y="62" width="44" height="134" rx="4" fill="#2949FF" />
        <circle cx="364" cy="54" r="6" fill="#FF5436" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 250"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="400" height="250" fill="#0A1020" />
      <rect x="34" y="34" width="102" height="182" rx="8" fill="#121A30" stroke="rgba(255,255,255,0.14)" />
      <rect x="149" y="34" width="102" height="182" rx="8" fill="#17234B" stroke="#3B5BFF" />
      <rect x="264" y="34" width="102" height="182" rx="8" fill="#121A30" stroke="rgba(255,255,255,0.14)" />
      <rect x="48" y="52" width="74" height="86" rx="4" fill="#080D1B" />
      <rect x="163" y="52" width="74" height="86" rx="4" fill="#2949FF" fillOpacity="0.35" />
      <rect x="278" y="52" width="74" height="86" rx="4" fill="#080D1B" />
      <rect x="48" y="156" width="54" height="7" rx="2" fill="#F4F7FF" />
      <rect x="48" y="172" width="70" height="5" rx="2" fill="rgba(255,255,255,0.2)" />
      <rect x="163" y="156" width="58" height="7" rx="2" fill="#8CA4FF" />
      <rect x="163" y="172" width="68" height="5" rx="2" fill="rgba(255,255,255,0.25)" />
      <rect x="278" y="156" width="52" height="7" rx="2" fill="#F4F7FF" />
      <rect x="278" y="172" width="66" height="5" rx="2" fill="rgba(255,255,255,0.2)" />
    </svg>
  );
}
