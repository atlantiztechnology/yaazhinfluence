"use client";

import { motion } from "motion/react";
import { Building2, Clapperboard, FileCheck2, Radio, Sparkles } from "lucide-react";
import { BorderBeam } from "@/components/motion/MagicPrimitives";

/**
 * Interactive Magic UI AnimatedBeam-inspired architecture diagram mapping how Yaazh Influence
 * connects Clients (Brands, Events & Colleges) -> Strategy Hub -> Creators & Events -> Reporting.
 */
export function AnimatedWorkflowBeam({ className = "" }: { className?: string }) {

  const leftNodes = [
    {
      label: "Brands & Product Drops",
      sub: "Retail, SaaS & Consumer",
      icon: Sparkles,
    },
    {
      label: "Live & Influencer Events",
      sub: "Summits, Pop-Ups & Fests",
      icon: Radio,
    },
    {
      label: "Colleges · Core Pillar",
      sub: "Admissions & Campuses",
      icon: Building2,
    },
  ];

  const rightNodes = [
    {
      label: "Pre-Launch Sign-Off",
      sub: "Scripts, Cuts & Disclosures",
      icon: FileCheck2,
    },
    {
      label: "Production & Reporting",
      sub: "Creator Reels & Verified Logs",
      icon: Clapperboard,
    },
  ];

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/15 bg-[#0E1525] p-6 text-white shadow-[0_24px_64px_rgba(10,14,23,0.38)] sm:p-8 ${className}`}
    >
      <BorderBeam durationSeconds={8} />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#FF5436]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-white/80">
            Campaign Operating Spine
          </p>
        </div>
        <span className="rounded-full border border-cobalt/40 bg-cobalt/20 px-3 py-1 text-[11px] font-semibold text-white">
          Brands · Events · College Core
        </span>
      </div>

      {/* Desktop Animated SVG Beam Matrix */}
      <div className="relative z-10 mt-6 grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
        {/* Input Verticals */}
        <div className="space-y-3 lg:col-span-4">
          {leftNodes.map((node) => {
            const Icon = node.icon;
            return (
              <div
                key={node.label}
                className="flex items-center gap-3 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cobalt/25 text-[#8EA2FF]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-white">
                    {node.label}
                  </p>
                  <p className="truncate text-[11px] text-white/65">{node.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Animated Hub + SVG Beams */}
        <div className="relative flex flex-col items-center justify-center py-2 lg:col-span-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 260 120"
            className="hidden h-24 w-full lg:block"
            fill="none"
          >
            <path
              d="M 10 20 C 80 20, 90 60, 130 60"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />
            <path
              d="M 10 60 L 130 60"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />
            <path
              d="M 10 100 C 80 100, 90 60, 130 60"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />
            <path
              d="M 130 60 C 175 60, 185 32, 250 32"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />
            <path
              d="M 130 60 C 175 60, 185 88, 250 88"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />

            <g className="motion-reduce:hidden">
              <motion.path
                d="M 10 20 C 80 20, 90 60, 130 60"
                stroke="#2440FF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="18 110"
                animate={{ strokeDashoffset: [128, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              />
              <motion.path
                d="M 10 60 L 130 60"
                stroke="#FF5436"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="18 110"
                animate={{ strokeDashoffset: [128, 0] }}
                transition={{ duration: 2.0, delay: 0.4, repeat: Infinity, ease: "linear" }}
              />
              <motion.path
                d="M 10 100 C 80 100, 90 60, 130 60"
                stroke="#2440FF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="18 110"
                animate={{ strokeDashoffset: [128, 0] }}
                transition={{ duration: 2.4, delay: 0.8, repeat: Infinity, ease: "linear" }}
              />
              <motion.path
                d="M 130 60 C 175 60, 185 32, 250 32"
                stroke="#2440FF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="18 110"
                animate={{ strokeDashoffset: [128, 0] }}
                transition={{ duration: 2.1, delay: 0.3, repeat: Infinity, ease: "linear" }}
              />
              <motion.path
                d="M 130 60 C 175 60, 185 88, 250 88"
                stroke="#FF5436"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="18 110"
                animate={{ strokeDashoffset: [128, 0] }}
                transition={{ duration: 2.3, delay: 0.7, repeat: Infinity, ease: "linear" }}
              />
            </g>
          </svg>

          <div className="relative flex flex-col items-center rounded-2xl border border-cobalt/50 bg-cobalt px-4 py-3 text-center shadow-[0_0_32px_rgba(36,64,255,0.45)] lg:-mt-16">
            <span className="font-display text-sm font-extrabold tracking-tight text-white">
              Yaazh Command
            </span>
            <span className="text-[11px] font-medium text-white/85">
              Single Point Accountability
            </span>
          </div>
        </div>

        {/* Output Deliverables */}
        <div className="space-y-3 lg:col-span-4">
          {rightNodes.map((node) => {
            const Icon = node.icon;
            return (
              <div
                key={node.label}
                className="flex items-center gap-3 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-3"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF5436]/20 text-[#FF8A75]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-white">
                    {node.label}
                  </p>
                  <p className="truncate text-[11px] text-white/65">{node.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
