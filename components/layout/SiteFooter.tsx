import Link from "next/link";
import { ArrowUpRight, Mail, MessageSquare, Phone } from "lucide-react";
import type { PublicBrandConfig } from "@/content/brand";

const FOOTER_ROUTES = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Campaign Work" },
  { href: "/contact", label: "Contact" },
] as const;

interface SiteFooterProps {
  brand: PublicBrandConfig;
}

/**
 * Shared studio footer in Obsidian contrast with exact 5 public routes,
 * configured direct channels only, optional service region, and privacy anchor.
 */
export function SiteFooter({ brand }: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-obsidian text-ink">
      <div className="mx-auto w-full max-w-[1360px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 font-display text-lg font-bold tracking-tight text-ink transition-editorial hover:text-cobalt-bright"
            >
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cobalt font-display text-xs font-extrabold text-white"
                aria-hidden="true"
              >
                YI
              </span>
              <span translate="no">{brand.agencyName}</span>
            </Link>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
              We plan, manage, and report on brand collaborations, influencer events,
              and higher-education campaigns—direct accountability from brief to final report.
            </p>

            {brand.serviceRegion && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-spark" aria-hidden="true" />
                <span>Service Region: {brand.serviceRegion}</span>
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-sm font-semibold text-ink">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_ROUTES.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="inline-flex items-center text-ink-muted transition-editorial hover:text-white"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-display text-sm font-semibold text-ink">
              Direct Contact &amp; Privacy
            </h2>

            <ul className="mt-4 space-y-3 text-sm">
              {brand.contactEmail && (
                <li>
                  <a
                    href={`mailto:${brand.contactEmail}`}
                    className="inline-flex items-center gap-2 font-medium text-ink transition-editorial hover:text-cobalt-bright"
                  >
                    <Mail className="h-4 w-4 text-cobalt-bright" aria-hidden="true" />
                    <span className="break-all">{brand.contactEmail}</span>
                  </a>
                </li>
              )}

              {brand.phoneUrl && (
                <li>
                  <a
                    href={brand.phoneUrl}
                    className="inline-flex items-center gap-2 font-medium text-ink transition-editorial hover:text-cobalt-bright"
                  >
                    <Phone className="h-4 w-4 text-cobalt-bright" aria-hidden="true" />
                    <span>{brand.phoneDisplay}</span>
                  </a>
                </li>
              )}

              {brand.whatsappUrl && (
                <li>
                  <a
                    href={brand.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-medium text-ink transition-editorial hover:text-cobalt-bright"
                  >
                    <MessageSquare className="h-4 w-4 text-cobalt-bright" aria-hidden="true" />
                    <span>WhatsApp · {brand.whatsappDisplay ?? "Chat Direct"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  </a>
                </li>
              )}

              {!brand.contactEmail && !brand.phoneUrl && !brand.whatsappUrl && (
                <li>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 font-semibold text-white underline decoration-cobalt-bright underline-offset-4 transition-editorial hover:text-cobalt-bright"
                  >
                    <span>Discuss a creator campaign</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
              )}

              <li className="pt-1">
                <Link
                  href="/contact#privacy-notice"
                  className="inline-flex items-center text-ink-muted underline decoration-white/25 underline-offset-4 transition-editorial hover:text-white"
                >
                  Privacy Notice &amp; Inquiry Handling
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <span className="tabular-nums">{currentYear}</span>{" "}
            <span translate="no">{brand.agencyName}</span>. Brand, event &amp; higher-education creator management.
          </p>
          <div className="flex flex-col gap-1 sm:items-end">
            <p>
              Partner:{" "}
              <span className="font-semibold text-ink" translate="no">
                Atlantiz Technology
              </span>
            </p>
            <p>
              Creator identities and private campaign records are never published without explicit authorization.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
