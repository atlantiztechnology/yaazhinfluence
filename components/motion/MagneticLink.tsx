"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import Link, { type LinkProps } from "next/link";

interface MagneticLinkProps extends LinkProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Accessible Next.js Link with magnetic pointer displacement on fine pointers.
 * Renders direct Link element with zero wrapper motion tags so reduced-motion
 * DOM and initial hydration remain 100% deterministic at opacity: 1.
 */
export function MagneticLink({
  children,
  className = "",
  strength = 6,
  ...linkProps
}: MagneticLinkProps) {
  const linkRef = useRef<HTMLAnchorElement | null>(null);

  function handlePointerMove(event: React.PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || !linkRef.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = linkRef.current.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    linkRef.current.style.transform = `translate3d(${(relX * strength * 2).toFixed(1)}px, ${(
      relY *
      strength *
      2
    ).toFixed(1)}px, 0)`;
  }

  function handlePointerLeave() {
    if (linkRef.current) {
      linkRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  }

  return (
    <Link
      ref={linkRef}
      {...linkProps}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
    >
      {children}
    </Link>
  );
}

export const Magnetic = MagneticLink;
