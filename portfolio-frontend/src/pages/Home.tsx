import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  animate,
} from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import type { IconType } from "react-icons";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import {
  getProjectHomeTeaser,
  HOME_SCHEMA,
  optimizeCloudinaryImage,
  PAGE_SEO,
  setPageMetadata,
} from "../seo";
import {
  LiquidChatOrb,
  LiquidGlassCard,
  LiquidGlassPill,
  LiquidLensFilter,
} from "../components/LiquidGlass";
import { useCardLensMap } from "../hooks/useLensMap";
import type { About, Experience, Project, Skill, Social } from "../types";
import { portfolioSnapshot } from "../data/portfolioSnapshot";
import freelanceChatContext from "../data/freelanceChatContext";
import {
  SiPython,
  SiDjango,
  SiMongodb,
  SiReact,
  SiTailwindcss,
  SiDocker,
  SiOpenai,
  SiFastapi,
  SiHtml5,
  SiCss3,
  SiJavascript,
  SiTypescript,
  SiOllama,
  SiGithub,
  SiLinkedin,
  SiInstagram,
  SiGmail,
  SiFlask,
  SiHuggingface,
  SiStreamlit,
  SiX,
} from "react-icons/si";
import {
  FaServer,
  FaGlobe,
  FaLink,
  FaProjectDiagram,
  FaBrain,
  FaTimes,
  FaHandshake,
  FaRobot,
  FaCogs,
} from "react-icons/fa";
import { FiChevronDown, FiGrid, FiList } from "react-icons/fi";

const ChatModal = lazy(() => import("../components/ChatModal"));
const AsciiKoiCanvas = lazy(() => import("../components/AsciiKoiCanvas"));
const LiquidGlassCursor = lazy(() => import("../components/LiquidGlassCursor"));
const MagicBento = lazy(() => import("../components/MagicBento"));
const FlexCarousel = lazy(() => import("../components/FlexCarousel"));
const PixelCard = lazy(() => import("../components/PixelCard"));

const skillIconMap: Record<string, IconType> = {
  python: SiPython,
  django: SiDjango,
  mongodb: SiMongodb,
  html: SiHtml5,
  css: SiCss3,
  javascript: SiJavascript,
  typescript: SiTypescript,
  react: SiReact,
  tailwindcss: SiTailwindcss,
  "git / github": SiGithub,
  docker: SiDocker,
  ollama: SiOllama,
  openai: SiOpenai,
  fastapi: SiFastapi,
  flask: SiFlask,
  streamlit: SiStreamlit,
  transformers: SiHuggingface,
  "hugging face": SiHuggingface,
  langchain: FaLink,
  langgraph: FaProjectDiagram,
  collaborate: FaHandshake,
  "rag (retrieval-augmented generation)": FaBrain,
  "agentic-ai": FaRobot,
  "agentic ai": FaRobot,
  harness: FaCogs,
};

const socialIconMap: Record<string, IconType> = {
  github: SiGithub,
  linkedin: SiLinkedin,
  instagram: SiInstagram,
  gmail: SiGmail,
  email: SiGmail,
  website: FaGlobe,
  twitter: SiX,
  "twitter/x": SiX,
  collaborate: FaHandshake,
  collaboration: FaHandshake,
  x: SiX,
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* ── Liquid Glass Section Divider (Refractive Tube + Center Crystal Node) ──── */
const LiquidSectionDivider = ({ label }: { label?: string }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div
      ref={ref}
      className="relative max-w-6xl mx-auto px-6 md:px-10 py-6 md:py-10 flex items-center justify-center gap-4 select-none"
    >
      {/* Left Refractive Glass Tube */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 1.1, ease: EASE }}
        className="liquid-divider-line flex-1 origin-right"
      />

      {/* Center Liquid Droplet Node / Pill */}
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 0.25 }}
        className="liquid-divider-pill px-3.5 py-1 rounded-full flex items-center gap-2 shrink-0"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]" />
        {label && (
          <span className="font-mono text-[9px] tracking-[0.28em] uppercase text-vermilion/90">
            {label}
          </span>
        )}
      </motion.div>

      {/* Right Refractive Glass Tube */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 1.1, ease: EASE }}
        className="liquid-divider-line flex-1 origin-left"
      />
    </div>
  );
};

/* ── Film grain overlay ─────────────────────────────────────────────────────── */
const Grain = () => (
  <div
    className="pointer-events-none fixed inset-0 z-[80] opacity-[0.05] mix-blend-overlay"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    }}
  />
);

/* ── Scroll progress bar ────────────────────────────────────────────────────── */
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

/* ── Staggered word reveal (used for headings) ──────────────────────────────── */
const RevealWords = ({
  text,
  className = "",
  delay = 0,
  once = true,
}: {
  text: string;
  className?: string;
  delay?: number;
  once?: boolean;
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once, amount: 0.5 });
  return (
    <span ref={ref} className={className} aria-label={text}>
      {text.split(" ").map((word, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em] mr-[0.28em] last:mr-0"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "110%", rotate: 4, opacity: 0 }}
            animate={inView ? { y: 0, rotate: 0, opacity: 1 } : {}}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.08 }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

/* ── Section header: number + eyebrow + serif title ─────────────────────────── */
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
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <div ref={ref} className={`mb-12 md:mb-16 ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE }}
        className="flex items-center gap-4 mb-5"
      >
        <span className="font-mono text-[10px] md:text-[11px] tracking-[0.35em] uppercase text-vermilion">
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
        <RevealWords text={title} />
      </h2>
    </div>
  );
};

/* ── Floating Refractive Quote Capsule (Replaces Opaque ImageBreak) ────────── */
const QuoteBreak = ({ quote, tag }: { quote: string; tag: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [35, -35]);

  return (
    <section ref={ref} className="relative py-12 md:py-20 px-6 max-w-5xl mx-auto">
      <motion.div style={{ y }} className="will-change-transform">
        <LiquidGlassCard
          borderRadius={32}
          zoom={0.85}
          className="px-8 py-12 md:px-16 md:py-16 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-vermilion/50" />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-vermilion">
              {tag}
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-vermilion/50" />
          </div>
          <p className="font-serif italic text-2xl md:text-4xl lg:text-[2.5rem] text-ivory leading-snug max-w-3xl mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
            <RevealWords text={`"${quote}"`} />
          </p>
        </LiquidGlassCard>
      </motion.div>
    </section>
  );
};

/* ── Count-up stat ──────────────────────────────────────────────────────────── */
const Stat = ({
  value,
  suffix,
  label,
  idx,
}: {
  value: number;
  suffix?: string;
  label: string;
  idx: number;
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const mv = useMotionValue(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || value <= 0) return;
    const controls = animate(mv, value, {
      duration: 2,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, mv]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: EASE, delay: idx * 0.12 }}
      className="flex flex-col items-center text-center gap-2 py-8 md:py-10 px-4"
    >
      <span className="font-serif text-4xl md:text-6xl text-ivory tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
        {display}
        {suffix}
      </span>
      <span className="font-mono text-[10px] md:text-[11px] tracking-[0.3em] uppercase text-vermilion">
        {label}
      </span>
    </motion.div>
  );
};

/* ── Simplified bio reveal inside Liquid Glass ──────────────────────────────── */
const ScrollBio = ({ text }: { text: string }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const paragraphs = text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div ref={ref} className="space-y-6">
      {paragraphs.map((para, pi) => (
        <motion.p
          key={pi}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: EASE, delay: pi * 0.15 }}
          className="text-lg md:text-2xl leading-relaxed text-ivory font-light drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
        >
          {para}
        </motion.p>
      ))}
    </div>
  );
};

/* ── Category metadata for MagicBento skills (zero progress bars) ───────────── */
const SKILL_CATEGORY_META: Record<
  string,
  { title: string; subtitle: string; projectFilter: ProjectFilter }
> = {
  ai: {
    title: "AI & Agentic Systems",
    subtitle: "LLM orchestration, retrieval pipelines & custom harnesses",
    projectFilter: "ai",
  },
  frontend: {
    title: "Frontend",
    subtitle: "Production interfaces & rapid prototypes",
    projectFilter: "fullstack",
  },
  backend: {
    title: "Backend & Data",
    subtitle: "APIs, auth & hybrid storage",
    projectFilter: "fullstack",
  },
  tools: {
    title: "Workflow & Tooling",
    subtitle: "Version control & delivery",
    projectFilter: "all",
  },
};

type ProjectFilter = "all" | "ai" | "fullstack" | "systems";

const PROJECT_FILTER_LABELS: { id: ProjectFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI & Agents" },
  { id: "fullstack", label: "Full-Stack" },
  { id: "systems", label: "Systems & ML" },
];

const PROJECT_FILTER_MAP: Record<string, ProjectFilter[]> = {
  saptri: ["ai", "systems"],
  "optimus-ai-assistant": ["ai", "systems"],
  "adiyogi-wellness": ["ai", "fullstack"],
  "museum-ticket-booking-assistant": ["ai", "fullstack"],
  "financial-assistant-bot": ["ai"],
  "talent-tuner": ["fullstack"],
  "flower-image-generator-using-dcgan": ["systems"],
};

const HOME_CAROUSEL_PROJECTS = [
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/15802_ezjwod",
    alt: "Saptri autonomous research runtime terminal interface",
    title: "Saptri",
    subtitle: "Rust Agent Harness · BYOK",
    slug: "saptri",
  },
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/Screenshot_247_puhsxc",
    alt: "Adiyogi Wellness React and Django AI platform screenshot",
    title: "Adiyogi Wellness",
    subtitle: "React · Django REST · AI",
    slug: "adiyogi-wellness",
  },
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/s1_u7u5hn",
    alt: "Museum Ticket Booking Assistant web interface screenshot",
    title: "Museum Ticket Booking",
    subtitle: "LangGraph · QR Ticketing",
    slug: "museum-ticket-booking-assistant",
  },
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/t1_rsaqxj",
    alt: "Talent Tuner Flask and Gemini API review app screenshot",
    title: "Talent Tuner",
    subtitle: "Flask · Gemini API",
    slug: "talent-tuner",
  },
  {
    src: "https://res.cloudinary.com/diqfhcesq/image/upload/f_auto,q_auto,w_1200,c_limit/v1/media/project_screenshots/f1_okzso9",
    alt: "Financial Assistant Bot Streamlit chatbot screenshot",
    title: "Financial Assistant Bot",
    subtitle: "LangGraph · Streamlit",
    slug: "financial-assistant-bot",
  },
];

/* ── Interactive About Card (keeps full bio + scannable tabs) ────────────────── */
const InteractiveAboutCard = ({ bio }: { bio: string }) => {
  const [tab, setTab] = useState<"overview" | "workflow" | "focus">("overview");
  const paragraphs = bio
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const tabs = [
    { id: "overview" as const, label: "Overview" },
    { id: "workflow" as const, label: "How I Build" },
    { id: "focus" as const, label: "Focus Areas" },
  ];

  const focusPillars = [
    {
      title: "Agentic Systems",
      detail: "Multi-step LangGraph workflows, custom Rust harnesses, tool calling, and reliable fallback paths.",
    },
    {
      title: "RAG & Retrieval",
      detail: "Hybrid search pipelines grounded in real documents with clear provenance and source citations.",
    },
    {
      title: "Full-Stack AI Apps",
      detail: "Complete React, TypeScript, Django, and FastAPI products ready for real users beyond a demo.",
    },
  ];

  const innerContent = (
    <div className="p-6 sm:p-8 md:p-10">
      <div
        role="tablist"
        aria-label="About Keval"
        className="mb-7 flex flex-wrap gap-2 border-b border-white/[0.08] pb-4"
      >
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                active
                  ? "border border-vermilion/50 bg-vermilion/15 text-ivory"
                  : "border border-white/[0.08] text-ivory-dim hover:border-white/20 hover:text-ivory"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {tab === "overview" && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE }}
          >
            <ScrollBio text={bio} />
          </motion.div>
        )}

        {tab === "workflow" && (
          <motion.div
            key="workflow"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="space-y-6"
          >
            <p className="font-serif text-2xl italic text-ivory md:text-3xl leading-snug">
              AI-native engineering, backed by systems discipline.
            </p>
            <p className="text-base md:text-lg leading-relaxed text-ivory-soft font-light">
              {paragraphs[1] ?? paragraphs[0]}
            </p>
            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              {[
                { label: "Speed", note: "Fast scoping & working prototypes" },
                { label: "Rigor", note: "Explicit state & failure handling" },
                { label: "Ownership", note: "Clean handoff & clear docs" },
              ].map((step) => (
                <div
                  key={step.label}
                  className="rounded-xl border border-white/[0.08] bg-black/35 p-4"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-vermilion">
                    {step.label}
                  </p>
                  <p className="mt-1.5 text-sm text-ivory-soft">{step.note}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === "focus" && (
          <motion.div
            key="focus"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="space-y-4"
          >
            <div className="grid gap-4 md:grid-cols-3">
              {focusPillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-white/[0.08] bg-black/35 p-5"
                >
                  <h3 className="font-serif text-xl italic text-ivory">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ivory-soft font-light">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                to="/freelance"
                className="inline-flex min-h-10 items-center rounded-full border border-vermilion/40 bg-vermilion/10 px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-vermilion/20"
              >
                Explore freelance services
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <LiquidGlassCard borderRadius={24} className="overflow-hidden">
      <Suspense fallback={innerContent}>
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
          opacity={0.35}
          fade={0.7}
          trigger="hover"
          radius={24}
          clickPulse
          intro
          noFocus
          theme="dark"
          className="about-pixel-card"
        >
          {innerContent}
        </PixelCard>
      </Suspense>
    </LiquidGlassCard>
  );
};

/* ── ReactBits MagicBento Skills Section (no progress bars) ─────────────────── */
const SkillBento = ({
  groupedSkills,
  onExploreFilter,
  ready,
}: {
  groupedSkills: [string, Skill[]][];
  onExploreFilter: (filter: ProjectFilter) => void;
  ready: boolean;
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Order so AI leads on the left (2x2), frontend spans top-right (2x1), backend + tools sit bottom-right (1x1 each).
  const ordered = [...groupedSkills].sort((a, b) => {
    const rank: Record<string, number> = { ai: 0, frontend: 1, backend: 2, tools: 3 };
    return (rank[a[0].toLowerCase()] ?? 9) - (rank[b[0].toLowerCase()] ?? 9);
  });

  const largestIdx = ordered.reduce(
    (best, curr, idx) => (curr[1].length > ordered[best][1].length ? idx : best),
    0
  );

  const items = ordered.map(([category, group], idx) => {
    const key = category.toLowerCase();
    const meta = SKILL_CATEGORY_META[key] ?? {
      title: category,
      subtitle: `${group.length} technologies`,
      projectFilter: "all" as ProjectFilter,
    };
    const isFeatured = idx === largestIdx;
    const isWide = !isFeatured && key === "frontend";
    const colSpan = isFeatured ? 2 : isWide ? 2 : 1;
    const rowSpan = isFeatured ? 2 : 1;

    return {
      id: category,
      title: meta.title,
      colSpan,
      rowSpan,
      content: (
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-vermilion">
                <span className="h-1.5 w-1.5 rounded-full bg-vermilion shadow-[0_0_6px_#E98259]" />
                {category}
              </span>
              <span className="font-mono text-[10px] tabular-nums text-ivory-faint">
                {group.length} {group.length === 1 ? "item" : "items"}
              </span>
            </div>
            <h3
              className={`mt-2 font-serif italic font-normal text-ivory ${
                isFeatured ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"
              }`}
            >
              {meta.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ivory-dim">
              {meta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {group.map((skill) => {
              const Icon = skillIconMap[skill.name.toLowerCase()] || FaServer;
              return (
                <span
                  key={skill.id}
                  className={`skill-chip group ${isFeatured ? "skill-chip-lg" : ""}`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`text-vermilion transition-colors duration-300 group-hover:text-ivory ${
                      isFeatured ? "text-sm" : "text-xs"
                    }`}
                  />
                  <span
                    className={`font-mono text-ivory-soft transition-colors duration-300 group-hover:text-ivory ${
                      isFeatured ? "text-xs" : "text-[11px]"
                    }`}
                  >
                    {skill.name}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      ),
    };
  });

  const activeEntry = selectedCategory
    ? ordered.find(([cat]) => cat === selectedCategory)
    : null;
  const activeMeta = selectedCategory
    ? SKILL_CATEGORY_META[selectedCategory.toLowerCase()]
    : null;

  return (
    <div className="skills-magic-bento">
      {ready ? (
        <Suspense
          fallback={
            <div className="grid min-h-[200px] place-items-center font-mono text-xs text-ivory-faint">
              Loading stack...
            </div>
          }
        >
          <MagicBento
            items={items}
            columns={4}
            rowHeight={200}
            gap={12}
            radius={20}
            theme="dark"
            glowColor="#E98259"
            enableBorderGlow={true}
            enableSpotlight={true}
            spotlightRadius={300}
            clickEffect={true}
            enableStars={false}
            onItemClick={(item) => {
              const id = String(item.id ?? "");
              setSelectedCategory((prev) => (prev === id ? null : id));
            }}
          />
        </Suspense>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-[20px] border border-white/[0.09] bg-black/40 p-5"
              style={{ gridColumn: `span ${Math.min(item.colSpan, 1)}` }}
            >
              {item.content}
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {activeEntry && activeMeta && (
          <motion.div
            key={activeEntry[0]}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-vermilion/25 bg-black/45 px-5 py-3.5 backdrop-blur-md"
          >
            <p className="text-sm text-ivory-soft">
              <span className="font-medium text-ivory">{activeMeta.title}:</span>{" "}
              {activeMeta.subtitle}
            </p>
            <button
              type="button"
              onClick={() => onExploreFilter(activeMeta.projectFilter)}
              className="inline-flex min-h-9 items-center rounded-full border border-vermilion/45 bg-vermilion/15 px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ivory transition-colors hover:bg-vermilion/25 cursor-pointer"
            >
              View matching projects
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Interactive Experience Timeline with Expandable Liquid Glass Cards ─────── */
const formatExperiencePeriod = (exp: Experience) => {
  if (!exp.start_date && !exp.end_date) {
    return exp.currently_working ? "Present" : "Independent / Events";
  }
  const start = exp.start_date ?? "";
  const end = exp.currently_working ? "Present" : exp.end_date ?? "Ongoing";
  return start ? `${start} — ${end}` : end;
};

const ExperienceItem = ({
  exp,
  idx,
  isOpen,
  onToggle,
}: {
  exp: Experience;
  idx: number;
  isOpen: boolean;
  onToggle: () => void;
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  return (
    <div ref={ref} className="relative pl-8 md:pl-14 pb-6 md:pb-8 last:pb-0">
      {/* Refractive Crystal Node on Timeline */}
      <motion.span
        className={`absolute left-[-6px] top-7 w-[13px] h-[13px] rounded-full border z-10 transition-shadow duration-300 ${
          isOpen
            ? "border-vermilion bg-vermilion shadow-[0_0_16px_rgba(233,130,89,0.75)]"
            : "border-vermilion/55 bg-[#0c0c0c] shadow-[0_0_10px_rgba(233,130,89,0.3)]"
        }`}
        initial={{ scale: 0 }}
        animate={inView ? { scale: 1 } : {}}
        transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.1 }}
      >
        <span className="absolute inset-[2.5px] rounded-full bg-vermilion" />
      </motion.span>

      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.75, ease: EASE, delay: idx * 0.06 }}
      >
        <LiquidGlassCard borderRadius={22} zoom={0.86} className="overflow-hidden">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            className="flex w-full items-start justify-between gap-4 p-6 md:p-7 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <span className="font-mono text-[10px] md:text-[11px] tracking-[0.22em] uppercase text-vermilion">
                {formatExperiencePeriod(exp)}
              </span>
              <h3 className="font-serif italic text-xl md:text-3xl text-ivory mt-1.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                {exp.role}
              </h3>
              <p className="text-sm md:text-base text-ivory-dim mt-1 font-medium">
                {exp.company}
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`liquid-icon-box mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-vermilion transition-transform duration-300 ${
                isOpen ? "rotate-180" : "rotate-0"
              }`}
            >
              <FiChevronDown size={16} />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                key="desc"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE }}
                className="overflow-hidden"
              >
                <p className="border-t border-white/[0.07] px-6 pb-6 pt-4 md:px-7 md:pb-7 text-sm md:text-[15px] leading-relaxed text-ivory-soft max-w-2xl font-light whitespace-pre-line">
                  {exp.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </LiquidGlassCard>
      </motion.div>
    </div>
  );
};

const ExperienceTimeline = ({ experience }: { experience: Experience[] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.65"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const [openIdx, setOpenIdx] = useState<number>(experience.length > 0 ? experience.length - 1 : 0);

  return (
    <div ref={ref} className="relative ml-2">
      {/* Liquid Glass Vertical Spine */}
      <div className="absolute left-0 top-6 bottom-6 w-[2px] bg-white/[0.08] rounded-full" />
      <motion.div
        className="absolute left-0 top-6 bottom-6 w-[2px] origin-top bg-gradient-to-b from-vermilion via-vermilion/60 to-transparent shadow-[0_0_10px_rgba(233,130,89,0.45)] rounded-full"
        style={{ scaleY }}
      />
      {experience.map((exp, idx) => (
        <ExperienceItem
          key={exp.id}
          exp={exp}
          idx={idx}
          isOpen={openIdx === idx}
          onToggle={() => setOpenIdx((current) => (current === idx ? -1 : idx))}
        />
      ))}
    </div>
  );
};

const getProjectPreviewImage = (project: Project): string | null => {
  const raw = project.images?.[0]?.image;
  if (!raw) return null;
  const normalized = raw.includes("portfoliome-ge50.onrender.com/media/project_screenshots/")
    ? raw.replace(
        "https://portfoliome-ge50.onrender.com/media/project_screenshots/",
        "https://res.cloudinary.com/diqfhcesq/image/upload/v1/media/project_screenshots/"
      )
    : raw;
  return optimizeCloudinaryImage(normalized, 1200);
};

/* ── Editorial project row inside Liquid Glass Card ─────────────────────────── */
const ProjectRow = ({ project, idx }: { project: Project; idx: number }) => {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const numY = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const [imgFailed, setImgFailed] = useState(false);
  const previewImage = imgFailed ? null : getProjectPreviewImage(project);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, ease: EASE, delay: (idx % 2) * 0.08 }}
    >
      <LiquidGlassCard
        borderRadius={26}
        zoom={0.88}
        onClick={() => navigate(`/projects/${project.slug}`)}
        className="group cursor-pointer transition-transform duration-500 hover:-translate-y-1"
      >
        {/* First project screenshot faded cleanly before the Case study button */}
        {previewImage && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-0 w-[82%] overflow-hidden md:w-[76%]"
            style={{
              maskImage:
                "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 52%, rgba(0,0,0,0.28) 78%, transparent 98%)",
              WebkitMaskImage:
                "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 52%, rgba(0,0,0,0.28) 78%, transparent 98%)",
            }}
          >
            <img
              src={previewImage}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-left-top opacity-[0.58] transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-[0.72]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/30 to-transparent" />
          </div>
        )}

        {/* Parallax ghost number */}
        <motion.span
          style={{ y: numY }}
          className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 z-[1] font-serif italic text-[5.5rem] md:text-[8.5rem] leading-none text-ivory/[0.045] select-none pointer-events-none"
        >
          {String(idx + 1).padStart(2, "0")}
        </motion.span>

        <div className="relative z-10 grid grid-cols-[auto_1fr_auto] items-center gap-4 md:gap-10 py-7 md:py-10 px-6 md:px-10">
          <span className="font-mono text-[10px] md:text-xs text-vermilion tracking-[0.25em] self-start pt-2 md:pt-3">
            {String(idx + 1).padStart(2, "0")}
          </span>

          <div className="min-w-0">
            <h3 className="font-serif italic text-2xl md:text-4xl lg:text-5xl text-ivory leading-tight mb-2 md:mb-3 transition-transform duration-500 group-hover:translate-x-2 md:group-hover:translate-x-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <Link
                to={`/projects/${project.slug}`}
                onClick={(e) => e.stopPropagation()}
                className="hover:text-ivory focus:outline-none"
              >
                {project.title}
              </Link>
            </h3>
            <p className="text-sm md:text-base text-ivory-soft leading-relaxed max-w-xl font-light transition-transform duration-500 group-hover:translate-x-2 md:group-hover:translate-x-3 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
              {getProjectHomeTeaser(project)}
            </p>
          </div>

          <span className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ivory-soft shrink-0 transition-all duration-300 group-hover:border-vermilion/55 group-hover:bg-vermilion/15 group-hover:text-ivory">
            Case study
          </span>
        </div>
      </LiquidGlassCard>
    </motion.div>
  );
};

/* ── Social link ────────────────────────────────────────────────────────────── */
const SocialLink = ({ link, idx }: { link: Social; idx: number }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const Icon = socialIconMap[link.name.toLowerCase()] || FaGlobe;
  const isCollaborateInternal =
    link.name.toLowerCase() === "collaborate" || link.url.includes("/collaborate");

  if (isCollaborateInternal) {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.55, ease: EASE, delay: idx * 0.07 }}
        whileHover={{ y: -4, scale: 1.03 }}
      >
        <Link
          to="/collaborate"
          className="liquid-pill-secondary group flex items-center gap-3 px-6 py-3.5 rounded-full transition-all duration-300"
        >
          <Icon aria-hidden="true" className="text-base text-vermilion group-hover:text-ivory transition-colors duration-300" />
          <span className="font-mono text-xs tracking-[0.2em] uppercase text-ivory-soft group-hover:text-ivory transition-colors duration-300">
            Start a project inquiry
          </span>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.a
      ref={ref}
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: EASE, delay: idx * 0.07 }}
      whileHover={{ y: -4, scale: 1.03 }}
      className="liquid-pill-secondary group flex items-center gap-3 px-6 py-3.5 rounded-full transition-all duration-300"
    >
      <Icon aria-hidden="true" className="text-base text-vermilion group-hover:text-ivory transition-colors duration-300" />
      <span className="font-mono text-xs tracking-[0.2em] uppercase text-ivory-soft group-hover:text-ivory transition-colors duration-300">
        {link.name}
      </span>
    </motion.a>
  );
};

/* ── Hero (Transparent over Swimming ASCII Koi Pond) ────────────────────────── */
const Hero = ({ onChat, projectCount }: { onChat: () => void; projectCount: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);

  return (
    <section
      ref={ref}
      id="hero"
      className="hero-first-load relative min-h-[100svh] flex flex-col items-center justify-center text-center px-6 overflow-hidden"
    >
      <motion.div
        style={{ y: contentY, opacity: contentOpacity, scale: contentScale }}
        className="relative z-10 flex flex-col items-center will-change-transform"
      >
        {/* Name */}
        <h1
          className="hero-name mt-12 md:mt-16 drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)] select-none"
          aria-label="Keval Parmar"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="inline-block">
              Keval
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.12em] -mt-[0.18em]">
            <span className="inline-block font-serif italic font-medium text-vermilion">
              Parmar
            </span>
          </span>
        </h1>

        {/* Tagline */}
        <p
          className="mt-7 md:mt-9 max-w-xl text-sm md:text-lg leading-relaxed text-ivory-soft font-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
        >
          AI application engineer building RAG pipelines, LangGraph agents, and full-stack AI web
          apps.
        </p>
      </motion.div>

      {/* Liquid Glass CTAs — kept outside the parallax motion.div so
          backdrop-filter can sample the koi canvas behind the hero.
          A transformed/will-change-transform ancestor breaks backdrop-filter. */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-10 flex flex-col items-center mt-9 md:mt-11"
      >
        <div
          className="flex flex-col sm:flex-row gap-3.5 sm:gap-4 w-full max-w-xs sm:max-w-none sm:w-auto"
        >
          <LiquidGlassPill
            onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
            variant="primary"
            className="px-7 py-3.5 text-sm font-medium text-ivory"
          >
            <span>View Projects{projectCount > 0 ? ` (${projectCount})` : ""}</span>
          </LiquidGlassPill>

          <LiquidGlassPill
            onClick={onChat}
            variant="secondary"
            className="px-7 py-3.5 text-sm font-medium text-ivory"
          >
            <FaBrain className="text-sm text-vermilion" />
            <span>Chat with Portfolio</span>
          </LiquidGlassPill>
        </div>
      </motion.div>
    </section>
  );
};

/* ── Main ───────────────────────────────────────────────────────────────────── */
export default function Home() {
  const navigate = useNavigate();
  const lensMapUrl = useCardLensMap();

  const [projects, setProjects] = useState<Project[]>(() => portfolioSnapshot.projects);
  const [skills, setSkills] = useState<Skill[]>(() => portfolioSnapshot.skills);
  const [experience, setExperience] = useState<Experience[]>(() => portfolioSnapshot.experience);
  const [about, setAbout] = useState<About | null>(() => portfolioSnapshot.about);
  const [socials, setSocials] = useState<Social[]>(() => portfolioSnapshot.socials);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showKoi, setShowKoi] = useState(false);
  const [showCursor, setShowCursor] = useState(false);
  const [backendRecommendation, setBackendRecommendation] = useState<string | null>(null);
  const [dismissSuggestion, setDismissSuggestion] = useState(false);
  const timeSpent = useRef<Record<string, number>>({
    about: 0,
    skills: 0,
    experience: 0,
    projects: 0,
    contact: 0,
  });
  const [currentView, setCurrentView] = useState("hero");
  const [mostViewed, setMostViewed] = useState("about");
  const [hasSpentEnoughTime, setHasSpentEnoughTime] = useState(false);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>("all");
  const [projectView, setProjectView] = useState<"list" | "lens">("list");
  const [lensProjectIdx, setLensProjectIdx] = useState(0);

  useEffect(() => {
    setPageMetadata({ ...PAGE_SEO.home, structuredData: HOME_SCHEMA });

    const frame = window.requestAnimationFrame(() => {
      if (localStorage.getItem("dismissedAI") !== null) {
        setDismissSuggestion(true);
      }
      setShowKoi(true);
      setShowCursor(
        window.matchMedia("(pointer: fine)").matches &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    });

    const hydrateLiveBackend = () => {
      api.get<Project[]>("projects/").then((res) => setProjects(res.data)).catch(() => {});
      api.get<Skill[]>("skills/").then((res) => setSkills(res.data)).catch(() => {});
      api.get<Experience[]>("experience/").then((res) => setExperience(res.data)).catch(() => {});
      api.get<About>("about/").then((res) => setAbout(res.data)).catch(() => {});
      api
        .get<Social[]>("socials/")
        .then((res) =>
          setSocials(
            res.data.map((item) =>
              item.url.includes("kevalparmar75.vercel.app")
                ? { ...item, url: item.url.replace("https://kevalparmar75.vercel.app", "https://kevalparmar.me") }
                : item
            )
          )
        )
        .catch(() => {});

      api
        .get<{ data?: { section: string }[] }>("ranking/")
        .then((res) => {
          if (res.data?.data?.length) setBackendRecommendation(res.data.data[0].section);
        })
        .catch(() => {});
    };

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | undefined;
    let timerId: number | undefined;
    if (idleWin.requestIdleCallback) {
      idleId = idleWin.requestIdleCallback(hydrateLiveBackend, { timeout: 1500 });
    } else {
      timerId = window.setTimeout(hydrateLiveBackend, 150);
    }

    return () => {
      window.cancelAnimationFrame(frame);
      if (idleId !== undefined && idleWin.cancelIdleCallback) idleWin.cancelIdleCallback(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    const sections = ["about", "skills", "experience", "projects", "contact"];
    let thresholdReached = false;
    const tick = () => {
      if (document.hidden) return;
      const scrollMid = window.scrollY + window.innerHeight / 2;
      let active = "";
      sections.forEach((id) => {
        // Looked up per tick: sections mount after the API response arrives.
        const el = document.getElementById(id);
        if (el) {
          const top = window.scrollY + el.getBoundingClientRect().top;
          if (scrollMid >= top && scrollMid <= top + el.offsetHeight) active = id;
        }
      });
      const nextView = active || "hero";
      setCurrentView((previous) => previous === nextView ? previous : nextView);
      if (active) {
        timeSpent.current[active]++;
        const topSection = Object.keys(timeSpent.current).reduce((a, b) =>
          timeSpent.current[a] > timeSpent.current[b] ? a : b
        );
        setMostViewed((previous) => (previous === topSection ? previous : topSection));
        if (!thresholdReached && timeSpent.current[active] > 5) {
          thresholdReached = true;
          setHasSpentEnoughTime(true);
        }
      }
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const finalRecommendation =
    backendRecommendation && backendRecommendation !== currentView
      ? backendRecommendation
      : mostViewed;
  const showRecommendation =
    !dismissSuggestion &&
    finalRecommendation &&
    hasSpentEnoughTime &&
    currentView !== finalRecommendation;

  const handleDismiss = () => {
    setDismissSuggestion(true);
    localStorage.setItem("dismissedAI", "true");
  };

  const trendingProject =
    projects.length > 0
      ? [...projects].sort((a, b) => (b.views || 0) - (a.views || 0))[0]
      : null;

  const totalViews = projects.reduce((n, p) => n + (p.views || 0), 0);

  const groupedSkills = Object.entries(
    skills.reduce<Record<string, Skill[]>>((acc, skill) => {
      acc[skill.category] = acc[skill.category] || [];
      acc[skill.category].push(skill);
      return acc;
    }, {})
  ) as [string, Skill[]][];

  const filteredProjects =
    projectFilter === "all"
      ? projects
      : projects.filter((p) => PROJECT_FILTER_MAP[p.slug]?.includes(projectFilter));

  const activeLensEntry =
    HOME_CAROUSEL_PROJECTS[lensProjectIdx] ?? HOME_CAROUSEL_PROJECTS[0];
  const activeLensProject = projects.find((p) => p.slug === activeLensEntry.slug);

  const handleExploreFilter = (filter: ProjectFilter) => {
    setProjectFilter(filter);
    setProjectView("list");
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="relative min-h-screen bg-[#000000] text-ivory overflow-x-hidden custom-cursor-wrapper"
    >
      {/* ── Shared SVG Optical Refraction Filter for All Home Cards ── */}
      <LiquidLensFilter id="home-liquid-glass" mapUrl={lensMapUrl} />

      {/* ── Background: Full-Page Live ASCII Koi Fish Pond ── */}
      {showKoi && (
        <Suspense fallback={null}>
          <AsciiKoiCanvas />
        </Suspense>
      )}

      {/* Ambient gradient glow in center water */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_50%_30%,rgba(233,130,89,0.05)_0%,transparent_70%)]" />

      {showCursor && (
        <Suspense fallback={null}>
          <LiquidGlassCursor />
        </Suspense>
      )}
      <Navbar />
      <ScrollProgress />
      <Grain />

      {/* ── AI Insight Widget (Refractive Liquid Glass) ───────────────── */}
      <AnimatePresence>
        {showRecommendation && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-24 right-4 md:bottom-32 md:right-8 z-[90] max-w-[280px] md:max-w-xs"
          >
            <LiquidGlassCard borderRadius={20} className="p-4 md:p-5">
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss recommendation"
                className="absolute top-3 right-3 text-ivory-faint hover:text-ivory transition p-1 z-20 cursor-pointer"
              >
                <FaTimes size={10} />
              </button>
              <div className="flex items-center gap-2 mb-3">
                <div className="liquid-icon-box w-6 h-6 rounded-lg flex items-center justify-center">
                  <FaBrain className="text-vermilion text-xs animate-pulse" />
                </div>
                <span className="font-mono text-[9px] text-vermilion tracking-[0.2em] uppercase">
                  AI_ANALYTICS
                </span>
              </div>
              <div
                className="cursor-pointer mb-3 pb-3 border-b border-white/[0.08]"
                onClick={() =>
                  document.getElementById(finalRecommendation)?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <p className="text-xs text-ivory-dim mb-1">Most explored section</p>
                <p className="text-sm text-ivory font-medium capitalize">
                  {finalRecommendation}
                </p>
              </div>
              {trendingProject && (
                <div
                  className="cursor-pointer"
                  onClick={() => navigate(`/projects/${trendingProject.slug}`)}
                >
                  <p className="text-xs text-ivory-dim mb-1">Trending project</p>
                  <p className="text-sm text-ivory font-medium">
                    {trendingProject.title}
                  </p>
                </div>
              )}
            </LiquidGlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN CONTENT: Hero + Sections (Footer stays outside <main>) ── */}
      <main id="main-content" className="relative z-10">
        {/* ── HERO ──────────────────────────────────────────────────────── */}
        <Hero onChat={() => setIsChatOpen(true)} projectCount={projects.length} />

        {/* ── MAIN FLOW: Transparent Container so Koi Swim Everywhere ───── */}
        <div>
        {/* Stats Strip inside a Refractive Liquid Glass Bar */}
        <div className="max-w-6xl mx-auto px-6 md:px-10 mb-12 md:mb-20">
          <LiquidGlassCard borderRadius={28} zoom={0.9}>
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
              <Stat value={projects.length} label="Projects shipped" idx={0} />
              <Stat value={skills.length} suffix="+" label="Technologies" idx={1} />
              <Stat value={experience.length} label="Roles held" idx={2} />
              <Stat value={totalViews} label="Project views" idx={3} />
            </div>
          </LiquidGlassCard>
        </div>

        <LiquidSectionDivider label="01 · IDENTITY" />

        {/* ── ABOUT ─────────────────────────────────────────────────── */}
        {about && (
          <section id="about" className="relative py-16 md:py-28 max-w-6xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10 lg:gap-16 items-start">
              <div className="lg:sticky lg:top-32 h-fit">
                <SectionHeader index="01" eyebrow="about.me" title="About" className="mb-6" />
                <p className="font-mono text-[11px] leading-relaxed tracking-wider text-ivory-dim max-w-[240px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                  {about.headline}
                </p>
              </div>
              <InteractiveAboutCard bio={about.bio} />
            </div>
          </section>
        )}

        <LiquidSectionDivider label="02 · ARCHITECTURE" />

        {/* ── SKILLS ────────────────────────────────────────────────── */}
        <section id="skills" className="relative py-16 md:py-28 max-w-6xl mx-auto px-6 md:px-10">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <SectionHeader index="02" eyebrow="tech.stack" title="Architecture Stack" className="mb-0" />
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ivory-faint">
              Click any tile to jump to matching builds
            </p>
          </div>
          <SkillBento
            groupedSkills={groupedSkills}
            onExploreFilter={handleExploreFilter}
            ready={showKoi}
          />
        </section>

        {/* ── FLOATING REFRACTIVE QUOTE BREAK 1 ─────────────────────── */}
        <QuoteBreak
          tag="SIGNAL // NOISE"
          quote="Turning noise into signal, while the rest of the world sleeps."
        />

        <LiquidSectionDivider label="03 · TIMELINE" />

        {/* ── EXPERIENCE ────────────────────────────────────────────── */}
        <section id="experience" className="relative py-16 md:py-28 max-w-6xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-32 h-fit">
              <SectionHeader
                index="03"
                eyebrow="client.engagements"
                title="Experience"
                className="mb-6"
              />
              <p className="font-mono text-[11px] leading-relaxed tracking-wider text-ivory-dim max-w-[240px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                Where the systems thinking was forged.
              </p>
            </div>
            <ExperienceTimeline experience={experience} />
          </div>
        </section>

        <LiquidSectionDivider label="04 · CASE STUDIES" />

        {/* ── PROJECTS ──────────────────────────────────────────────── */}
        <section id="projects" className="relative py-16 md:py-28 max-w-6xl mx-auto px-6 md:px-10">
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader index="04" eyebrow="case.studies" title="Selected Work" className="mb-0" />

            <div className="flex flex-wrap items-center gap-3">
              {projectView === "list" && (
                <div
                  role="tablist"
                  aria-label="Filter projects"
                  className="flex flex-wrap gap-1.5"
                >
                  {PROJECT_FILTER_LABELS.map((tab) => {
                    const active = projectFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setProjectFilter(tab.id)}
                        className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                          active
                            ? "border border-vermilion/50 bg-vermilion/15 text-ivory"
                            : "border border-white/[0.1] bg-black/30 text-ivory-dim hover:border-white/25 hover:text-ivory"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="inline-flex rounded-full border border-white/[0.1] bg-black/40 p-1">
                <button
                  type="button"
                  aria-pressed={projectView === "list"}
                  onClick={() => setProjectView("list")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    projectView === "list"
                      ? "bg-vermilion/20 text-ivory"
                      : "text-ivory-dim hover:text-ivory"
                  }`}
                >
                  <FiList size={12} aria-hidden="true" />
                  List
                </button>
                <button
                  type="button"
                  aria-pressed={projectView === "lens"}
                  onClick={() => setProjectView("lens")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    projectView === "lens"
                      ? "bg-vermilion/20 text-ivory"
                      : "text-ivory-dim hover:text-ivory"
                  }`}
                >
                  <FiGrid size={12} aria-hidden="true" />
                  Lens
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {projectView === "list" ? (
              <motion.div
                key={`list-${projectFilter}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="space-y-5"
              >
                {filteredProjects.map((project, idx) => (
                  <ProjectRow key={project.id} project={project} idx={idx} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="lens"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                <div className="relative h-[440px] w-full sm:h-[510px] md:h-[560px]">
                  {showKoi ? (
                    <Suspense
                      fallback={
                        <div className="flex h-full items-center justify-center font-mono text-xs text-ivory-faint">
                          Loading lens showcase...
                        </div>
                      }
                    >
                      <FlexCarousel
                        items={HOME_CAROUSEL_PROJECTS.map(({ src, alt, title, subtitle }) => ({
                          src,
                          alt,
                          title,
                          subtitle,
                        }))}
                        preset="liquid"
                        intro="rise"
                        cardHeight={0.5}
                        gap={12}
                        squeeze={0.2}
                        focusOnClick
                        captions
                        captureWheel={false}
                        onChange={(idx) => setLensProjectIdx(idx)}
                        className="text-ivory"
                      />
                    </Suspense>
                  ) : null}
                </div>
                {activeLensProject && (
                  <LiquidGlassCard borderRadius={22} zoom={0.86} className="mt-4 p-5 sm:p-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
                      <div>
                        <h3 className="font-serif text-2xl italic text-ivory">
                          {activeLensProject.title}
                        </h3>
                        <p className="mt-1 max-w-2xl text-sm text-ivory-soft font-light">
                          {getProjectHomeTeaser(activeLensProject)}
                        </p>
                      </div>
                      <Link
                        to={`/projects/${activeLensProject.slug}`}
                        className="liquid-pill-btn liquid-pill-primary inline-flex min-h-11 w-fit shrink-0 items-center rounded-full px-6 text-xs font-medium text-ivory"
                      >
                        Read case study
                      </Link>
                    </div>
                  </LiquidGlassCard>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ── FLOATING REFRACTIVE QUOTE BREAK 2 ─────────────────────── */}
        <QuoteBreak
          tag="CREATIVE // MEDIUM"
          quote="Code is a creative medium — the terminal is just where it starts."
        />

        <LiquidSectionDivider label="05 · SERVICES & COLLABORATION" />

        {/* ── SERVICES HUB TEASER ───────────────────────────────────── */}
        <section id="ai-context" className="relative py-16 md:py-28 max-w-4xl mx-auto px-6 md:px-10">
          <SectionHeader
            index="05"
            eyebrow="services.overview"
            title="Engineering Beyond the Portfolio"
            className="mb-8"
          />

          <LiquidGlassCard borderRadius={26} className="p-7 md:p-10">
            <p className="text-sm md:text-base text-ivory-soft font-light leading-relaxed mb-7 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
              This site brings together my background, engineering stack, and {projects.length}{" "}
              shipped systems. If you want the full breakdown of services, delivery process, and
              technical FAQs—or want to send details for a new build—continue to the dedicated
              pages below.
            </p>
            <div className="flex flex-wrap gap-3.5">
              <LiquidGlassPill
                to="/freelance"
                variant="primary"
                className="px-6 py-3 text-xs font-mono tracking-wider uppercase text-ivory"
              >
                <span>Explore freelance AI services</span>
              </LiquidGlassPill>
              <LiquidGlassPill
                to="/collaborate"
                variant="secondary"
                className="px-6 py-3 text-xs font-mono tracking-wider uppercase text-ivory"
              >
                <span>Send a project inquiry</span>
              </LiquidGlassPill>
            </div>
          </LiquidGlassCard>
        </section>

        <LiquidSectionDivider label="06 · INITIALIZE" />

        {/* ── CONTACT ───────────────────────────────────────────────── */}
        <section id="contact" className="relative py-16 md:py-28 max-w-5xl mx-auto px-6 md:px-10">
          <LiquidGlassCard borderRadius={32} zoom={0.9} className="p-8 sm:p-14 md:p-16 text-center">
            <SectionHeader
              index="06"
              eyebrow="get.in.touch"
              title="Let's build what's next"
              className="[&_h2]:mx-auto [&_div]:justify-center mb-6"
            />

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="text-ivory-soft text-sm md:text-lg mb-10 md:mb-12 max-w-lg mx-auto font-light drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
            >
              Want to discuss an engineering role, technical collaboration, or software build?
              Connect on any platform below or use the inquiry page.
            </motion.p>

            <div className="flex flex-wrap justify-center gap-3 md:gap-4">
              {socials.map((link, idx) => (
                <SocialLink key={link.id} link={link} idx={idx} />
              ))}
            </div>
          </LiquidGlassCard>
        </section>

        </div>
      </main>

      {/* ── FOOTER ────────────────────────────────────────────────── */}
      <footer className="relative z-10 py-8 text-center border-t border-white/[0.06] bg-[#000000]/60 backdrop-blur-md">
          <p className="font-mono text-ivory-faint text-xs tracking-[0.2em] flex items-center justify-center gap-3">
            <span>© 2026 KEVAL_PARMAR</span>
            <span className="w-1 h-1 rounded-full bg-white/10" />
            <span>POWERED_BY_AI</span>
          </p>
          <span className="decal-easter-egg text-[10px] sm:text-xs">
            "to automate and overwrite..."
          </span>
        </footer>

      {/* ── Floating Spherical Liquid Glass Chat Orb ───────────────────── */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.div
            key="floating-chat-wrapper"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[85]"
          >
            <LiquidChatOrb onClick={() => setIsChatOpen(true)} />
          </motion.div>
        )}
      </AnimatePresence>

      {isChatOpen && (
        <Suspense fallback={null}>
          <ChatModal isOpen onClose={() => setIsChatOpen(false)} context={freelanceChatContext} />
        </Suspense>
      )}

      <style>{`
        * { box-sizing: border-box; }
        body { font-family: var(--font-sans); }

        @keyframes hero-first-load {
          from { transform: translateY(8px); }
          to { transform: translateY(0); }
        }
        .hero-first-load { animation: hero-first-load 650ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .hero-first-load { animation: none; }
        }

        .font-mono { font-family: var(--font-mono); }
        .font-serif { font-family: var(--font-serif); }
        .custom-cursor-wrapper * { cursor: none !important; }



        /* ── Hero name ─────────────────────────────────────────────── */
        .hero-name {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: clamp(3.4rem, 12vw, 9rem);
          line-height: 1.02;
          letter-spacing: -0.035em;
          color: var(--color-text-primary);
        }
        .hero-name .font-serif { letter-spacing: -0.02em; }

        /* ── Display titles ────────────────────────────────────────── */
        .display-title {
          font-family: var(--font-serif);
          font-weight: 500;
          font-style: italic;
          font-size: clamp(2.2rem, 6vw, 4.2rem);
          letter-spacing: -0.02em;
          line-height: 1.08;
          color: var(--color-text-primary);
        }

        /* ── Smoked Apple Liquid Glass Card ───────────────────────── */
        .liquid-glass-card {
          --mx: 50%;
          --my: 50%;
          /* No base background: pure glass over whatever is behind it */
          backdrop-filter: url(#home-liquid-glass) blur(2.5px) saturate(145%) brightness(0.75);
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
            inset 0 1px 1px 0 rgba(255, 255, 255, 0.28),
            inset 0 -1.5px 2px 0 rgba(255, 255, 255, 0.08),
            0 22px 48px -8px rgba(0, 0, 0, 0.78);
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
            rgba(255, 255, 255, 0.06),
            transparent 70%
          );
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: 1;
        }
        .liquid-glass-card:hover .liquid-card-glare {
          opacity: 1;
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
          box-shadow:
            0 1px 4px rgba(0, 0, 0, 0.6);
        }
        .liquid-divider-pill {
          /* No base background: pure glass */
          backdrop-filter: url(#home-liquid-glass) blur(3px) saturate(150%);
          -webkit-backdrop-filter: blur(3px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.28),
            inset 0 -1px 1px rgba(255, 255, 255, 0.06),
            0 6px 20px rgba(0, 0, 0, 0.5);
        }

        /* ── Liquid Pill Buttons & Skill Chips ────────────────────── */
        /* ── Liquid Glass Pill CTA (Matches Freelance) ────────────── */
        .liquid-pill-btn {
          backdrop-filter: url(#apple-liquid-glass) blur(2.5px) saturate(145%) brightness(0.76);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.76);
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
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
          /* No base background: pure glass */
          backdrop-filter: url(#apple-liquid-glass) blur(2.5px) saturate(145%) brightness(0.76);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.76);
          border: 1px solid rgba(255, 255, 255, 0.14);
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.28),
            inset 0 -1px 1.5px rgba(255, 255, 255, 0.08),
            0 10px 28px -4px rgba(0, 0, 0, 0.55);
          transition: all 0.3s ease;
        }
        .liquid-pill-primary:hover {
          border-color: rgba(255, 255, 255, 0.3);
          transform: translateY(-2px);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.38),
            inset 0 -1px 2px rgba(255, 255, 255, 0.1),
            0 14px 34px -4px rgba(0, 0, 0, 0.7);
        }

        .liquid-pill-secondary {
          /* No base background: pure glass */
          backdrop-filter: url(#apple-liquid-glass) blur(2.5px) saturate(145%) brightness(0.76);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.76);
          border: 1px solid rgba(255, 255, 255, 0.11);
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.22),
            inset 0 -1px 1px rgba(255, 255, 255, 0.04),
            0 10px 28px -4px rgba(0, 0, 0, 0.5);
          transition: all 0.3s ease;
        }
        .liquid-pill-secondary:hover {
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.3),
            0 14px 32px -4px rgba(0, 0, 0, 0.65);
        }

        .liquid-icon-box {
          /* No base background: pure glass */
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.24),
            0 4px 12px rgba(0, 0, 0, 0.35);
        }

        .skill-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.55rem 1.05rem;
          border-radius: 9999px;
          /* No base background: pure glass */
          border: 1px solid rgba(255, 255, 255, 0.1);
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.18),
            0 4px 12px rgba(0, 0, 0, 0.25);
          transition: all 0.3s ease;
        }
        .skill-chip:hover {
          border-color: rgba(255, 255, 255, 0.3);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.3),
            0 6px 20px rgba(0, 0, 0, 0.4);
        }
        .skill-chip-lg { padding: 0.65rem 1.15rem; gap: 0.65rem; }

        /* ── PixelCard Inside Liquid Glass About Card ──────────────── */
        .about-pixel-card {
          display: block !important;
          width: 100% !important;
          height: auto !important;
          background: transparent !important;
          box-shadow: none !important;
        }
        .about-pixel-card > [data-rim] {
          display: none;
        }

        /* ── MagicBento Liquid Glass Blending ──────────────────────── */
        .skills-magic-bento .magic-bento__card {
          background: rgba(6, 10, 8, 0.42);
          backdrop-filter: url(#home-liquid-glass) blur(4px) saturate(145%) brightness(0.78);
          -webkit-backdrop-filter: blur(4px) saturate(145%) brightness(0.78);
        }
        @media (max-width: 1023px) {
          .skills-magic-bento .magic-bento {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            grid-auto-rows: auto !important;
          }
          .skills-magic-bento .magic-bento__cell {
            grid-column: span 2 / span 2 !important;
            grid-row: span 1 / span 1 !important;
          }
        }

        /* ── Spherical Liquid Glass Chat Orb ───────────────────────── */
        .liquid-chat-orb {
          /* No base background: pure glass */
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

        /* ── Easter egg decal ──────────────────────────────────────── */
        .decal-easter-egg {
          font-family: 'Dancing Script', cursive;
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
