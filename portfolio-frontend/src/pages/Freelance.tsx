import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useInView, useScroll, useSpring } from "framer-motion";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import {
  FiCheck,
  FiCpu,
  FiDatabase,
  FiGitBranch,
  FiLayers,
  FiLayout,
  FiMessageSquare,
  FiPlus,
  FiSearch,
  FiServer,
  FiShield,
  FiZap,
} from "react-icons/fi";
import Navbar from "../components/Navbar";
import {
  LiquidChatOrb,
  LiquidGlassCard,
  LiquidGlassPill,
  LiquidLensFilter,
} from "../components/LiquidGlass";
import { useCardLensMap } from "../hooks/useLensMap";
import FreelanceInquiryForm from "../components/FreelanceInquiryForm";
import freelanceChatContext from "../data/freelanceChatContext";
import { FREELANCE_FAQS, FREELANCE_SCHEMA, PAGE_SEO, setPageMetadata } from "../seo";

const ChatModal = lazy(() => import("../components/ChatModal"));
const AsciiKoiCanvas = lazy(() => import("../components/AsciiKoiCanvas"));
const LiquidGlassCursor = lazy(() => import("../components/LiquidGlassCursor"));
const FlexCarousel = lazy(() => import("../components/FlexCarousel"));
const EASE = [0.22, 1, 0.36, 1] as const;

const Grain = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-[80] opacity-[0.05] mix-blend-overlay"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    }}
  />
);

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[96] h-[2px] origin-left bg-gradient-to-r from-transparent via-vermilion/70 to-vermilion/30"
      style={{ scaleX }}
    />
  );
}

function LiquidSectionDivider({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <div
      ref={ref}
      className="relative mx-auto flex max-w-6xl select-none items-center justify-center gap-4 py-4 md:py-6"
    >
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 0.85, ease: EASE }}
        className="liquid-divider-line flex-1 origin-right"
      />
      <motion.div
        initial={{ scale: 0.82, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : {}}
        transition={{ duration: 0.45, ease: EASE, delay: 0.1 }}
        className="liquid-divider-pill flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1"
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]"
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-vermilion/95">
          {label}
        </span>
      </motion.div>
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 0.85, ease: EASE }}
        className="liquid-divider-line flex-1 origin-left"
      />
    </div>
  );
}

/* ── Data ──────────────────────────────────────────────────────────────────── */

const heroScenarios = [
  {
    id: "docs",
    tab: "Internal docs",
    problem: "Answers are buried in PDFs, wikis, and old threads.",
    solution: "Hybrid search & cited RAG assistant",
    flow: [
      { label: "Your docs", sub: "PDF · DB · Wiki" },
      { label: "Retrieval", sub: "Search & rank" },
      { label: "Cited reply", sub: "Source links" },
    ],
    exampleLabel: "Saptri",
    exampleHref: "/projects/saptri",
    category: "RAG & Knowledge Engineering",
  },
  {
    id: "ops",
    tab: "Manual ops",
    problem: "Your team repeats the same lookups, triage, and handoffs daily.",
    solution: "Tool-calling LangGraph workflow",
    flow: [
      { label: "Incoming task", sub: "Chat · API" },
      { label: "Agent graph", sub: "Tools & rules" },
      { label: "Done & logged", sub: "Safe fallback" },
    ],
    exampleLabel: "Optimus AI Assistant",
    exampleHref: "/projects/optimus-ai-assistant",
    category: "Agentic Systems & Workflow Automation",
  },
  {
    id: "mvp",
    tab: "New AI product",
    problem: "You have the product idea — not the full-stack build behind it.",
    solution: "Full-stack app ready for real users",
    flow: [
      { label: "Web interface", sub: "React · TS" },
      { label: "Backend API", sub: "Django · FastAPI" },
      { label: "Shipped MVP", sub: "Auth & Docker" },
    ],
    exampleLabel: "Adiyogi Wellness",
    exampleHref: "/projects/adiyogi-wellness",
    category: "AI Application Engineering",
  },
];

const services = [
  {
    id: "ai-app",
    code: "01",
    category: "AI Application Engineering",
    title: "Complete products built around intelligence.",
    summary:
      "End-to-end web apps with auth, APIs, databases, and thoughtful AI interfaces — ready for real users.",
    bestFor: "Founders launching an MVP or teams adding a new AI product line.",
    flow: [
      { label: "Product UI", sub: "User input" },
      { label: "API & Logic", sub: "Auth & state" },
      { label: "LLM Engine", sub: "Grounded output" },
    ],
    deliverables: [
      "AI-powered SaaS apps",
      "LLM integration & orchestration",
      "Frontend & backend APIs",
      "Auth & database architecture",
    ],
    proofTitle: "Adiyogi Wellness",
    proofHref: "/projects/adiyogi-wellness",
    icon: FiLayers,
  },
  {
    id: "agents",
    code: "02",
    category: "Agentic Systems & Workflow Automation",
    title: "Workflows with agency and strict guardrails.",
    summary:
      "Multi-step agents that coordinate tools, browsers, and APIs with explicit state, limits, and recovery paths.",
    bestFor: "Teams automating research, booking, intake, or repetitive operations.",
    flow: [
      { label: "Intent Router", sub: "Task routing" },
      { label: "Tool Execution", sub: "APIs & browser" },
      { label: "Verified State", sub: "Safe recovery" },
    ],
    deliverables: [
      "LangGraph agent workflows",
      "Tool calling & state graphs",
      "Multi-agent orchestration",
      "Process automation pipelines",
    ],
    proofTitle: "Optimus AI Assistant",
    proofHref: "/projects/optimus-ai-assistant",
    icon: FiGitBranch,
  },
  {
    id: "rag",
    code: "03",
    category: "RAG & Knowledge Engineering",
    title: "Internal knowledge you can actually trust.",
    summary:
      "Retrieval pipelines that find the right source passages and keep every answer traceable back to documents.",
    bestFor: "Organizations drowning in PDFs, wikis, policies, or support docs.",
    flow: [
      { label: "Documents", sub: "Chunk & embed" },
      { label: "Hybrid Search", sub: "Vector + keyword" },
      { label: "Cited Answer", sub: "Source proof" },
    ],
    deliverables: [
      "Document ingestion pipelines",
      "Semantic & hybrid retrieval",
      "RAG evaluation & tuning",
      "Citation & grounding guards",
    ],
    proofTitle: "Optimus AI Assistant",
    proofHref: "/projects/optimus-ai-assistant",
    icon: FiSearch,
  },
  {
    id: "llm-ops",
    code: "04",
    category: "LLM Infrastructure & Optimization",
    title: "Intelligence that stays fast and affordable.",
    summary:
      "Model selection, routing, failover, and self-hosting tuned for quality, latency, privacy, and cost.",
    bestFor: "Teams moving past slow single-provider API calls or high token bills.",
    flow: [
      { label: "Task Tiering", sub: "Small vs frontier" },
      { label: "Cache & Fallback", sub: "Zero dead ends" },
      { label: "Tuned Hosting", sub: "Latency & cost" },
    ],
    deliverables: [
      "Model benchmarking",
      "Open-weight & local LLMs",
      "Provider routing & failover",
      "Caching & Docker setup",
    ],
    proofTitle: "Saptri",
    proofHref: "/projects/saptri",
    icon: FiZap,
  },
];

const architectureNodes = [
  {
    id: "interface",
    step: "01",
    label: "Interface",
    sub: "UX & workflows",
    icon: FiLayout,
    principle: "Clarity & speed",
    takeaway:
      "Good AI UX makes latency invisible and uncertainty obvious — users always know what the system is doing and can correct it fast.",
    practices: ["Streaming responses", "Clear source cues", "Graceful error states"],
  },
  {
    id: "orchestration",
    step: "02",
    label: "Orchestration",
    sub: "APIs & state",
    icon: FiServer,
    principle: "Reliability",
    takeaway:
      "Business logic, checkpoints, and validation live in deterministic code — never solely inside a fragile prompt.",
    practices: ["Typed state graphs", "Input & output validation", "Explicit fallback paths"],
  },
  {
    id: "intelligence",
    step: "03",
    label: "Intelligence",
    sub: "Models & retrieval",
    icon: FiCpu,
    principle: "Performance & cost",
    takeaway:
      "Route routine classification to small fast models and reserve larger models only for reasoning that actually needs them.",
    practices: ["Provider failover", "Hybrid retrieval", "Latency & token budgeting"],
  },
  {
    id: "guardrails",
    step: "04",
    label: "Data & Guardrails",
    sub: "Storage & security",
    icon: FiShield,
    principle: "Security & ownership",
    takeaway:
      "Credentials, access boundaries, and sensitive data are isolated deliberately from day one so the system is safe to operate.",
    practices: ["Scoped data access", "Encrypted credentials", "Clean Docker handoff"],
  },
];

const selectedProjects = [
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/15802_ezjwod",
    alt: "Saptri autonomous research runtime terminal interface",
    title: "Saptri",
    subtitle: "Rust Agent Harness · BYOK",
    kind: "Agent Harness",
    hook: "A custom Rust runtime where the model reasons, while the harness owns planning, checkpoints, browsing, and citation verification.",
    tags: ["Rust", "BYOK", "SQLite"],
    href: "/projects/saptri",
  },
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/Screenshot_247_puhsxc",
    alt: "Adiyogi Wellness React and Django AI platform screenshot",
    title: "Adiyogi Wellness",
    subtitle: "React · Django REST · AI",
    kind: "Full-Stack AI App",
    hook: "Multilingual AI chat, audio interaction, and weekly generated insights built with React, TypeScript, Django REST, and hybrid storage.",
    tags: ["React", "Django", "MongoDB"],
    href: "/projects/adiyogi-wellness",
  },
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/s1_u7u5hn",
    alt: "Museum Ticket Booking Assistant web interface screenshot",
    title: "Museum Ticket Booking",
    subtitle: "LangGraph · QR Ticketing",
    kind: "Workflow Automation",
    hook: "End-to-end event ticketing generating QR e-tickets alongside an English, Hindi, and Gujarati LangGraph assistant.",
    tags: ["Django", "LangGraph", "MongoDB"],
    href: "/projects/museum-ticket-booking-assistant",
  },
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/t1_rsaqxj",
    alt: "Talent Tuner Flask and Gemini API review app screenshot",
    title: "Talent Tuner",
    subtitle: "Flask · Gemini API",
    kind: "AI Review Tool",
    hook: "Web app using Google Gemini to evaluate resumes, code quality, and LinkedIn profiles with structured improvement feedback.",
    tags: ["Flask", "Gemini API", "Python"],
    href: "/projects/talent-tuner",
  },
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/f1_okzso9",
    alt: "Financial Assistant Bot Streamlit chatbot screenshot",
    title: "Financial Assistant Bot",
    subtitle: "LangGraph · Streamlit",
    kind: "Tool-Calling Agent",
    hook: "Real-time market chatbot combining LangGraph tool routing with Yahoo Finance quotes and live DuckDuckGo news search.",
    tags: ["LangGraph", "Streamlit", "yfinance"],
    href: "/projects/financial-assistant-bot",
  },
];

const carouselItems = selectedProjects.map(({ src, alt, title, subtitle }) => ({
  src,
  alt,
  title,
  subtitle,
}));

const additionalProjects = [
  { title: "Optimus AI Assistant", href: "/projects/optimus-ai-assistant" },
  { title: "Flower Image Generator (DCGAN)", href: "/projects/flower-image-generator-using-dcgan" },
];

const processSteps = [
  {
    number: "01",
    short: "Scope",
    title: "Discovery & scoping",
    summary: "Align on goals, data reality, risks, and what success looks like before writing code.",
    outputs: ["Written scope", "Key assumptions", "Technical direction"],
  },
  {
    number: "02",
    short: "Architect",
    title: "Architecture & plan",
    summary: "Set service boundaries, pick pragmatic models and storage, and break delivery into milestones.",
    outputs: ["System overview", "Model & stack plan", "Milestone schedule"],
  },
  {
    number: "03",
    short: "Build",
    title: "Build & validate",
    summary: "Ship working increments on real data with live demos, output checks, and failure-path testing.",
    outputs: ["Working builds", "Progress demos", "Evaluation checks"],
  },
  {
    number: "04",
    short: "Handoff",
    title: "Deploy & handoff",
    summary: "Containerize the setup and hand over clear docs so your team can run and extend it confidently.",
    outputs: ["Full source code", "Setup & arch docs", "Live walkthrough"],
  },
];

const engagementOptions = [
  {
    name: "Fixed-scope",
    desc: "Best when requirements, milestones, and deliverables are clear upfront.",
  },
  {
    name: "MVP build",
    desc: "Take an AI product from concept to a tested, deployable first release.",
  },
  {
    name: "Ongoing partner",
    desc: "Continued feature work, integration, evaluation, and tuning by agreement.",
  },
];

/* ── Helper Visual Component: Clean Connected Mini Flow ───────────────────── */
function FlowDiagram({
  steps,
  compact = false,
}: {
  steps: { label: string; sub: string }[];
  compact?: boolean;
}) {
  return (
    <div
      className={`grid gap-2.5 ${
        compact ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto_1fr]"
      } items-center`}
    >
      {steps.map((node, i) => (
        <div key={node.label} className="contents">
          <div className="rounded-xl border border-white/[0.1] bg-black/45 px-3.5 py-3 text-left">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-vermilion"
              />
              <span className="text-xs font-medium text-ivory">{node.label}</span>
            </div>
            <p className="mt-1 pl-3.5 font-mono text-[10px] text-ivory-faint">{node.sub}</p>
          </div>
          {!compact && i < steps.length - 1 && (
            <div
              aria-hidden="true"
              className="hidden h-px w-6 self-center bg-gradient-to-r from-vermilion/60 to-white/20 sm:block"
            />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Main Page ─────────────────────────────────────────────────────────────── */
export default function Freelance() {
  const lensMapUrl = useCardLensMap();
  const [showEffects, setShowEffects] = useState(false);
  const [showCursor, setShowCursor] = useState(false);

  // Interactive explorers
  const [heroTab, setHeroTab] = useState(0);
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);
  const [activeNodeIdx, setActiveNodeIdx] = useState(1); // Start on Orchestration
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);

  // FAQ & Chat
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasOpenedChat, setHasOpenedChat] = useState(false);
  const [categorySelection, setCategorySelection] = useState({ category: "", token: 0 });

  useEffect(() => {
    setPageMetadata({ ...PAGE_SEO.freelance, structuredData: FREELANCE_SCHEMA });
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

  const scrollToInquiry = (category?: string) => {
    if (category) {
      setCategorySelection((current) => ({ category, token: current.token + 1 }));
    }
    document.getElementById("inquiry")?.scrollIntoView({ behavior: "smooth" });
  };

  const heroScenario = heroScenarios[heroTab];
  const activeService = services[activeServiceIdx];
  const activeNode = architectureNodes[activeNodeIdx];
  const activeStep = processSteps[activeStepIdx];
  const activeProject = selectedProjects[activeProjectIdx] ?? selectedProjects[0];
  const visibleFaqs = showAllFaqs ? FREELANCE_FAQS : FREELANCE_FAQS.slice(0, 5);

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden bg-[#000000] font-sans text-ivory ${
        showCursor ? "custom-cursor-wrapper" : ""
      }`}
    >
      {lensMapUrl && (
        <LiquidLensFilter id="panel-liquid-glass" mapUrl={lensMapUrl} preset="card" />
      )}
      {showEffects && (
        <Suspense fallback={null}>
          {showCursor && <LiquidGlassCursor />}
          <AsciiKoiCanvas />
        </Suspense>
      )}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_22%,rgba(233,130,89,0.06)_0%,transparent_65%)]" />
      <Navbar />
      <ScrollProgress />
      <Grain />

      <main
        id="main-content"
        className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-28 sm:px-8 md:px-10 md:pt-36"
      >
        {/* ── 1. Hero + Interactive Live Blueprint ────────────────────────── */}
        <section className="relative pb-16 pt-4 md:pb-24 md:pt-8">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="hero-display max-w-2xl text-balance drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]"
              >
                AI systems built to{" "}
                <span className="font-serif italic font-normal text-vermilion">
                  survive production.
                </span>
              </motion.h1>
              <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-ivory-soft md:text-lg">
                I engineer AI apps, multi-step agents, and reliable backends for founders
                and teams — directly from architecture to deployable handoff.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <LiquidGlassPill
                  onClick={() => scrollToInquiry()}
                  variant="primary"
                  className="min-h-12 px-7 text-sm font-medium text-ivory"
                >
                  Start a project
                </LiquidGlassPill>
                <LiquidGlassPill
                  onClick={() =>
                    document
                      .getElementById("selected-work")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  variant="secondary"
                  className="min-h-12 px-7 text-sm text-ivory-soft hover:text-ivory"
                >
                  See shipped work
                </LiquidGlassPill>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ivory-dim">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-vermilion" aria-hidden="true" />
                  India · Remote worldwide
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/30" aria-hidden="true" />
                  Replies within 24 hours
                </span>
              </div>
            </div>

            {/* Interactive Problem → System Preview */}
            <LiquidGlassCard borderRadius={24} tint="neutral" zoom={0.86} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-faint">
                  Start from the bottleneck
                </span>
                <div
                  role="tablist"
                  aria-label="Preview a common problem"
                  className="flex flex-wrap gap-1.5"
                >
                  {heroScenarios.map((item, idx) => {
                    const active = heroTab === idx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setHeroTab(idx)}
                        className={`relative rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                          active
                            ? "border border-vermilion/50 bg-vermilion/15 text-ivory"
                            : "border border-white/[0.08] text-ivory-dim hover:border-white/20 hover:text-ivory"
                        }`}
                      >
                        {item.tab}
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={heroScenario.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  className="pt-5"
                >
                  <p className="text-sm text-ivory-dim">{heroScenario.problem}</p>
                  <p className="mt-2 font-serif text-2xl italic font-normal leading-snug text-ivory">
                    {heroScenario.solution}
                  </p>

                  <div className="mt-5">
                    <FlowDiagram steps={heroScenario.flow} compact />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs">
                    <Link
                      to={heroScenario.exampleHref}
                      className="text-ivory-dim transition-colors hover:text-ivory"
                    >
                      Built example:{" "}
                      <span className="font-medium text-vermilion">
                        {heroScenario.exampleLabel}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => scrollToInquiry(heroScenario.category)}
                      className="font-medium text-ivory transition-colors hover:text-vermilion cursor-pointer"
                    >
                      Scope this
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </LiquidGlassCard>
          </div>
        </section>

        <LiquidSectionDivider label="What I Build" />

        {/* ── 2. Interactive Services Explorer ────────────────────────────── */}
        <section id="services" className="scroll-mt-28 py-14 md:py-20">
          <div className="mb-10 max-w-2xl">
            <h2 className="display-title text-balance drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
              Four ways I help teams ship.
            </h2>
            <p className="mt-3 text-sm text-ivory-dim sm:text-base">
              Select a capability to see the flow, deliverables, and related build.
            </p>
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-[0.42fr_0.58fr]">
            {/* Left Selector List */}
            <div
              role="tablist"
              aria-label="Engineering services"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1"
            >
              {services.map((service, idx) => {
                const Icon = service.icon;
                const active = activeServiceIdx === idx;
                return (
                  <LiquidGlassCard
                    key={service.id}
                    borderRadius={18}
                    tint={active ? "mint" : "neutral"}
                    zoom={0.86}
                    className={`liquid-service-tab w-full ${
                      active ? "liquid-service-tab-active" : ""
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveServiceIdx(idx)}
                      className={`flex h-full w-full items-center gap-4 rounded-[18px] px-5 py-4 text-left transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vermilion ${
                        active
                          ? "text-ivory"
                          : "text-ivory-muted hover:text-ivory"
                      }`}
                    >
                      <span
                        className={`liquid-icon-box flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          active
                            ? "border-vermilion/45 bg-vermilion/15 text-vermilion"
                            : "bg-white/[0.03] text-ivory-dim"
                        }`}
                      >
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block font-mono text-[10px] tracking-[0.16em] text-vermilion">
                          {service.code}
                        </span>
                        <span className="block truncate text-sm font-medium">
                          {service.category}
                        </span>
                      </div>
                    </button>
                  </LiquidGlassCard>
                );
              })}
            </div>

            {/* Right Interactive Stage */}
            <LiquidGlassCard
              borderRadius={24}
              tint="neutral"
              zoom={0.86}
              contentClassName="flex h-full flex-col"
              className="h-full p-6 sm:p-8"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeService.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="flex h-full flex-col"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-vermilion">
                      {activeService.category}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-ivory-faint">
                      {activeService.code} / 04
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-3xl italic font-normal leading-tight text-ivory">
                    {activeService.title}
                  </h3>
                  <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-ivory-soft">
                    {activeService.summary}
                  </p>

                  <div className="mt-6">
                    <FlowDiagram steps={activeService.flow} />
                  </div>

                  <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {activeService.deliverables.map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2.5 text-sm text-ivory-muted"
                      >
                        <FiCheck aria-hidden="true" className="shrink-0 text-vermilion" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-5 text-xs text-ivory-faint">
                    <span className="text-ivory-dim">Best for:</span> {activeService.bestFor}
                  </p>

                  <div className="mt-auto pt-7">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                      <Link
                        to={activeService.proofHref}
                        className="text-xs font-medium text-ivory-dim transition-colors hover:text-vermilion"
                      >
                        Related project: <span className="text-ivory">{activeService.proofTitle}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => scrollToInquiry(activeService.category)}
                        className="liquid-pill-btn liquid-pill-primary inline-flex min-h-11 items-center rounded-full px-5 text-xs font-medium text-ivory cursor-pointer"
                      >
                        Discuss this service
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </LiquidGlassCard>
          </div>
        </section>

        <LiquidSectionDivider label="How It Stays Reliable" />

        {/* ── 3. Interactive Architecture Pipeline ────────────────────────── */}
        <section className="py-14 md:py-20">
          <div className="mb-10 max-w-2xl">
            <h2 className="display-title text-balance drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
              Not a fragile prompt wrapper.
            </h2>
            <p className="mt-3 text-sm text-ivory-dim sm:text-base">
              Click any layer in the pipeline to see how reliability is built in.
            </p>
          </div>

          <LiquidGlassCard borderRadius={26} tint="neutral" zoom={0.86} className="p-6 sm:p-8">
            {/* Connected Node Pipeline */}
            <div className="relative">
              {/* Desktop connector rail */}
              <div
                aria-hidden="true"
                className="pipeline-rail pointer-events-none absolute left-[10%] right-[10%] top-[2.6rem] hidden h-px bg-white/[0.12] md:block"
              >
                <span className="pipeline-pulse" />
              </div>

              <div className="relative z-10 grid gap-3 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
                {architectureNodes.map((node, idx) => {
                  const Icon = node.icon;
                  const active = activeNodeIdx === idx;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveNodeIdx(idx)}
                      className={`group flex flex-col items-start rounded-2xl border p-4 text-left transition-all cursor-pointer sm:p-5 ${
                        active
                          ? "border-vermilion/55 bg-vermilion/[0.1] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.7)]"
                          : "border-white/[0.09] bg-black/55 hover:border-white/25"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                            active
                              ? "border-vermilion/50 bg-vermilion/20 text-vermilion"
                              : "border-white/[0.1] bg-white/[0.04] text-ivory-dim group-hover:text-ivory"
                          }`}
                        >
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-vermilion">
                          {node.step}
                        </span>
                      </div>
                      <span className="mt-4 text-sm font-medium text-ivory">{node.label}</span>
                      <span className="mt-0.5 font-mono text-[11px] text-ivory-faint">
                        {node.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Layer Detail Strip */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE }}
                className="mt-6 grid gap-5 rounded-2xl border border-white/[0.08] bg-black/40 p-5 sm:p-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <FiDatabase aria-hidden="true" className="text-vermilion" size={14} />
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-vermilion">
                      {activeNode.label} · {activeNode.principle}
                    </span>
                  </div>
                  <p className="mt-2.5 max-w-[60ch] text-base leading-relaxed text-ivory">
                    {activeNode.takeaway}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  {activeNode.practices.map((practice) => (
                    <span
                      key={practice}
                      className="rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-ivory-soft"
                    >
                      {practice}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </LiquidGlassCard>
        </section>

        <LiquidSectionDivider label="Selected Work" />

        {/* ── 4. Selected Work — Liquid Glass FlexCarousel ────────────────── */}
        <section id="selected-work" className="scroll-mt-28 py-14 md:py-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="display-title text-balance drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
                Built, not just pitched.
              </h2>
              <p className="mt-3 text-sm text-ivory-dim sm:text-base">
                Drag, swipe, or click any build to inspect real screenshots through the lens.
              </p>
            </div>
            <Link
              to="/#projects"
              className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-4 text-xs font-medium text-ivory-soft transition-colors hover:border-vermilion/55 hover:text-ivory"
            >
              Browse all projects
            </Link>
          </div>

          <div className="relative h-[440px] w-full sm:h-[510px] md:h-[560px]">
            {showEffects ? (
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center font-mono text-xs text-ivory-faint">
                    Loading project showcase...
                  </div>
                }
              >
                <FlexCarousel
                  items={carouselItems}
                  preset="liquid"
                  intro="rise"
                  cardHeight={0.5}
                  gap={12}
                  squeeze={0.2}
                  focusOnClick
                  captions
                  captureWheel={false}
                  onChange={(index) => setActiveProjectIdx(index)}
                  className="text-ivory"
                />
              </Suspense>
            ) : (
              <div className="flex h-full items-center justify-center font-mono text-xs text-ivory-faint">
                Loading project showcase...
              </div>
            )}
          </div>

          {/* Active Project Detail Bar */}
          <LiquidGlassCard borderRadius={22} tint="neutral" zoom={0.86} className="mt-4 p-5 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.href}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: EASE }}
                className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-vermilion">
                      {activeProject.kind}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-ivory-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl italic font-normal text-ivory">
                    {activeProject.title}
                  </h3>
                  <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-ivory-soft">
                    {activeProject.hook}
                  </p>
                </div>

                <Link
                  to={activeProject.href}
                  className="liquid-pill-btn liquid-pill-primary inline-flex min-h-11 w-fit shrink-0 items-center rounded-full px-6 text-xs font-medium text-ivory"
                >
                  Read case study
                </Link>
              </motion.div>
            </AnimatePresence>
          </LiquidGlassCard>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 px-1 text-xs text-ivory-faint">
            <span>More case studies without screenshots:</span>
            {additionalProjects.map((project) => (
              <Link
                key={project.href}
                to={project.href}
                className="font-medium text-ivory-soft transition-colors hover:text-vermilion"
              >
                {project.title}
              </Link>
            ))}
          </div>
        </section>

        <LiquidSectionDivider label="How We Work" />

        {/* ── 5. Interactive Process Timeline + Compact Engagement & Handoff  */}
        <section className="py-14 md:py-20">
          <div className="mb-10 max-w-2xl">
            <h2 className="display-title text-balance drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
              From idea to clean handoff.
            </h2>
            <p className="mt-3 text-sm text-ivory-dim sm:text-base">
              Four clear checkpoints — no black boxes, no disappearing until launch.
            </p>
          </div>

          {/* Clickable Timeline Track */}
          <div className="relative mb-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-[21px] hidden h-px bg-white/[0.12] sm:block"
            >
              <motion.div
                className="h-full origin-left bg-vermilion"
                animate={{ scaleX: (activeStepIdx + 1) / processSteps.length }}
                transition={{ duration: 0.35, ease: EASE }}
              />
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {processSteps.map((step, idx) => {
                const active = activeStepIdx === idx;
                const done = idx <= activeStepIdx;
                return (
                  <button
                    key={step.number}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveStepIdx(idx)}
                    className="group flex flex-col items-start gap-2.5 text-left cursor-pointer sm:items-center sm:text-center"
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border font-mono text-xs tabular-nums transition-all ${
                        active
                          ? "border-vermilion bg-vermilion text-black font-semibold shadow-[0_0_20px_rgba(233,130,89,0.35)]"
                          : done
                          ? "border-vermilion/55 bg-[#0c0c0c] text-vermilion"
                          : "border-white/15 bg-[#0c0c0c] text-ivory-dim group-hover:border-white/35"
                      }`}
                    >
                      {step.number}
                    </span>
                    <span
                      className={`text-sm font-medium transition-colors ${
                        active ? "text-ivory" : "text-ivory-dim group-hover:text-ivory"
                      }`}
                    >
                      {step.short}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Step Detail Card */}
          <LiquidGlassCard borderRadius={22} tint="neutral" zoom={0.86} className="p-6 sm:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep.number}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE }}
                className="grid gap-5 md:grid-cols-[1.2fr_0.8fr] md:items-center"
              >
                <div>
                  <h3 className="font-serif text-2xl italic font-normal text-ivory">
                    {activeStep.title}
                  </h3>
                  <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-ivory-soft">
                    {activeStep.summary}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  {activeStep.outputs.map((output) => (
                    <span
                      key={output}
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-black/40 px-3.5 py-1.5 text-xs text-ivory-soft"
                    >
                      <FiCheck aria-hidden="true" className="text-vermilion" size={12} />
                      {output}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </LiquidGlassCard>

          {/* Compact Open Engagement Strip */}
          <div className="mt-10 grid gap-6 md:grid-cols-3 md:gap-8">
            {engagementOptions.map((option) => (
              <div key={option.name} className="border-t border-white/[0.12] pt-4">
                <h3 className="text-base font-medium text-ivory">{option.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ivory-dim">{option.desc}</p>
              </div>
            ))}
          </div>

          {/* Quiet Ownership & Direct Contact Row */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-ivory-dim">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-vermilion">
                Included in handoff
              </span>
              {["Source code", "Documentation", "Docker config", "Walkthrough"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5 text-ivory-soft">
                  <FiCheck aria-hidden="true" className="text-vermilion" size={12} />
                  {item}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-5">
              <a
                href="https://github.com/KevalParmar75"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-ivory-soft transition-colors hover:text-vermilion"
              >
                <FaGithub aria-hidden="true" />
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/keval-parmar234/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-ivory-soft transition-colors hover:text-vermilion"
              >
                <FaLinkedin aria-hidden="true" />
                LinkedIn
              </a>
            </div>
          </div>
        </section>

        <LiquidSectionDivider label="FAQ" />

        {/* ── 6. Compact FAQ ──────────────────────────────────────────────── */}
        <section className="py-14 md:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
            <div className="lg:sticky lg:top-28">
              <h2 className="display-title text-balance drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
                Quick answers.
              </h2>
              <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-ivory-dim">
                Ownership, pricing, data handling, and working across time zones.
              </p>
              <button
                type="button"
                onClick={openChat}
                className="mt-6 inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.03] px-5 text-sm text-ivory-soft transition-colors hover:border-vermilion/55 hover:text-ivory cursor-pointer"
              >
                <FiMessageSquare aria-hidden="true" className="text-vermilion" />
                Ask the AI assistant
              </button>
            </div>

            <div className="space-y-3">
              {visibleFaqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <LiquidGlassCard
                    key={faq.question}
                    borderRadius={18}
                    tint="neutral"
                    zoom={0.86}
                    className="overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqIndex((current) => (current === index ? null : index))
                      }
                      aria-expanded={isOpen}
                      aria-controls={`freelance-faq-${index}`}
                      className="group flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 cursor-pointer"
                    >
                      <span className="text-sm font-medium text-ivory transition-colors group-hover:text-vermilion sm:text-[15px]">
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`liquid-icon-box flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-vermilion transition-transform duration-300 ${
                          isOpen ? "rotate-45" : "rotate-0"
                        }`}
                      >
                        <FiPlus size={15} />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`freelance-faq-${index}`}
                          key="answer"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.26, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-[64ch] border-t border-white/[0.06] px-5 pb-5 pt-4 text-sm leading-relaxed text-ivory-soft sm:px-6">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </LiquidGlassCard>
                );
              })}

              {FREELANCE_FAQS.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllFaqs((current) => !current)}
                  className="mt-2 inline-flex min-h-11 items-center rounded-full border border-white/12 px-5 text-xs font-medium text-ivory-soft transition-colors hover:border-vermilion/50 hover:text-ivory cursor-pointer"
                >
                  {showAllFaqs
                    ? "Show fewer questions"
                    : `Show ${FREELANCE_FAQS.length - 5} more questions`}
                </button>
              )}
            </div>
          </div>
        </section>

        <LiquidSectionDivider label="Project Inquiry" />

        {/* ── 7. Project Inquiry ──────────────────────────────────────────── */}
        <section id="inquiry" className="scroll-mt-24 py-14 md:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="display-title text-balance drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
                  Let&apos;s scope your build.
                </h2>
                <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-ivory-soft sm:text-base">
                  Share what you&apos;re building or automating. I reply within 24 hours with
                  honest feasibility feedback and a sensible next step.
                </p>
              </div>

              <div className="space-y-4 border-t border-white/[0.1] pt-6 text-sm">
                <div>
                  <p className="font-medium text-ivory">Direct engineering ownership</p>
                  <p className="mt-1 text-xs leading-relaxed text-ivory-dim">
                    You work straight with Keval Parmar — the person designing, building, and documenting the system.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-ivory">Not ready for a full brief?</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={openChat}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 text-xs font-medium text-ivory-soft transition-colors hover:border-vermilion/55 hover:text-ivory cursor-pointer"
                    >
                      <FiMessageSquare aria-hidden="true" className="text-vermilion" />
                      Talk to AI assistant
                    </button>
                    <Link
                      to="/collaborate"
                      className="inline-flex min-h-10 items-center px-2 text-xs font-medium text-vermilion transition-colors hover:text-ivory"
                    >
                      General contact page
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <LiquidGlassCard borderRadius={26} tint="mint" zoom={0.88} className="p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
                <h3 className="font-serif text-2xl italic font-normal text-ivory">
                  Project brief
                </h3>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]"
                />
              </div>
              <FreelanceInquiryForm
                selectedCategory={categorySelection.category}
                selectionToken={categorySelection.token}
              />
            </LiquidGlassCard>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] bg-[#000000]/60 py-8 text-center backdrop-blur-md">
        <p className="flex items-center justify-center gap-3 font-mono text-xs tracking-[0.2em] tabular-nums text-ivory-faint">
          <span>{"\u00a9"} 2026 KEVAL_PARMAR</span>
          <span className="h-1 w-1 rounded-full bg-white/10" aria-hidden="true" />
          <span>POWERED_BY_AI</span>
        </p>
        <span className="decal-easter-egg">"to automate and overwrite..."</span>
      </footer>

      <AnimatePresence>
        {!isChatOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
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
                Loading assistant...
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

      <style>{`
        * { box-sizing: border-box; }
        @media (pointer: fine) {
          .custom-cursor-wrapper * { cursor: none !important; }
        }

        /* ── Hero Display & Section Titles (Matches Home.tsx) ─────── */
        .hero-display {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: clamp(2.55rem, 5.4vw, 4.55rem);
          line-height: 1.06;
          letter-spacing: -0.035em;
          color: var(--color-text-primary);
        }
        .hero-display .font-serif {
          letter-spacing: -0.02em;
        }
        .display-title {
          font-family: var(--font-serif);
          font-weight: 400;
          font-style: italic;
          font-size: clamp(2.15rem, 4.5vw, 3.35rem);
          letter-spacing: -0.02em;
          line-height: 1.08;
          color: var(--color-text-primary);
        }

        /* ── Pipeline Signal Pulse ────────────────────────────────── */
        .pipeline-rail {
          overflow: hidden;
        }
        .pipeline-pulse {
          position: absolute;
          top: -1px;
          left: -18%;
          width: 18%;
          height: 3px;
          border-radius: 9999px;
          background: linear-gradient(90deg, transparent 0%, #E98259 60%, transparent 100%);
          animation: pipelineTravel 4.2s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }
        @keyframes pipelineTravel {
          0% { left: -18%; opacity: 0; }
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { left: 100%; opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pipeline-pulse {
            animation: none;
            display: none;
          }
        }

        /* ── Liquid Glass Section Divider Tube & Node ─────────────── */
        .liquid-divider-line {
          height: 2px;
          border-radius: 9999px;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.16) 35%,
            transparent 50%,
            rgba(255, 255, 255, 0.16) 65%,
            transparent 100%
          );
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
        }
        .liquid-divider-pill {
          backdrop-filter: url(#panel-liquid-glass) blur(3px) saturate(150%);
          -webkit-backdrop-filter: blur(3px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.28),
            inset 0 -1px 1px rgba(255, 255, 255, 0.06),
            0 6px 20px rgba(0, 0, 0, 0.5);
        }

        /* ── Smoked Apple Liquid Glass Card ───────────────────────── */
        .liquid-glass-card {
          --mx: 50%;
          --my: 50%;
          background: rgba(4, 8, 6, 0.36);
          backdrop-filter: url(#panel-liquid-glass) blur(2.5px) saturate(145%) brightness(0.75);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.75);
          border: 1px solid rgba(255, 255, 255, 0.09);
          box-shadow:
            inset 0 1px 0.5px 0 rgba(255, 255, 255, 0.22),
            inset 0 -1px 1.5px 0 rgba(255, 255, 255, 0.06),
            0 16px 40px -8px rgba(0, 0, 0, 0.65);
          transition: border-color 0.35s ease, box-shadow 0.35s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .liquid-glass-card:hover {
          border-color: rgba(255, 255, 255, 0.14);
          box-shadow:
            inset 0 1px 1px 0 rgba(255, 255, 255, 0.3),
            inset 0 -1.5px 2px 0 rgba(255, 255, 255, 0.08),
            0 22px 48px -8px rgba(0, 0, 0, 0.78);
        }
        .liquid-glass-card.liquid-service-tab-active {
          background: rgba(233, 130, 89, 0.08);
          border-color: rgba(233, 130, 89, 0.45);
          box-shadow:
            inset 0 1px 1px 0 rgba(233, 130, 89, 0.32),
            inset 0 -1.5px 2px 0 rgba(255, 255, 255, 0.06),
            0 18px 42px -10px rgba(0, 0, 0, 0.72);
        }

        /* ── Whisper-Thin Specular Meniscus Rim ──────────────────── */
        .liquid-card-rim {
          position: absolute;
          inset: 0;
          padding: 1px;
          background: linear-gradient(
            165deg,
            rgba(255, 255, 255, 0.26) 0%,
            rgba(255, 255, 255, 0.02) 38%,
            transparent 68%,
            transparent 100%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          z-index: 1;
        }

        /* ── Subtle Interactive Pointer Glint ────────────────────── */
        .liquid-card-glare {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            260px circle at var(--mx) var(--my),
            rgba(255, 255, 255, 0.065),
            transparent 70%
          );
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: 1;
        }
        .liquid-glass-card:hover .liquid-card-glare {
          opacity: 1;
        }

        /* ── Liquid Glass Form Inputs (Matches Collaborate.tsx) ──── */
        .liquid-input {
          color-scheme: dark;
          background: rgba(4, 8, 6, 0.45);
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

        /* ── Inner Glass Elements (Icon Boxes) ───────────────────── */
        .liquid-icon-box {
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.25),
            0 4px 12px rgba(0, 0, 0, 0.35);
        }

        /* ── Liquid Glass Pill Buttons ───────────────────────────── */
        .liquid-pill-btn {
          backdrop-filter: url(#apple-liquid-glass) blur(2.5px) saturate(145%) brightness(0.76);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.76);
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          transition: border-color 0.3s ease, box-shadow 0.3s ease, background-color 0.3s ease;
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

        /* ── Spherical Liquid Glass Chat Orb ───────────────────────── */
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
    </div>
  );
}
