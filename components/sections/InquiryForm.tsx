"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  Phone,
} from "lucide-react";
import type { PublicBrandConfig } from "@/content/brand";
import {
  CAMPAIGN_GOALS,
  CAMPAIGN_GOAL_LABELS,
  inquirySchema,
  type CampaignGoal,
} from "@/lib/validation/inquiry";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";
import { BorderBeam } from "@/components/motion/MagicPrimitives";

interface InquiryFormProps {
  brand: PublicBrandConfig;
  initialGoal?: CampaignGoal;
}

type FieldName =
  | "name"
  | "college"
  | "workEmail"
  | "campaignGoal"
  | "phone"
  | "timeline"
  | "budgetRange"
  | "message"
  | "consent";

interface FormState {
  name: string;
  college: string;
  workEmail: string;
  campaignGoal: CampaignGoal;
  phone: string;
  timeline: string;
  budgetRange: string;
  message: string;
  website: string;
  consent: boolean;
}

type SubmissionStatus = "idle" | "submitting" | "success" | "error";

const INITIAL_FORM = (goal?: CampaignGoal): FormState => ({
  name: "",
  college: "",
  workEmail: "",
  campaignGoal: goal ?? "admissions",
  phone: "",
  timeline: "",
  budgetRange: "",
  message: "",
  website: "",
  consent: false,
});

/**
 * Accessible college campaign inquiry form with client/server validation parity,
 * honeypot spam protection, status focus management, input preservation on error,
 * disabled fallback when unconfigured, and inline #privacy-notice section.
 */
export function InquiryForm({ brand, initialGoal }: InquiryFormProps) {
  const shouldReduceMotion = useReducedMotion();
  const [form, setForm] = useState<FormState>(() => INITIAL_FORM(initialGoal));
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  const completedRequiredCount = [
    form.name.trim().length >= 2,
    form.college.trim().length >= 2,
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.workEmail.trim()),
    Boolean(form.campaignGoal),
    form.message.trim().length >= 10,
    form.consent,
  ].filter(Boolean).length;
  const progressRatio = completedRequiredCount / 6;

  const statusRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const pendingStatusFocusRef = useRef(false);

  useEffect(() => {
    if (
      pendingStatusFocusRef.current &&
      (status === "success" || status === "error")
    ) {
      pendingStatusFocusRef.current = false;
      statusRef.current?.focus();
    }
  }, [status, statusMessage]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as FieldName];
        return next;
      });
    }
  };

  const focusStatus = () => {
    pendingStatusFocusRef.current = true;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!brand.inquiryEnabled || status === "submitting") return;

    const payload = {
      name: form.name.trim(),
      college: form.college.trim(),
      workEmail: form.workEmail.trim(),
      campaignGoal: form.campaignGoal,
      phone: form.phone.trim() || undefined,
      timeline: form.timeline.trim() || undefined,
      budgetRange: form.budgetRange.trim() || undefined,
      message: form.message.trim(),
      website: form.website,
      consent: form.consent,
    };

    const parsed = inquirySchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Partial<Record<FieldName, string>> = {};
      let firstInvalidField: FieldName | null = null;

      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldName | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
          if (!firstInvalidField) firstInvalidField = key;
        }
      }

      setErrors(nextErrors);
      setStatus("error");
      setStatusMessage("Please review the highlighted fields below and try again.");

      if (firstInvalidField) {
        const target = formRef.current?.querySelector<HTMLElement>(
          `[name="${firstInvalidField}"]`
        );
        if (target) {
          target.focus();
        } else {
          focusStatus();
        }
      } else {
        focusStatus();
      }
      return;
    }

    setErrors({});
    setStatus("submitting");
    setStatusMessage("");

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      let body: {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: Partial<Record<FieldName, string>>;
      } = {};

      try {
        body = (await response.json()) as typeof body;
      } catch {
        body = {};
      }

      if (!response.ok) {
        if (body.fieldErrors) {
          setErrors(body.fieldErrors);
        }
        setStatus("error");
        setStatusMessage(
          body.error ??
            "We could not deliver your inquiry right now. Your details have been preserved—please review and retry or use a direct contact channel."
        );
        focusStatus();
        return;
      }

      setStatus("success");
      setStatusMessage(
        body.message ??
          "Thank you. Your institutional inquiry has been received and routed directly to the agency inbox."
      );
      setForm(INITIAL_FORM(initialGoal));
      focusStatus();
    } catch {
      setStatus("error");
      setStatusMessage(
        "Network error while sending your inquiry. Your inputs have been preserved—please check your connection and try again."
      );
      focusStatus();
    }
  };

  return (
    <div className="space-y-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Column: Form or Disabled Fallback */}
        <div className="lg:col-span-7">
          {!brand.inquiryEnabled ? (
            <div className="rounded-2xl border border-border-warm bg-elevated p-6 shadow-[0_10px_32px_rgba(0,0,0,0.3)] sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
                <Lock className="h-3.5 w-3.5 text-cobalt-bright" aria-hidden="true" />
                Online Form Temporarily Disabled
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
                Direct partner &amp; institutional contact
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Online form submission is disabled because the server email delivery channel is
                currently unconfigured in this environment. Please reach out directly using the
                configured contact channels on this page.
              </p>

              {(brand.contactEmail || brand.phoneUrl || brand.whatsappUrl) ? (
                <div className="mt-6 flex flex-wrap gap-3">
                  {brand.contactEmail && (
                    <a
                      href={`mailto:${brand.contactEmail}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-cobalt px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(41,73,255,0.28)] transition-all hover:-translate-y-0.5 hover:bg-cobalt-hover"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Email {brand.contactEmail}</span>
                    </a>
                  )}
                  {brand.phoneUrl && (
                    <a
                      href={brand.phoneUrl}
                      className="inline-flex items-center gap-2 rounded-xl border border-border-warm bg-canvas px-5 py-3 text-sm font-semibold text-ink transition-all hover:border-cobalt-bright/50"
                    >
                      <Phone className="h-4 w-4 text-cobalt-bright" aria-hidden="true" />
                      <span>Call {brand.phoneDisplay}</span>
                    </a>
                  )}
                  {brand.whatsappUrl && (
                    <a
                      href={brand.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-border-warm bg-canvas px-5 py-3 text-sm font-semibold text-ink transition-all hover:border-cobalt-bright/50"
                    >
                      <MessageSquare className="h-4 w-4 text-cobalt-bright" aria-hidden="true" />
                      <span>WhatsApp · {brand.whatsappDisplay ?? "Inquiry"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-5 rounded-xl border border-border-subtle bg-surface/65 p-4 text-sm text-ink">
                  Direct agency email and WhatsApp links have not yet been configured for this
                  deployment.
                </p>
              )}
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl border border-border-warm bg-elevated p-6 shadow-[0_10px_32px_rgba(0,0,0,0.3)] sm:p-8">
              <BorderBeam durationSeconds={10} />
              <div className="relative z-10 border-b border-border-subtle pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
                    <span className="h-1.5 w-1.5 rounded-full bg-spark" aria-hidden="true" />
                    Campaign Inquiry Brief
                  </span>
                  <span
                    data-testid="inquiry-progress"
                    data-completed={completedRequiredCount}
                    className="tabular-nums text-xs font-semibold text-ink-muted"
                  >
                    {completedRequiredCount}/6 required completed
                  </span>
                </div>

                {/* Form Completion Progress Track */}
                <div
                  aria-hidden="true"
                  className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface"
                >
                  <motion.div
                    data-testid="inquiry-progress-fill"
                    initial={false}
                    animate={{ scaleX: progressRatio }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 280, damping: 30 }
                    }
                    style={{ transformOrigin: "left" }}
                    className="h-full w-full rounded-full bg-cobalt"
                  />
                </div>

                <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
                  Tell us about your upcoming launch, event, or campus cycle
                </h2>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Inquiries go directly to {brand.founderDisplayRef}—never to a public creator
                  directory.
                </p>
              </div>

              {/* Status Banner (aria-live + focusable) */}
              {(status === "success" || status === "error") && statusMessage && (
                <motion.div
                  ref={statusRef}
                  tabIndex={-1}
                  role={status === "error" ? "alert" : "status"}
                  aria-live="polite"
                  initial={
                    shouldReduceMotion
                      ? false
                      : status === "error"
                        ? { opacity: 0, x: -6 }
                        : { opacity: 0, y: 6 }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : status === "error"
                        ? { opacity: 1, x: [0, -6, 6, -4, 4, 0] }
                        : { opacity: 1, y: 0 }
                  }
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: status === "error" ? 0.36 : 0.24, ease: EDITORIAL_EASE }
                  }
                  className={`mt-6 rounded-xl border p-4 focus:outline-none ${
                    status === "success"
                      ? "border-[var(--success)]/40 bg-[var(--success-bg)] text-[var(--success)]"
                      : "border-[var(--error)]/40 bg-[var(--error-bg)] text-[var(--error)]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {status === "success" ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden="true"
                      >
                        <motion.circle
                          cx="12"
                          cy="12"
                          r="9"
                          initial={shouldReduceMotion ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { duration: 0.35, ease: EDITORIAL_EASE }
                          }
                        />
                        <motion.path
                          d="m9 12 2 2 4-4"
                          initial={shouldReduceMotion ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { duration: 0.28, delay: 0.16, ease: EDITORIAL_EASE }
                          }
                        />
                      </svg>
                    ) : (
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    )}
                    <div className="text-sm font-medium leading-relaxed">{statusMessage}</div>
                  </div>
                </motion.div>
              )}

              <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                {/* Offscreen Honeypot */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden"
                >
                  <label htmlFor="inquiry-website">Website</label>
                  <input
                    id="inquiry-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => updateField("website", e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Name */}
                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="block text-sm font-semibold text-ink"
                    >
                      Your Name <span className="text-cobalt-bright">*</span>
                    </label>
                    <input
                      id="inquiry-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Full name & title…"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "inquiry-name-error" : undefined}
                      className={`mt-1.5 w-full rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all focus:outline-none focus:ring-2 ${
                        errors.name
                          ? "border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/25"
                          : "border-border-warm hover:border-cobalt-bright/45 focus:border-cobalt-bright focus:ring-cobalt/25"
                      }`}
                    />
                    {errors.name && (
                      <p id="inquiry-name-error" className="mt-1.5 text-xs font-medium text-[var(--error)]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Brand / Organization / College */}
                  <div>
                    <label
                      htmlFor="inquiry-college"
                      className="block text-sm font-semibold text-ink"
                    >
                      Brand, Organization, or College <span className="text-cobalt-bright">*</span>
                    </label>
                    <input
                      id="inquiry-college"
                      name="college"
                      type="text"
                      required
                      autoComplete="organization"
                      placeholder="Brand, event organizer, or college name…"
                      value={form.college}
                      onChange={(e) => updateField("college", e.target.value)}
                      aria-invalid={Boolean(errors.college)}
                      aria-describedby={errors.college ? "inquiry-college-error" : undefined}
                      className={`mt-1.5 w-full rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all focus:outline-none focus:ring-2 ${
                        errors.college
                          ? "border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/25"
                          : "border-border-warm hover:border-cobalt-bright/45 focus:border-cobalt-bright focus:ring-cobalt/25"
                      }`}
                    />
                    {errors.college && (
                      <p
                        id="inquiry-college-error"
                        className="mt-1.5 text-xs font-medium text-[var(--error)]"
                      >
                        {errors.college}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Work Email */}
                  <div>
                    <label
                      htmlFor="inquiry-email"
                      className="block text-sm font-semibold text-ink"
                    >
                      Work Email <span className="text-cobalt-bright">*</span>
                    </label>
                    <input
                      id="inquiry-email"
                      name="workEmail"
                      type="email"
                      inputMode="email"
                      required
                      autoComplete="email"
                      spellCheck={false}
                      placeholder="marketing@brand.com or admissions@college.edu…"
                      value={form.workEmail}
                      onChange={(e) => updateField("workEmail", e.target.value)}
                      aria-invalid={Boolean(errors.workEmail)}
                      aria-describedby={errors.workEmail ? "inquiry-email-error" : undefined}
                      className={`mt-1.5 w-full rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all focus:outline-none focus:ring-2 ${
                        errors.workEmail
                          ? "border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/25"
                          : "border-border-warm hover:border-cobalt-bright/45 focus:border-cobalt-bright focus:ring-cobalt/25"
                      }`}
                    />
                    {errors.workEmail && (
                      <p
                        id="inquiry-email-error"
                        className="mt-1.5 text-xs font-medium text-[var(--error)]"
                      >
                        {errors.workEmail}
                      </p>
                    )}
                  </div>

                  {/* Campaign Goal */}
                  <div>
                    <label
                      htmlFor="inquiry-goal"
                      className="block text-sm font-semibold text-ink"
                    >
                      Campaign Goal <span className="text-cobalt-bright">*</span>
                    </label>
                    <select
                      id="inquiry-goal"
                      name="campaignGoal"
                      autoComplete="off"
                      value={form.campaignGoal}
                      onChange={(e) => updateField("campaignGoal", e.target.value as CampaignGoal)}
                      aria-invalid={Boolean(errors.campaignGoal)}
                      aria-describedby={errors.campaignGoal ? "inquiry-goal-error" : undefined}
                      className={`mt-1.5 w-full rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink transition-all focus:outline-none focus:ring-2 ${
                        errors.campaignGoal
                          ? "border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/25"
                          : "border-border-warm hover:border-cobalt-bright/45 focus:border-cobalt-bright focus:ring-cobalt/25"
                      }`}
                    >
                      {CAMPAIGN_GOALS.map((goal) => (
                        <option key={goal} value={goal} className="bg-surface text-ink">
                          {CAMPAIGN_GOAL_LABELS[goal]}
                        </option>
                      ))}
                    </select>
                    {errors.campaignGoal && (
                      <p id="inquiry-goal-error" className="mt-1.5 text-xs font-medium text-[var(--error)]">
                        {errors.campaignGoal}
                      </p>
                    )}
                  </div>
                </div>

                {/* Optional Scope Context */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="inquiry-phone"
                      className="block text-sm font-medium text-ink"
                    >
                      Phone (Optional)
                    </label>
                    <input
                      id="inquiry-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+91 98000 00000…"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "inquiry-phone-error" : undefined}
                      className="mt-1.5 w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all hover:border-cobalt-bright/45 focus:border-cobalt-bright focus:outline-none focus:ring-2 focus:ring-cobalt/25"
                    />
                    {errors.phone && (
                      <p id="inquiry-phone-error" className="mt-1.5 text-xs font-medium text-[var(--error)]">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-timeline"
                      className="block text-sm font-medium text-ink"
                    >
                      Timeline (Optional)
                    </label>
                    <input
                      id="inquiry-timeline"
                      name="timeline"
                      type="text"
                      autoComplete="off"
                      placeholder="Launch or event dates…"
                      value={form.timeline}
                      onChange={(e) => updateField("timeline", e.target.value)}
                      aria-invalid={Boolean(errors.timeline)}
                      aria-describedby={errors.timeline ? "inquiry-timeline-error" : undefined}
                      className="mt-1.5 w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all hover:border-cobalt-bright/45 focus:border-cobalt-bright focus:outline-none focus:ring-2 focus:ring-cobalt/25"
                    />
                    {errors.timeline && (
                      <p
                        id="inquiry-timeline-error"
                        className="mt-1.5 text-xs font-medium text-[var(--error)]"
                      >
                        {errors.timeline}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-budget"
                      className="block text-sm font-medium text-ink"
                    >
                      Budget Range (Optional)
                    </label>
                    <input
                      id="inquiry-budget"
                      name="budgetRange"
                      type="text"
                      autoComplete="off"
                      placeholder="e.g. ₹2L–₹5L…"
                      value={form.budgetRange}
                      onChange={(e) => updateField("budgetRange", e.target.value)}
                      aria-invalid={Boolean(errors.budgetRange)}
                      aria-describedby={errors.budgetRange ? "inquiry-budget-error" : undefined}
                      className="mt-1.5 w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all hover:border-cobalt-bright/45 focus:border-cobalt-bright focus:outline-none focus:ring-2 focus:ring-cobalt/25"
                    />
                    {errors.budgetRange && (
                      <p
                        id="inquiry-budget-error"
                        className="mt-1.5 text-xs font-medium text-[var(--error)]"
                      >
                        {errors.budgetRange}
                      </p>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="inquiry-message"
                    className="block text-sm font-semibold text-ink"
                  >
                    Campaign Brief &amp; Objectives <span className="text-cobalt-bright">*</span>
                  </label>
                  <textarea
                    id="inquiry-message"
                    name="message"
                    rows={4}
                    required
                    autoComplete="off"
                    placeholder="Share launch goals, event or campus dates, and approval timelines…"
                    value={form.message}
                    onChange={(e) => updateField("message", e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "inquiry-message-error" : undefined}
                    className={`mt-1.5 w-full rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all focus:outline-none focus:ring-2 ${
                      errors.message
                        ? "border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/25"
                        : "border-border-warm hover:border-cobalt-bright/45 focus:border-cobalt-bright focus:ring-cobalt/25"
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="inquiry-message-error"
                      className="mt-1.5 text-xs font-medium text-[var(--error)]"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Consent Checkbox (shared hit target) */}
                <div>
                  <label
                    htmlFor="inquiry-consent"
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-border-warm bg-canvas/85 p-4 text-sm text-ink transition-all hover:border-cobalt/40"
                  >
                    <input
                      id="inquiry-consent"
                      name="consent"
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => updateField("consent", e.target.checked)}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? "inquiry-consent-error" : undefined}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-warm accent-cobalt"
                    />
                    <span className="leading-relaxed text-ink-muted">
                      I consent to <span translate="no">{brand.agencyName}</span> using these
                      details solely to respond to this campaign inquiry, as described in
                      the{" "}
                      <a
                        href="#privacy-notice"
                        className="font-semibold text-cobalt-bright underline underline-offset-2"
                      >
                        privacy notice
                      </a>
                      . <span className="text-cobalt-bright">*</span>
                    </span>
                  </label>
                  {errors.consent && (
                    <p
                      id="inquiry-consent-error"
                      className="mt-1.5 text-xs font-medium text-[var(--error)]"
                    >
                      {errors.consent}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cobalt px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(41,73,255,0.28)] transition-all hover:-translate-y-0.5 hover:bg-cobalt-hover disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-75 sm:w-auto touch-manipulation"
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending Inquiry…</span>
                      </>
                    ) : (
                      <span>Submit Campaign Inquiry</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Right Column: Direct Agency Channels & What Happens Next */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-border-warm bg-surface p-6 sm:p-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-cobalt/35 bg-cobalt-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-cobalt-bright">
              Direct Channels
            </span>
            <h2 className="mt-3 font-display text-xl font-bold tracking-tight text-ink">
              Speak directly with {brand.founderDisplayRef}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Every inquiry is handled by agency leadership—never routed to external creator
              directories or automated sales queues.
            </p>

            {(brand.contactEmail || brand.phoneUrl || brand.whatsappUrl) ? (
              <ul className="mt-5 space-y-3">
                {brand.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${brand.contactEmail}`}
                      className="flex items-center justify-between rounded-xl border border-border-warm bg-elevated px-4 py-3 text-sm font-semibold text-ink transition-all hover:border-cobalt-bright hover:text-cobalt-bright"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Mail className="h-4 w-4 shrink-0 text-cobalt-bright" aria-hidden="true" />
                        <span className="truncate">{brand.contactEmail}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                )}

                {brand.phoneUrl && (
                  <li>
                    <a
                      href={brand.phoneUrl}
                      className="flex items-center justify-between rounded-xl border border-border-warm bg-elevated px-4 py-3 text-sm font-semibold text-ink transition-all hover:border-cobalt-bright hover:text-cobalt-bright"
                    >
                      <span className="flex items-center gap-2.5">
                        <Phone
                          className="h-4 w-4 shrink-0 text-cobalt-bright"
                          aria-hidden="true"
                        />
                        <span>Call {brand.phoneDisplay}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                )}

                {brand.whatsappUrl && (
                  <li>
                    <a
                      href={brand.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-border-warm bg-elevated px-4 py-3 text-sm font-semibold text-ink transition-all hover:border-cobalt-bright hover:text-cobalt-bright"
                    >
                      <span className="flex items-center gap-2.5">
                        <MessageSquare
                          className="h-4 w-4 shrink-0 text-cobalt-bright"
                          aria-hidden="true"
                        />
                        <span>WhatsApp · {brand.whatsappDisplay ?? "Direct"}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-5 rounded-xl border border-border-warm bg-elevated p-4 text-sm text-ink-muted">
                Direct email and WhatsApp channels will appear here once configured for your
                deployment.
              </p>
            )}

            {brand.serviceRegion && (
              <p className="mt-5 border-t border-border-warm pt-4 text-xs font-medium text-ink-muted">
                Primary Service Region:{" "}
                <span className="font-semibold text-ink">{brand.serviceRegion}</span>
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-border-warm bg-elevated p-6 shadow-[0_6px_24px_rgba(0,0,0,0.28)] sm:p-7">
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted">
              What Happens After You Write
            </h3>
            <ol className="mt-4 space-y-3.5 text-sm leading-relaxed text-ink">
              <li className="flex items-start gap-3">
                <span className="tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cobalt-soft font-display text-xs font-bold text-cobalt-bright">
                  01
                </span>
                <span>We review your launch window, event schedule, or academic calendar and approval needs.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cobalt-soft font-display text-xs font-bold text-cobalt-bright">
                  02
                </span>
                <span>
                  We schedule a short scoping call directly with {brand.founderDisplayRef}.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cobalt-soft font-display text-xs font-bold text-cobalt-bright">
                  03
                </span>
                <span>
                  You receive a structured campaign plan with deliverables and reporting criteria.
                </span>
              </li>
            </ol>
          </div>
        </aside>
      </div>

      {/* Inline Privacy Notice on /contact */}
      <section
        id="privacy-notice"
        aria-labelledby="privacy-notice-heading"
        className="scroll-mt-24 rounded-2xl border border-border-warm bg-surface p-6 sm:p-8"
      >
        <p className="tabular-nums text-xs font-semibold uppercase tracking-[0.1em] text-cobalt-bright">
          Privacy Notice &amp; Creator Governance
        </p>
        <h2
          id="privacy-notice-heading"
          className="mt-2 font-display text-xl font-bold tracking-tight text-ink"
        >
          How we handle campaign inquiries
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 text-sm leading-relaxed text-ink-muted md:grid-cols-3">
          <div>
            <h3 className="font-semibold text-ink">Purpose Limitation</h3>
            <p className="mt-1.5">
              Details submitted through this form (name, brand/organization, work email, optional phone,
              and campaign brief) are used strictly to respond to your inquiry and scope potential
              campaigns.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-ink">Direct Agency Routing</h3>
            <p className="mt-1.5">
              Inquiries are delivered exclusively to <span translate="no">{brand.agencyName}</span>
              ’s configured agency inbox. We do not sell inquiry details or share them with
              third-party brokers.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-ink">No Public Creator Directory</h3>
            <p className="mt-1.5">
              Creator identities, personal handles, and contact details are never exposed on this
              website or shared without formal campaign contracting and disclosure compliance.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
