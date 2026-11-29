import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useScroll, useSpring } from "framer-motion";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import freelanceChatContext from "../data/freelanceChatContext";
import {
  LiquidChatOrb,
  LiquidGlassCard,
  LiquidGlassPill,
  LiquidLensFilter,
} from "../components/LiquidGlass";
import { TINT_ACCENTS, type GlassTint } from "../components/LiquidGlass.shared";
import { useCardLensMap } from "../hooks/useLensMap";
import {
  FREELANCE_FAQS,
  FREELANCE_SCHEMA,
  PAGE_SEO,
  setPageMetadata,
} from "../seo";
import {
  FaBrain,
  FaServer,
  FaRobot,
  FaArrowRight,
  FaCheckCircle,
  FaLayerGroup,
  FaShieldAlt,
  FaPaperPlane,
  FaPlus,
} from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";

const EASE = [0.22, 1, 0.36, 1] as const;

const ChatModal = lazy(() => import("../components/ChatModal"));
const AsciiKoiCanvas = lazy(() => import("../components/AsciiKoiCanvas"));
const LiquidGlassCursor = lazy(() => import("../components/LiquidGlassCursor"));

const Grain = () => (
  <div
    className="pointer-events-none fixed inset-0 z-[80] opacity-[0.05] mix-blend-overlay"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    }}
  />
);

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] z-[96] origin-left bg-gradient-to-r from-transparent via-vermilion/70 to-vermilion/30"
      style={{ scaleX }}
    />
  );
};

const LiquidSectionDivider = ({ label }: { label?: string }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div
      ref={ref}
      className="relative max-w-6xl mx-auto py-6 md:py-10 flex items-center justify-center gap-4 select-none"
    >
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 1.1, ease: EASE }}
        className="liquid-divider-line flex-1 origin-right"
      />
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 0.25 }}
        className="liquid-divider-pill px-3.5 py-1 rounded-full flex items-center gap-2 shrink-0"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]" aria-hidden="true" />
        {label && (
          <span className="font-mono text-[11px] tracking-[0.24em] uppercase text-vermilion/90">
            {label}
          </span>
        )}
      </motion.div>
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 1.1, ease: EASE }}
        className="liquid-divider-line flex-1 origin-left"
      />
    </div>
  );
};

const SectionHeader = ({
  index,
  eyebrow,
  title,
  className = "",
}: {
  index: string;
  eyebrow: string;
  title: string;
  className?: string;
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <div ref={ref} className={`mb-10 md:mb-14 ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE }}
        className="flex items-center gap-4 mb-4"
      >
        <span className="font-mono text-[11px] tracking-[0.35em] uppercase text-vermilion tabular-nums">
          {index} / {eyebrow}
        </span>
        <motion.span
          className="liquid-divider-line max-w-[160px] flex-1 origin-left"
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 1, ease: EASE, delay: 0.2 }}
        />
      </motion.div>
      <h2 className="display-title drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
        {title}
      </h2>
    </div>
  );
};

export default function Freelance() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasOpenedChat, setHasOpenedChat] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showEffects, setShowEffects] = useState(false);
  const [showCursor, setShowCursor] = useState(false);
  const lensMapUrl = useCardLensMap();

  const openChat = () => {
    setHasOpenedChat(true);
    setIsChatOpen(true);
  };

  const services = [
    {
      id: "rag",
      icon: FaServer,
      label: "RAG",
      title: "RAG & Document Q&A",
      tagline: "Chatbots grounded in your documents with verifiable source citations",
      description:
        "Retrieval-augmented systems built on your internal docs, policies, catalogues, or support history. Answers are strictly grounded in your data with inline source references—and a clean fallback when the answer isn't there.",
      deliverables: [
        "Document ingestion, parsing, and hybrid vector retrieval",
        "Grounded answers with source citations & prompt-injection guards",
        "Evaluation suite built from your real user questions",
      ],
      stack: ["Python", "LlamaIndex / LangChain", "pgvector / ChromaDB", "Qwen 2.5 / OpenAI"],
      tint: "cyan" as GlassTint,
    },
    {
      id: "agents",
      icon: FaRobot,
      label: "Agents",
      title: "Multi-Agent & Tool-Calling Workflows",
      tagline: "Stateful assistants that query live systems and execute actions",
      description:
        "Assistants that connect to your database or APIs to handle bookings, lookups, and multi-step business workflows. Architected with LangGraph state machines so every step is deterministic, auditable, and easy to debug.",
      deliverables: [
        "Live database & REST API tool-calling workflows in LangGraph",
        "Multilingual (English, Hindi, Gujarati) & voice/TTS interfaces",
        "Structured output validation, caching, and model failover",
      ],
      stack: ["Python", "LangGraph", "FastAPI / Django", "Edge-TTS"],
      tint: "mint" as GlassTint,
    },
    {
      id: "inference",
      icon: FaBrain,
      label: "LLM Ops",
      title: "Cost-Optimized LLM Hosting & Inference",
      tagline: "Cut API bills by migrating to open-weight or self-hosted models",
      description:
        "Stop overpaying for proprietary APIs on high-volume tasks. I benchmark and migrate workflows to open-weight models or self-hosted VPS setups with multi-provider fallback so your app stays fast and under budget.",
      deliverables: [
        "Open-weight migration (Qwen 2.5, Gemma, quantized GGUF)",
        "Self-hosted Ollama / VPS deployment via Docker & Dokploy",
        "Multi-provider rate-limit failover & token-cost benchmarks",
      ],
      stack: ["Docker", "Dokploy", "Ollama", "NVIDIA NIM / Groq"],
      tint: "cyan" as GlassTint,
    },
    {
      id: "fullstack",
      icon: FaLayerGroup,
      label: "Full-Stack",
      title: "Full-Stack AI Web Apps & MVPs",
      tagline: "Complete product engineering: backend, database, frontend, deployment",
      description:
        "A production web application—not a Jupyter notebook. I build the API, database schema, streaming React/Next.js interface, and containerized deployment so your users get a fast, finished product.",
      deliverables: [
        "Django REST, FastAPI, or Go API + PostgreSQL / MongoDB",
        "React / Next.js + TypeScript UI with real-time token streaming",
        "Auth, admin dashboards, and containerized deployment",
      ],
      stack: ["React / Next.js", "TypeScript", "Django / Go", "PostgreSQL"],
      tint: "mint" as GlassTint,
    },
    {
      id: "automation",
      icon: FaShieldAlt,
      label: "Automation",
      title: "Business Process & Outbound Automation",
      tagline: "Automated lead discovery, outreach pipelines, and AI-enabled sites",
      description:
        "Custom automation pipelines that eliminate repetitive manual work—from scheduled web scraping and personalized email workflows to fast, mobile-ready business websites with integrated FAQ and booking assistants.",
      deliverables: [
        "Automated extraction, enrichment, and outreach pipelines",
        "Multilingual sites with embedded FAQ & booking assistants",
        "WhatsApp/Instagram routine automation & team handoff dashboard",
      ],
      stack: ["Python", "React", "Docker", "Messaging APIs"],
      tint: "gold" as GlassTint,
    },
  ];

  const workflowSteps = [
    {
      num: "01",
      name: "Scoping call",
      desc: "We align on your goal, available data, and success criteria. You receive a concise written scope with clear milestones and fixed deliverables.",
    },
    {
      num: "02",
      name: "Working prototype",
      desc: "An early build wired to your real documents or APIs so you can test behavior on actual edge cases instead of static mockups.",
    },
    {
      num: "03",
      name: "Production hardening",
      desc: "Structured output validation, model fallbacks, response caching, prompt-injection guards, and latency/cost optimization.",
    },
    {
      num: "04",
      name: "Clean handoff",
      desc: "Full source code ownership, Dockerized deployment, environment docs, and a walkthrough so your team can maintain it independently.",
    },
  ];

  const engagementHighlights = [
    { label: "Prototype", value: "5–10 days" },
    { label: "Full-stack MVP", value: "2–4 weeks" },
    { label: "Pricing", value: "Milestone" },
    { label: "Ownership & Reply", value: "100% / 24h" },
  ];

  const faqs = FREELANCE_FAQS;

  useEffect(() => {
    setPageMetadata({
      ...PAGE_SEO.freelance,
      structuredData: FREELANCE_SCHEMA,
    });
    const frame = window.requestAnimationFrame(() => {
      setShowEffects(true);
      setShowCursor(
        window.matchMedia("(pointer: fine)").matches &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div
      className={`relative min-h-screen bg-[#000000] text-ivory font-sans overflow-x-hidden selection:bg-[#000000]/30 selection:text-ivory ${
        showCursor ? "custom-cursor-wrapper" : ""
      }`}
    >
      {/* ── Shared SVG Optical Refraction Filter for All Liquid Glass Cards ── */}
      {lensMapUrl && (
        <LiquidLensFilter id="panel-liquid-glass" mapUrl={lensMapUrl} preset="card" />
      )}

      {/* ── Custom Liquid Glass Cursor & Live ASCII Koi Pond ── */}
      {showEffects && (
        <Suspense fallback={null}>
          {showCursor && <LiquidGlassCursor />}
          <AsciiKoiCanvas />
        </Suspense>
      )}

      {/* Ambient gradient glow in center water */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_50%_30%,rgba(233,130,89,0.05)_0%,transparent_70%)]" />

      {/* ── Fixed Top Navbar & Page Chrome ── */}
      <Navbar />
      <ScrollProgress />
      <Grain />

      {/* ── Main Content Container ── */}
      <main id="main-content" className="relative z-10 pt-28 md:pt-36 pb-24 max-w-6xl mx-auto px-6 md:px-10">
        {/* ── Hero Section ── */}
        <section className="text-center max-w-4xl mx-auto mb-16 md:mb-20">
          <div className="flex justify-center items-center gap-4 mb-6">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-vermilion/40" />
            <span className="font-mono text-[11px] tracking-[0.35em] uppercase text-vermilion">
              freelance.services
            </span>
            <span className="h-px w-12 bg-gradient-to-r from-vermilion/40 to-transparent" />
          </div>

          <motion.h1
            initial={{ opacity: 1, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="hero-display text-balance mb-6 drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]"
          >
            Freelance{" "}
            <span className="font-serif italic font-normal text-vermilion">
              AI applications,
            </span>{" "}
            RAG &amp; automation built end to end.
          </motion.h1>

          <motion.p
            initial={{ opacity: 1, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
            className="text-sm md:text-lg text-ivory-soft max-w-xl mx-auto font-light leading-relaxed mb-10 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
          >
            I'm Keval, an AI application engineer and full-stack developer. I build grounded RAG
            systems, LangGraph agents, cost-optimized LLM backends, and the web apps around them.
            Based in India, working remotely with teams worldwide.
          </motion.p>

          {/* Quick CTA Actions */}
          <motion.div
            initial={{ opacity: 1, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.12 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <LiquidGlassPill
              to="/collaborate"
              variant="primary"
              className="px-7 py-3.5 text-sm font-medium text-ivory min-h-[44px]"
            >
              <span>Start a conversation</span>
              <FiArrowUpRight className="text-base text-vermilion" aria-hidden="true" />
            </LiquidGlassPill>

            <LiquidGlassPill
              onClick={openChat}
              variant="secondary"
              className="px-7 py-3.5 text-sm font-medium text-ivory min-h-[44px]"
            >
              <FaBrain className="text-sm text-vermilion" aria-hidden="true" />
              <span>Ask my AI assistant</span>
            </LiquidGlassPill>
          </motion.div>
        </section>

        {/* ── Upfront Engagement & Timeline Anchors (Matches Home Stats Strip) ── */}
        <section aria-label="Engagement summary" className="mb-12 md:mb-16">
          <LiquidGlassCard borderRadius={28} zoom={0.9}>
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
              {engagementHighlights.map((item) => (
                <div key={item.label} className="flex flex-col items-center text-center gap-2 py-6 md:py-8 px-4">
                  <span className="font-serif font-normal text-2xl sm:text-3xl md:text-4xl text-ivory tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                    {item.value}
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-vermilion">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </LiquidGlassCard>
        </section>

        <LiquidSectionDivider label="01 · SERVICES" />

        {/* ── 01 / Services Grid ── */}
        <section className="py-10 md:py-16">
          <SectionHeader
            index="01"
            eyebrow="services.scope"
            title="What I can build for you"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {services.map((service, index) => {
              const Icon = service.icon;
              const badgeStyle = TINT_ACCENTS[service.tint].badge;
              const isLastOdd =
                services.length % 2 !== 0 && index === services.length - 1;

              return (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, ease: EASE, delay: index * 0.08 }}
                  className={`h-full ${isLastOdd ? "md:col-span-2" : ""}`}
                >
                  <LiquidGlassCard
                    borderRadius={26}
                    tint={service.tint}
                    className="p-7 sm:p-9 h-full flex flex-col justify-between transition-transform duration-500 hover:-translate-y-1"
                  >
                    <div>
                      {/* Top Bar with Icon & Tag */}
                      <div className="flex items-center justify-between mb-6">
                        <div className="liquid-icon-box w-12 h-12 rounded-2xl flex items-center justify-center text-vermilion text-xl" aria-hidden="true">
                          <Icon />
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase border ${badgeStyle}`}
                        >
                          {service.label}
                        </span>
                      </div>

                      <div className={isLastOdd ? "grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] lg:gap-8 lg:items-start" : ""}>
                        <div>
                          {/* Title & Tagline */}
                          <h3 className="text-2xl md:text-3xl font-serif italic font-normal text-ivory mb-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                            {service.title}
                          </h3>
                          <p className="text-sm md:text-base text-vermilion font-medium mb-4">
                            {service.tagline}
                          </p>

                          <p className="text-sm md:text-[15px] text-ivory-soft leading-relaxed mb-6 font-normal">
                            {service.description}
                          </p>
                        </div>

                        {/* Key Deliverables */}
                        <div className={`space-y-3 mb-7 ${isLastOdd ? "lg:pt-2 lg:mb-6" : ""}`}>
                          {service.deliverables.map((item, dIdx) => (
                            <div
                              key={dIdx}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-ivory"
                            >
                              <FaCheckCircle className="text-vermilion text-xs mt-1 shrink-0" aria-hidden="true" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Tech Stack Tags & Primary Card CTA */}
                    <div className="pt-5 border-t border-white/[0.09] flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5" aria-label="Tech stack">
                        {service.stack.map((tech, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/[0.06] text-[11px] font-mono text-ivory-dim"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <Link
                        to="/collaborate"
                        state={{ selectedService: service.title }}
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-vermilion/35 bg-vermilion/[0.08] hover:bg-vermilion/[0.16] text-xs font-medium tracking-wide text-ivory hover:text-vermilion transition-colors cursor-pointer group shrink-0"
                      >
                        <span>Inquire about {service.label}</span>
                        <FaArrowRight className="text-[11px] text-vermilion group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                      </Link>
                    </div>
                  </LiquidGlassCard>
                </motion.div>
              );
            })}
          </div>
        </section>

        <LiquidSectionDivider label="02 · PROCESS" />

        {/* ── 02 / Engineering Process ── */}
        <section className="py-10 md:py-16">
          <SectionHeader
            index="02"
            eyebrow="delivery.process"
            title="How a project runs"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {workflowSteps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: EASE, delay: idx * 0.08 }}
                className="h-full"
              >
                <LiquidGlassCard
                  borderRadius={22}
                  tint="neutral"
                  zoom={0.84}
                  className="p-6 h-full transition-transform duration-500 hover:-translate-y-1"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-sm tracking-[0.25em] text-vermilion tabular-nums">
                        {step.num}
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-white/20" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg md:text-xl font-medium text-ivory mb-2">
                      {step.name}
                    </h3>
                    <p className="text-sm text-ivory-soft leading-relaxed font-normal">
                      {step.desc}
                    </p>
                  </div>
                </LiquidGlassCard>
              </motion.div>
            ))}
          </div>
        </section>

        <LiquidSectionDivider label="03 · FAQ" />

        {/* ── 03 / Frequently Asked Questions ── */}
        <section className="py-10 md:py-16 max-w-4xl mx-auto">
          <SectionHeader
            index="03"
            eyebrow="common.questions"
            title="Common questions"
          />

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, ease: EASE, delay: idx * 0.06 }}
                >
                  <LiquidGlassCard
                    borderRadius={20}
                    tint="neutral"
                    zoom={0.86}
                    className="overflow-hidden transition-colors duration-300"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${idx}`}
                      className="w-full px-6 py-5 sm:px-7 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-base sm:text-lg font-medium text-ivory group-hover:text-vermilion transition-colors">
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`liquid-icon-box w-8 h-8 rounded-full flex items-center justify-center text-xs text-vermilion shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-45" : "rotate-0"
                        }`}
                      >
                        <FaPlus />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-answer-${idx}`}
                          key="content"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.32, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-6 sm:px-7 sm:pb-7 pt-2 border-t border-white/[0.06]">
                            <p className="text-sm md:text-base text-ivory-soft font-normal leading-relaxed max-w-prose">
                              {faq.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </LiquidGlassCard>
                </motion.div>
              );
            })}
          </div>
        </section>

        <LiquidSectionDivider label="04 · INQUIRE" />

        {/* ── Call To Action Liquid Glass Panel ── */}
        <section className="py-10 md:py-14">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <LiquidGlassCard
              borderRadius={32}
              tint="mint"
              zoom={0.9}
              className="p-8 sm:p-14 text-center max-w-4xl mx-auto"
            >
              <div className="max-w-2xl mx-auto">
                <span className="liquid-icon-box w-13 h-13 rounded-full inline-flex items-center justify-center text-xl text-vermilion mb-6" aria-hidden="true">
                  <FaPaperPlane />
                </span>
                <h2 className="display-title mb-4 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                  Have a project in mind?
                </h2>
                <p className="text-sm md:text-base text-ivory-soft font-light leading-relaxed mb-9 max-w-xl mx-auto">
                  I scope projects into tight, transparent milestones and ship a working prototype
                  connected to your real data early. Tell me what you're building—I'll give you a
                  clear technical plan and timeline upfront.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4">
                  <LiquidGlassPill
                    to="/collaborate"
                    variant="primary"
                    className="px-7 py-3.5 text-sm font-medium text-ivory min-h-[44px]"
                  >
                    <span>Start a project inquiry</span>
                    <FiArrowUpRight className="text-base text-vermilion" aria-hidden="true" />
                  </LiquidGlassPill>

                  <LiquidGlassPill
                    onClick={openChat}
                    variant="secondary"
                    className="px-7 py-3.5 text-sm font-medium text-ivory min-h-[44px]"
                  >
                    <FaBrain className="text-sm text-vermilion" aria-hidden="true" />
                    <span>Ask my AI assistant</span>
                  </LiquidGlassPill>
                </div>
              </div>
            </LiquidGlassCard>
          </motion.div>
        </section>
      </main>

      {/* ── Floating Spherical Liquid Glass Chat Orb ── */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.div
            key="freelance-chat-orb"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[85]"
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
                className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-full bg-black/80 border border-white/15 font-mono text-xs text-ivory-soft backdrop-blur-md"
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

      {/* ── Footer ── */}
      <footer className="relative z-10 py-8 text-center bg-[#000000]/60 backdrop-blur-md border-t border-white/[0.06]">
        <p className="font-mono text-ivory-faint text-xs tracking-[0.2em] tabular-nums flex items-center justify-center gap-3">
          <span>© 2026 KEVAL_PARMAR</span>
          <span className="w-1 h-1 rounded-full bg-white/10" aria-hidden="true" />
          <span>POWERED_BY_AI</span>
        </p>

        <span className="decal-easter-egg">
          "to automate and overwrite..."
        </span>
      </footer>

      <style>{`
        * { box-sizing: border-box; }
        @media (pointer: fine) {
          .custom-cursor-wrapper * { cursor: none !important; }
        }

        /* ── Hero Display & Section Titles (Matches Home.tsx) ─────── */
        .hero-display {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: clamp(2.45rem, 5.8vw, 4.75rem);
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
          font-size: clamp(2.2rem, 6vw, 4.2rem);
          letter-spacing: -0.02em;
          line-height: 1.08;
          color: var(--color-text-primary);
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
          background: rgba(4, 8, 6, 0.34);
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
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .liquid-pill-primary {
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.28),
            inset 0 -1px 1.5px rgba(255, 255, 255, 0.08),
            0 10px 28px -4px rgba(0, 0, 0, 0.55);
        }
        .liquid-pill-primary:hover {
          border-color: rgba(255, 255, 255, 0.3);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.38),
            inset 0 -1px 2px rgba(255, 255, 255, 0.1),
            0 14px 34px -4px rgba(0, 0, 0, 0.7);
        }
        .liquid-pill-secondary {
          border: 1px solid rgba(255, 255, 255, 0.11);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.22),
            inset 0 -1px 1px rgba(255, 255, 255, 0.08),
            0 10px 28px -4px rgba(0, 0, 0, 0.5);
        }
        .liquid-pill-secondary:hover {
          border-color: rgba(255, 255, 255, 0.22);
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
