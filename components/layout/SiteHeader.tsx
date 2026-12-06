"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import type { PublicBrandConfig } from "@/content/brand";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { DURATIONS, EASE_ENTRANCE, SPRING_INTERACTIVE } from "@/lib/motion";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/contact", label: "Contact" },
] as const;

interface SiteHeaderProps {
  brand: PublicBrandConfig;
}

/**
 * Shared studio header: hides on scroll down, returns on scroll up, glass blur
 * after scroll, animated layoutId nav underline, skip link, and staggered mobile
 * drawer with Escape close & focus restoration.
 */
export function SiteHeader({ brand }: SiteHeaderProps) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [openOnPathname, setOpenOnPathname] = useState<string | null>(null);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const mobileOpen = openOnPathname === pathname;
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement | null>(null);
  const wasOpenRef = useRef(false);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 16);

    if (mobileOpen || shouldReduceMotion) {
      setHiddenOnScroll(false);
      return;
    }

    if (latest > 120 && latest > previous + 4) {
      setHiddenOnScroll(true);
    } else if (latest < previous - 4 || latest <= 80) {
      setHiddenOnScroll(false);
    }
  });

  useEffect(() => {
    if (mobileOpen) {
      wasOpenRef.current = true;
      firstMobileLinkRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setOpenOnPathname(null);
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      toggleButtonRef.current?.focus();
    }
  }, [mobileOpen]);

  return (
    <motion.header
      animate={
        shouldReduceMotion
          ? { y: 0 }
          : { y: hiddenOnScroll ? "-100%" : "0%" }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: DURATIONS.ui, ease: EASE_ENTRANCE }
      }
      className={`sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled
          ? "border-b border-border-warm bg-canvas/88 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.22)]"
          : "border-b border-border-subtle bg-canvas/95 backdrop-blur-md"
      }`}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center justify-between gap-4 px-5 sm:h-[74px] sm:px-8 lg:px-12">
        <Link
          href="/"
          className="group inline-flex min-w-0 items-center gap-3 rounded-full py-1 text-ink transition-editorial hover:text-cobalt-bright"
        >
          <span
            className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cobalt font-display text-xs font-extrabold tracking-tight text-white transition-transform duration-200 group-hover:scale-105"
            aria-hidden="true"
          >
            YI
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-spark ring-2 ring-canvas" />
          </span>
          <span
            translate="no"
            className="truncate font-display text-base font-bold tracking-tight sm:text-lg"
          >
            {brand.agencyName}
          </span>
        </Link>

        {/* Desktop Navigation (exact 5 routes) with sliding layoutId underline */}
        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-1 rounded-full border border-border-warm bg-elevated/90 p-1 shadow-[0_4px_20px_rgba(0,0,0,0.16)]">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative z-10 inline-flex items-center rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-200 touch-manipulation ${
                      isActive ? "text-white" : "text-ink/85 hover:text-cobalt-bright"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="header-active-pill"
                        transition={
                          shouldReduceMotion ? { duration: 0 } : SPRING_INTERACTIVE
                        }
                        className="absolute inset-0 -z-10 rounded-full bg-cobalt shadow-[0_4px_14px_rgba(41,73,255,0.45)]"
                        aria-hidden="true"
                      />
                    )}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle />
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-4 py-2 text-xs font-semibold text-white transition-editorial hover:bg-cobalt-hover touch-manipulation"
          >
            <span>Discuss a campaign</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          {/* Mobile Menu Toggle */}
          <button
            ref={toggleButtonRef}
            type="button"
            onClick={() =>
              setOpenOnPathname((prev) => (prev === pathname ? null : pathname))
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-warm bg-elevated text-ink transition-editorial hover:border-cobalt-bright touch-manipulation"
          >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="false"
            aria-label="Mobile navigation"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: DURATIONS.ui, ease: EASE_ENTRANCE }
            }
            className="overscroll-contain border-t border-border-warm bg-canvas px-5 pb-6 pt-4 shadow-xl md:hidden"
          >
            <nav aria-label="Mobile primary navigation">
              <ul className="flex flex-col gap-2">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <motion.li
                      key={item.href}
                      initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.24,
                              delay: idx * 0.04,
                              ease: EASE_ENTRANCE,
                            }
                      }
                    >
                      <Link
                        ref={idx === 0 ? firstMobileLinkRef : undefined}
                        href={item.href}
                        onClick={() => setOpenOnPathname(null)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-base font-semibold transition-editorial touch-manipulation ${
                          isActive
                            ? "border-cobalt bg-cobalt text-white"
                            : "border-border-warm bg-elevated text-ink hover:border-cobalt/50"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-4 w-4 opacity-70" aria-hidden="true" />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-4 border-t border-border-warm pt-4 text-xs text-ink-muted">
              <p>
                Press{" "}
                <kbd className="rounded border border-border-warm bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-ink">
                  Esc
                </kbd>{" "}
                to close menu.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
