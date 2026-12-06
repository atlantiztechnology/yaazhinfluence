"use client";

import type { ReactNode } from "react";

/**
 * Animates <main> route entries smoothly via pure CSS transform (opacity stays 1
 * immediately for LCP/reduced-motion tests with zero SSR/client hydration branching).
 */
export function Template({ children }: { children: ReactNode }) {
  return (
    <div className="motion-safe:animate-[fade-in-up_260ms_cubic-bezier(0.22,1,0.36,1)]">
      {children}
    </div>
  );
}

export default Template;
