import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { FaBrain, FaGithub, FaLinkedin, FaPaperPlane } from "react-icons/fa";
import { SiX } from "react-icons/si";
import { FiCheck, FiMessageSquare } from "react-icons/fi";
import Navbar from "../components/Navbar";
import {
  LiquidChatOrb,
  LiquidGlassCard,
  LiquidGlassPill,
  LiquidLensFilter,
} from "../components/LiquidGlass";
import { useCardLensMap } from "../hooks/useLensMap";
import api from "../api/axios";
import { COLLABORATE_SCHEMA, PAGE_SEO, setPageMetadata } from "../seo";
import freelanceChatContext from "../data/freelanceChatContext";

const ChatModal = lazy(() => import("../components/ChatModal"));
const AsciiKoiCanvas = lazy(() => import("../components/AsciiKoiCanvas"));
const LiquidGlassCursor = lazy(() => import("../components/LiquidGlassCursor"));
const PixelCard = lazy(() => import("../components/PixelCard"));

const EASE = [0.22, 1, 0.36, 1] as const;
const MAX_MESSAGE_LEN = 3500;
const isInquiryRateLimited = () =>
  Date.now() - Number(localStorage.getItem("lastInquiry") ?? 0) < 30_000;
const recordInquirySent = () => localStorage.setItem("lastInquiry", String(Date.now()));

type IntentId = "freelance" | "hiring" | "consulting" | "hello";

interface IntentConfig {
  id: IntentId;
  label: string;
  engagementType: string;
  formTitle: string;
  contextHeading: string;
  contextSummary: string;
  checklist: string[];
  companyLabel: string;
  companyPlaceholder: string;
  extraLabel?: string;
  extraPlaceholder?: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitLabel: string;
}

const INTENTS: IntentConfig[] = [
  {
    id: "freelance",
    label: "Freelance",
    engagementType: "Freelance Project",
    formTitle: "Tell me about the build",
    contextHeading: "Scoping a freelance build",
    contextSummary:
      "Useful context helps me give honest feasibility feedback and realistic next steps on the first reply.",
    checklist: [
      "What problem or workflow you want to solve",
      "Target timeline and whether it is an MVP or integration",
      "Any existing stack, APIs, or data sources",
    ],
    companyLabel: "Company or project",
    companyPlaceholder: "Optional — company or product name",
    extraLabel: "Timeline & stack",
    extraPlaceholder: "e.g. 4–6 weeks, React + Django / OpenAI",
    messageLabel: "Project details",
    messagePlaceholder: "Share what you want to build, key goals, and any constraints...",
    submitLabel: "Send project inquiry",
  },
  {
    id: "hiring",
    label: "Hiring / Role",
    engagementType: "Full-Time Role / Internship",
    formTitle: "Share the opportunity",
    contextHeading: "Open to strong engineering teams",
    contextSummary:
      "Interested in AI engineering, agentic systems, and full-stack product roles where shipping quality matters.",
    checklist: [
      "Role title, team focus, and location or remote setup",
      "Link to the job description or company site",
      "Primary stack and the problems the team is tackling",
    ],
    companyLabel: "Company / Team",
    companyPlaceholder: "Optional — organization name",
    extraLabel: "Role & link",
    extraPlaceholder: "e.g. AI Engineer — link to JD",
    messageLabel: "About the role",
    messagePlaceholder: "Share a quick overview of the team, product, and what you are looking for...",
    submitLabel: "Send role details",
  },
  {
    id: "consulting",
    label: "Consulting",
    engagementType: "Technical Consulting",
    formTitle: "Describe the bottleneck",
    contextHeading: "Focused technical reviews",
    contextSummary:
      "Architecture checks, RAG accuracy tuning, agent reliability, or cost/latency tradeoffs on an existing stack.",
    checklist: [
      "Where the current AI workflow slows down or breaks",
      "Current model provider, framework, and data pipeline",
      "What a good outcome looks like in the next few weeks",
    ],
    companyLabel: "Company or product",
    companyPlaceholder: "Optional — product name",
    extraLabel: "Current stack / bottleneck",
    extraPlaceholder: "e.g. LangGraph latency, RAG retrieval quality",
    messageLabel: "What you need help with",
    messagePlaceholder: "Describe the technical challenge, constraints, and what you have tried so far...",
    submitLabel: "Request consulting note",
  },
  {
    id: "hello",
    label: "Just say hello",
    engagementType: "Other",
    formTitle: "Write a quick note",
    contextHeading: "Say hello or connect",
    contextSummary:
      "Questions about an open-source project, technical collaborations, or just want to connect — happy to hear from you.",
    checklist: [
      "Open-source feedback or collaboration ideas",
      "Questions about Saptri, Optimus, or other builds",
      "Direct notes — no formal brief needed",
    ],
    companyLabel: "Affiliation",
    companyPlaceholder: "Optional — company, school, or handle",
    messageLabel: "Message",
    messagePlaceholder: "What's on your mind?",
    submitLabel: "Send message",
  },
];

const DIRECT_LINKS = [
  { label: "GitHub", href: "https://github.com/KevalParmar75", icon: FaGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/keval-parmar234/", icon: FaLinkedin },
  { label: "Twitter / X", href: "https://x.com/KevalParmar75?t=AvvWpJAM4Ek1sNCp8IRQ0A&s=09", icon: SiX },
];

// ─── Film Grain ───────────────────────────────────────────────────────────────
const Grain = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-[80] opacity-[0.05] mix-blend-overlay"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    }}
  />
);

// ─── Scroll progress bar ──────────────────────────────────────────────────────
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[96] origin-left bg-gradient-to-r from-transparent via-vermilion/70 to-vermilion/30"
      style={{ scaleX }}
    />
  );
};

export default function Collaborate() {
  const location = useLocation();
  const routeService =
    (location.state as { selectedService?: string } | null)?.selectedService ?? "";
  const [selectedService, setSelectedService] = useState(routeService);
  const [prevRouteService, setPrevRouteService] = useState(routeService);
  const [intentId, setIntentId] = useState<IntentId>("freelance");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasOpenedChat, setHasOpenedChat] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [showEffects, setShowEffects] = useState(false);
  const [showCursor, setShowCursor] = useState(false);
  const lensMapUrl = useCardLensMap();

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    extra: "",
    scope: "",
  });
  const [trap, setTrap] = useState("");
  const [error, setError] = useState("");

  if (routeService !== prevRouteService) {
    setPrevRouteService(routeService);
    if (routeService) {
      setSelectedService(routeService);
      setIntentId("freelance");
    }
  }

  useEffect(() => {
    setPageMetadata({ ...PAGE_SEO.collaborate, structuredData: COLLABORATE_SCHEMA });
    const frame = window.requestAnimationFrame(() => {
      setShowEffects(true);
      setShowCursor(
        window.matchMedia("(pointer: fine)").matches &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const openChat = () => {
    setHasOpenedChat(true);
    setIsChatOpen(true);
  };

  const activeIntent = INTENTS.find((item) => item.id === intentId) ?? INTENTS[0];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (trap) {
      setStatus("success");
      return;
    }

    if (isInquiryRateLimited()) {
      setError("Please wait 30 seconds before sending another message.");
      return;
    }

    setError("");
    setStatus("submitting");

    const parts = [
      selectedService && `[Selected Service: ${selectedService}]`,
      formData.extra.trim() && `${activeIntent.extraLabel ?? "Details"}: ${formData.extra.trim()}`,
      formData.scope.trim(),
    ].filter(Boolean);

    try {
      await api.post("inquire/", {
        name: formData.name.trim(),
        company: formData.company.trim(),
        email: formData.email.trim(),
        engagement_type: activeIntent.engagementType,
        scope: parts.join("\n\n"),
      });
      recordInquirySent();
      setStatus("success");
      setSelectedService("");
      setFormData({ name: "", company: "", email: "", extra: "", scope: "" });
    } catch {
      setStatus("idle");
      setError("Could not send your message right now. Please try again shortly.");
    }
  };

  const aiCardInner = (
    <div className="p-6 sm:p-7">
      <div className="flex flex-col items-start gap-4">
        <div>
          <h3 className="font-serif text-2xl italic font-normal text-ivory">
            Not sure where to start?
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ivory-soft">
            Ask my AI assistant to clarify scope, stack, or fit first.
          </p>
        </div>
        <LiquidGlassPill
          onClick={openChat}
          variant="secondary"
          className="shrink-0 min-h-11 px-6 py-3 text-sm font-medium text-ivory whitespace-nowrap"
        >
          <FiMessageSquare className="text-vermilion text-sm shrink-0" aria-hidden="true" />
          <span>Open AI assistant</span>
        </LiquidGlassPill>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className={`relative min-h-screen bg-[#000000] text-ivory overflow-x-hidden ${
        showCursor ? "custom-cursor-wrapper" : ""
      }`}
    >
      <LiquidLensFilter id="collab-liquid-glass" mapUrl={lensMapUrl} />

      {showEffects && (
        <Suspense fallback={null}>
          <AsciiKoiCanvas />
          {showCursor && <LiquidGlassCursor />}
        </Suspense>
      )}

      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_50%_24%,rgba(233,130,89,0.055)_0%,transparent_68%)]" />

      <Navbar />
      <ScrollProgress />
      <Grain />

      <main
        id="main-content"
        className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-24 sm:px-8 md:px-10 md:pt-28"
      >
        {/* ── Compact Above-the-Fold Header + Intent Switcher ─────────── */}
        <section className="mb-8 md:mb-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="hero-display drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
                Let&apos;s start a{" "}
                <span className="font-serif italic font-normal text-vermilion">
                  conversation.
                </span>
              </h1>
              <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-ivory-soft md:text-base">
                Pick what brings you here — the form adapts to match. Replies usually
                arrive within 24 hours.
              </p>
            </div>

            <div
              role="group"
              aria-label="Reason for reaching out"
              className="flex flex-wrap gap-2 lg:shrink-0"
            >
              {INTENTS.map((intent) => {
                const active = intentId === intent.id;
                return (
                  <LiquidGlassPill
                    key={intent.id}
                    variant={active ? "primary" : "secondary"}
                    onClick={() => {
                      setIntentId(intent.id);
                      if (status === "success") setStatus("idle");
                      if (error) setError("");
                    }}
                    className={`min-h-10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] whitespace-nowrap ${
                      active ? "text-ivory" : "text-ivory-dim hover:text-ivory"
                    }`}
                  >
                    <span>{intent.label}</span>
                  </LiquidGlassPill>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Main Two-Column Grid (Form visible on first screen) ─────── */}
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Dynamic Context + Direct Channels + PixelCard AI */}
          <div className="space-y-5 lg:col-span-5">
            <LiquidGlassCard borderRadius={24} zoom={0.86} className="p-6 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIntent.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion">
                    {activeIntent.engagementType}
                  </span>
                  <h2 className="mt-2 font-serif text-2xl italic font-normal text-ivory md:text-[1.75rem]">
                    {activeIntent.contextHeading}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-ivory-soft">
                    {activeIntent.contextSummary}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5">
                    {activeIntent.checklist.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-ivory-muted"
                      >
                        <FiCheck
                          aria-hidden="true"
                          className="mt-1 shrink-0 text-vermilion"
                          size={14}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  {DIRECT_LINKS.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-ivory-soft transition-colors hover:text-vermilion"
                    >
                      <Icon aria-hidden="true" className="text-sm" />
                      <span>{label}</span>
                    </a>
                  ))}
                </div>
                <Link
                  to="/freelance"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-vermilion transition-colors hover:text-ivory"
                >
                  Services
                </Link>
              </div>
            </LiquidGlassCard>

            {/* AI Assistant Card with transparent PixelCard inside LiquidGlass */}
            <LiquidGlassCard borderRadius={24} className="overflow-hidden">
              <Suspense fallback={aiCardInner}>
                <PixelCard
                  colors={["#f8fafc", "#f1f5f9", "#cbd5e1"]}
                  glowColor="#cbd5e1"
                  shape="square"
                  origin="center"
                  gap={5}
                  pixelSize={2}
                  speed={35}
                  revealDuration={600}
                  spotlight={0.5}
                  glow={0.5}
                  opacity={0.3}
                  fade={0.7}
                  trigger="hover"
                  radius={24}
                  clickPulse
                  intro
                  noFocus
                  theme="dark"
                  className="collab-pixel-card"
                >
                  {aiCardInner}
                </PixelCard>
              </Suspense>
            </LiquidGlassCard>
          </div>

          {/* Right Column: Adaptive Liquid Glass Form */}
          <div className="lg:col-span-7">
            <LiquidGlassCard borderRadius={26} className="p-6 sm:p-8 md:p-9">
              <div className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
                <h2 className="font-serif text-2xl italic font-normal text-ivory">
                  {activeIntent.formTitle}
                </h2>
                <span
                  className="h-2 w-2 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]"
                  aria-hidden="true"
                />
              </div>

              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="success"
                    role="status"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex min-h-[380px] flex-col items-center justify-center py-8 text-center"
                  >
                    <div
                      className="liquid-icon-box mb-6 flex h-16 w-16 items-center justify-center rounded-full text-vermilion"
                      aria-hidden="true"
                    >
                      <FaPaperPlane className="text-xl" />
                    </div>
                    <h3 className="font-serif text-3xl italic font-normal text-ivory">
                      Message sent
                    </h3>
                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-ivory-soft">
                      Thanks for reaching out. I&apos;ll review your note and get back to
                      you by email, usually within 24 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="mt-8 inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm text-ivory-soft transition-colors hover:border-vermilion/55 hover:text-ivory cursor-pointer"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-5"
                    aria-busy={status === "submitting"}
                  >
                    {selectedService && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-vermilion/30 bg-vermilion/[0.08] px-3.5 py-2.5">
                        <div className="min-w-0">
                          <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-vermilion">
                            Selected service
                          </span>
                          <span className="block truncate text-sm text-ivory">
                            {selectedService}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedService("")}
                          aria-label="Clear selected service"
                          className="flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-md text-ivory-muted transition-colors hover:bg-white/[0.08] hover:text-ivory cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    )}

                    {/* Honeypot */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={trap}
                      onChange={(e) => setTrap(e.target.value)}
                      className="absolute left-[-9999px] h-px w-px opacity-0"
                    />

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="collab-name"
                          className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-ivory-muted"
                        >
                          Name <span className="text-vermilion" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="collab-name"
                          type="text"
                          required
                          autoComplete="name"
                          maxLength={255}
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          className="liquid-input w-full rounded-xl px-4 py-3 text-base text-ivory placeholder:text-ivory-faint focus:outline-none sm:text-sm"
                          placeholder="Your name"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="collab-email"
                          className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-ivory-muted"
                        >
                          Email <span className="text-vermilion" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="collab-email"
                          type="email"
                          required
                          autoComplete="email"
                          maxLength={254}
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                          className="liquid-input w-full rounded-xl px-4 py-3 text-base text-ivory placeholder:text-ivory-faint focus:outline-none sm:text-sm"
                          placeholder="you@domain.com"
                        />
                      </div>
                    </div>

                    <div
                      className={`grid grid-cols-1 gap-5 ${
                        activeIntent.extraLabel ? "sm:grid-cols-2" : ""
                      }`}
                    >
                      <div>
                        <label
                          htmlFor="collab-company"
                          className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-ivory-muted"
                        >
                          {activeIntent.companyLabel}{" "}
                          <span className="normal-case tracking-normal text-ivory-faint">
                            (optional)
                          </span>
                        </label>
                        <input
                          id="collab-company"
                          type="text"
                          autoComplete="organization"
                          maxLength={255}
                          value={formData.company}
                          onChange={(e) =>
                            setFormData({ ...formData, company: e.target.value })
                          }
                          className="liquid-input w-full rounded-xl px-4 py-3 text-base text-ivory placeholder:text-ivory-faint focus:outline-none sm:text-sm"
                          placeholder={activeIntent.companyPlaceholder}
                        />
                      </div>

                      {activeIntent.extraLabel && (
                        <div>
                          <label
                            htmlFor="collab-extra"
                            className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-ivory-muted"
                          >
                            {activeIntent.extraLabel}{" "}
                            <span className="normal-case tracking-normal text-ivory-faint">
                              (optional)
                            </span>
                          </label>
                          <input
                            id="collab-extra"
                            type="text"
                            maxLength={255}
                            value={formData.extra}
                            onChange={(e) =>
                              setFormData({ ...formData, extra: e.target.value })
                            }
                            className="liquid-input w-full rounded-xl px-4 py-3 text-base text-ivory placeholder:text-ivory-faint focus:outline-none sm:text-sm"
                            placeholder={activeIntent.extraPlaceholder}
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="mb-2 flex items-baseline justify-between gap-3">
                        <label
                          htmlFor="collab-scope"
                          className="block font-mono text-[11px] uppercase tracking-[0.16em] text-ivory-muted"
                        >
                          {activeIntent.messageLabel}{" "}
                          <span className="text-vermilion" aria-hidden="true">*</span>
                        </label>
                        <span className="font-mono text-[10px] tabular-nums text-ivory-faint">
                          {formData.scope.length} / {MAX_MESSAGE_LEN}
                        </span>
                      </div>
                      <textarea
                        id="collab-scope"
                        required
                        rows={5}
                        maxLength={MAX_MESSAGE_LEN}
                        value={formData.scope}
                        onChange={(e) =>
                          setFormData({ ...formData, scope: e.target.value })
                        }
                        className="liquid-input w-full resize-y rounded-xl px-4 py-3 text-base text-ivory placeholder:text-ivory-faint focus:outline-none sm:text-sm"
                        placeholder={
                          selectedService
                            ? `Share your goals and timeline for ${selectedService}...`
                            : activeIntent.messagePlaceholder
                        }
                      />
                    </div>

                    <div className="pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <button
                          type="submit"
                          disabled={status === "submitting"}
                          className="liquid-pill-btn liquid-pill-primary inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full px-8 text-sm font-medium text-ivory disabled:cursor-wait disabled:opacity-60 cursor-pointer sm:w-auto"
                        >
                          <FaPaperPlane className="text-xs text-vermilion" aria-hidden="true" />
                          <span>
                            {status === "submitting"
                              ? "Sending..."
                              : activeIntent.submitLabel}
                          </span>
                        </button>

                        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ivory-dim">
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-vermilion shadow-[0_0_6px_#E98259]"
                            aria-hidden="true"
                          />
                          Replies within 24h
                        </span>
                      </div>

                      {error && (
                        <p role="alert" className="mt-3 text-sm text-vermilion">
                          {error}
                        </p>
                      )}
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </LiquidGlassCard>
          </div>
        </section>
      </main>

      {/* ── Floating Chat Orb ─────────────────────────────────────────── */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.div
            key="collab-chat-orb"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="fixed bottom-6 right-6 z-[85] md:bottom-10 md:right-10"
          >
            <LiquidChatOrb onClick={openChat} />
          </motion.div>
        )}
      </AnimatePresence>

      {hasOpenedChat && (
        <Suspense
          fallback={
            isChatOpen ? (
              <div
                role="status"
                className="fixed bottom-6 right-6 z-50 rounded-full border border-white/15 bg-black/80 px-4 py-2.5 font-mono text-xs text-ivory-soft backdrop-blur-md"
              >
                <span className="inline-flex items-center gap-2">
                  <FaBrain className="text-vermilion" aria-hidden="true" />
                  Loading assistant...
                </span>
              </div>
            ) : null
          }
        >
          <ChatModal
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            mode="sales"
            context={freelanceChatContext}
          />
        </Suspense>
      )}

      <footer className="relative z-10 border-t border-white/[0.06] bg-[#000000]/60 py-8 text-center backdrop-blur-md">
        <p className="flex items-center justify-center gap-3 font-mono text-xs tracking-[0.2em] tabular-nums text-ivory-faint">
          <span>© 2026 KEVAL_PARMAR</span>
          <span className="h-1 w-1 rounded-full bg-white/10" aria-hidden="true" />
          <span>POWERED_BY_AI</span>
        </p>
        <span className="decal-easter-egg">"to automate and overwrite..."</span>
      </footer>

      <style>{`
        * { box-sizing: border-box; }
        @media (pointer: fine) {
          .custom-cursor-wrapper * { cursor: none !important; }
        }

        .hero-display {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: clamp(2.25rem, 4.6vw, 3.6rem);
          line-height: 1.07;
          letter-spacing: -0.035em;
          color: var(--color-text-primary);
        }
        .hero-display .font-serif {
          letter-spacing: -0.02em;
        }

        /* ── Smoked Apple Liquid Glass Card ───────────────────────── */
        .liquid-glass-card {
          --mx: 50%;
          --my: 50%;
          background: rgba(4, 8, 6, 0.36);
          backdrop-filter: url(#collab-liquid-glass) blur(2.5px) saturate(145%) brightness(0.75);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.75);
          border: 1px solid rgba(255, 255, 255, 0.09);
          box-shadow:
            inset 0 1px 0.5px 0 rgba(255, 255, 255, 0.22),
            inset 0 -1px 1.5px 0 rgba(255, 255, 255, 0.06),
            0 18px 44px -8px rgba(0, 0, 0, 0.65);
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .liquid-glass-card:hover {
          border-color: rgba(255, 255, 255, 0.14);
          box-shadow:
            inset 0 1px 1px 0 rgba(255, 255, 255, 0.28),
            inset 0 -1.5px 2px 0 rgba(255, 255, 255, 0.08),
            0 22px 50px -8px rgba(0, 0, 0, 0.78);
        }
        .liquid-card-rim {
          position: absolute;
          inset: 0;
          padding: 1px;
          background: linear-gradient(
            165deg,
            rgba(255, 255, 255, 0.24) 0%,
            rgba(255, 255, 255, 0.02) 38%,
            transparent 68%,
            transparent 100%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          z-index: 1;
        }
        .liquid-card-glare {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            260px circle at var(--mx) var(--my),
            rgba(255, 255, 255, 0.055),
            transparent 70%
          );
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: 1;
        }
        .liquid-glass-card:hover .liquid-card-glare {
          opacity: 1;
        }

        /* ── Transparent PixelCard inside Liquid Glass ────────────── */
        .collab-pixel-card {
          display: block !important;
          width: 100% !important;
          height: auto !important;
          background: transparent !important;
          box-shadow: none !important;
        }
        .collab-pixel-card > [data-rim] {
          display: none;
        }

        /* ── Liquid Glass Inputs ──────────────────────────────────── */
        .liquid-input {
          color-scheme: dark;
          background: rgba(4, 8, 6, 0.46);
          border: 1px solid rgba(255, 255, 255, 0.11);
          box-shadow:
            inset 0 1px 2px rgba(0, 0, 0, 0.45),
            inset 0 1px 0.5px rgba(255, 255, 255, 0.12);
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .liquid-input:hover {
          border-color: rgba(255, 255, 255, 0.19);
        }
        .liquid-input:focus,
        .liquid-input:focus-visible {
          border-color: rgba(233, 130, 89, 0.58);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.22),
            0 0 0 2px rgba(233, 130, 89, 0.22);
        }

        .liquid-icon-box {
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.24),
            0 4px 12px rgba(0, 0, 0, 0.35);
        }

        /* ── Liquid Pill Buttons ──────────────────────────────────── */
        .liquid-pill-btn {
          backdrop-filter: url(#apple-liquid-glass) blur(2.5px) saturate(145%) brightness(0.76);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.76);
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          transition: border-color 0.3s ease, box-shadow 0.3s ease, background-color 0.3s ease;
        }
        .liquid-pill-rim {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          padding: 1px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.26) 0%,
            rgba(255, 255, 255, 0.02) 45%,
            transparent 70%,
            transparent 100%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          z-index: 1;
        }
        .liquid-pill-primary {
          background: rgba(233, 130, 89, 0.14);
          border: 1px solid rgba(233, 130, 89, 0.38);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.28),
            inset 0 -1px 1.5px rgba(255, 255, 255, 0.08),
            0 10px 28px -4px rgba(0, 0, 0, 0.55);
        }
        .liquid-pill-primary:hover {
          background: rgba(233, 130, 89, 0.22);
          border-color: rgba(233, 130, 89, 0.58);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.36),
            inset 0 -1px 2px rgba(255, 255, 255, 0.1),
            0 14px 34px -4px rgba(0, 0, 0, 0.7);
        }
        .liquid-pill-secondary {
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.22),
            inset 0 -1px 1px rgba(255, 255, 255, 0.08),
            0 10px 28px -4px rgba(0, 0, 0, 0.5);
        }
        .liquid-pill-secondary:hover {
          border-color: rgba(255, 255, 255, 0.24);
        }

        /* ── Floating Chat Orb ────────────────────────────────────── */
        .liquid-chat-orb {
          backdrop-filter: url(#orb-liquid-lens) blur(2px) saturate(145%) brightness(0.78);
          -webkit-backdrop-filter: blur(2.5px) saturate(145%) brightness(0.78);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow:
            inset 0 1px 1px 0 rgba(255, 255, 255, 0.26),
            inset 0 -1.5px 2px 0 rgba(255, 255, 255, 0.06),
            0 12px 32px -4px rgba(0, 0, 0, 0.6);
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .liquid-chat-orb:hover {
          border-color: rgba(255, 255, 255, 0.2);
          box-shadow:
            inset 0 1px 1.5px 0 rgba(255, 255, 255, 0.38),
            inset 0 -1.5px 3px 0 rgba(255, 255, 255, 0.1),
            0 16px 36px -4px rgba(0, 0, 0, 0.75);
        }
        .liquid-chat-rim {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          padding: 1px;
          background: linear-gradient(
            145deg,
            rgba(255, 255, 255, 0.32) 0%,
            rgba(255, 255, 255, 0.03) 42%,
            transparent 70%,
            transparent 100%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          z-index: 1;
        }

        .decal-easter-egg {
          font-family: 'Dancing Script', cursive;
          font-weight: 600;
          letter-spacing: 0.08em;
          font-size: 1.1rem;
          color: rgba(242, 239, 230, 0.56);
          cursor: crosshair;
          transition: all 0.4s ease-in-out;
        }
        .decal-easter-egg:hover {
          color: rgba(220, 38, 38, 0.9);
          text-shadow: 0 0 12px rgba(220, 38, 38, 0.6);
        }
      `}</style>
    </motion.div>
  );
}
