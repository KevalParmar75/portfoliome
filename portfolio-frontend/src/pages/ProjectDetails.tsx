import { lazy, Suspense, useEffect, useState, useCallback, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import NotFound from "./NotFound";
import {
  buildProjectMetadata,
  getProjectHomeTeaser,
  getProjectScreenshotAlt,
  getRelatedProjects,
  optimizeCloudinaryImage,
  PAGE_SEO,
  setPageMetadata,
} from "../seo";
import {
  getSnapshotProjectBySlug,
  portfolioSnapshot,
} from "../data/portfolioSnapshot";
import type { Project as BaseProject } from "../types";
import { FaBrain, FaTimes, FaGithub, FaExternalLinkAlt } from "react-icons/fa";
import {
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiMaximize2,
  FiRefreshCw,
  FiX,
  FiZap,
} from "react-icons/fi";
import { LiquidGlassCard, LiquidLensFilter } from "../components/LiquidGlass";
import { useCardLensMap } from "../hooks/useLensMap";

const LiquidGlassCursor = lazy(() => import("../components/LiquidGlassCursor"));
const AsciiKoiCanvas = lazy(() => import("../components/AsciiKoiCanvas"));
const FlexCarousel = lazy(() => import("../components/FlexCarousel"));

type Project = BaseProject & {
  detailed_description: string;
  tech_stack: string;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* ── Helpers ───────────────────────────────────────────────────────────────── */
const normalizeProjectImageUrl = (raw: string, width = 1200): string => {
  const normalized = raw.includes("portfoliome-ge50.onrender.com/media/project_screenshots/")
    ? raw.replace(
        "https://portfoliome-ge50.onrender.com/media/project_screenshots/",
        "https://res.cloudinary.com/diqfhcesq/image/upload/v1/media/project_screenshots/"
      )
    : raw;
  return optimizeCloudinaryImage(normalized, width);
};

interface ParsedOverview {
  summary: string[];
  capabilities: string[];
  closing: string[];
  allParagraphs: string[];
}

function parseProjectOverview(text: string): ParsedOverview {
  const lines = text
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const summary: string[] = [];
  const capabilities: string[] = [];
  const closing: string[] = [];
  let seenCapabilityHeader = false;

  for (const line of lines) {
    if (/^key capabilities:?$/i.test(line)) {
      seenCapabilityHeader = true;
      continue;
    }
    if (/^[-*•]\s+/.test(line)) {
      capabilities.push(line.replace(/^[-*•]\s+/, "").trim());
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      capabilities.push(line.replace(/^\d+\.\s+/, "").trim());
      continue;
    }
    if (/^[A-Z][A-Za-z0-9 /&()-]{2,28}:\s+.+/.test(line) && line.length < 180) {
      capabilities.push(line);
      continue;
    }
    if (seenCapabilityHeader && capabilities.length > 0) {
      closing.push(line);
    } else {
      summary.push(line);
    }
  }

  // Fallback for prose-only descriptions: split sentences into scannable highlights
  if (capabilities.length === 0) {
    const sentences = summary
      .join(" ")
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 28);
    return {
      summary: summary.slice(0, 2),
      capabilities: sentences.slice(0, 5),
      closing: summary.slice(2),
      allParagraphs: lines,
    };
  }

  return {
    summary: summary.length > 0 ? summary : lines.slice(0, 2),
    capabilities,
    closing,
    allParagraphs: lines,
  };
}

/* ── Liquid Glass Section Divider ──────────────────────────────────────────── */
const LiquidSectionDivider = ({ label }: { label?: string }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div
      ref={ref}
      className="relative max-w-6xl mx-auto px-6 md:px-10 py-6 md:py-10 flex items-center justify-center gap-4 select-none"
    >
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 0.9, ease: EASE }}
        className="liquid-divider-line flex-1 origin-right"
      />
      <motion.div
        initial={{ scale: 0.75, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : {}}
        transition={{ duration: 0.5, ease: EASE, delay: 0.15 }}
        className="liquid-divider-pill px-3.5 py-1 rounded-full flex items-center gap-2 shrink-0"
      >
        <span
          className="w-1.5 h-1.5 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]"
          aria-hidden="true"
        />
        {label && (
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-ivory-soft/90">
            {label}
          </span>
        )}
      </motion.div>
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : {}}
        transition={{ duration: 0.9, ease: EASE }}
        className="liquid-divider-line flex-1 origin-left"
      />
    </div>
  );
};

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

// ─── Animated Title ───────────────────────────────────────────────────────────
const AnimatedTitle = ({ text }: { text: string }) => {
  const words = text.trim().split(/\s+/);
  return (
    <h1
      className="hero-display text-balance py-1 drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]"
      aria-label={text}
    >
      {words.map((word, wi) => {
        const isLast = wi === words.length - 1 && words.length > 1;
        return (
          <span
            key={wi}
            className="inline-block mr-[0.25em] last:mr-0 align-bottom pb-[0.08em] -mb-[0.08em]"
          >
            <motion.span
              className={`inline-block will-change-transform ${
                isLast ? "font-serif italic font-normal text-vermilion" : ""
              }`}
              initial={{ y: 10, rotate: 1.2, opacity: 1 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              transition={{ duration: 0.65, ease: EASE, delay: wi * 0.055 }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </h1>
  );
};

// ─── Action Button ────────────────────────────────────────────────────────────
const ActionButton = ({
  href,
  icon,
  label,
  primary = false,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  primary?: boolean;
}) => (
  <motion.a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    whileHover={{ y: -2, scale: 1.02 }}
    whileTap={{ scale: 0.97 }}
    transition={{ type: "spring", stiffness: 350, damping: 20 }}
    className={`${primary ? "liquid-pill-primary" : "liquid-pill-secondary"} min-h-[44px] px-6 py-3`}
  >
    <span className="text-vermilion" aria-hidden="true">
      {icon}
    </span>
    <span className="text-sm font-medium text-ivory">{label}</span>
  </motion.a>
);

// ─── Meta chip ────────────────────────────────────────────────────────────────
const MetaChip = ({ children }: { children: React.ReactNode }) => (
  <span className="liquid-chip px-4 py-1.5 rounded-full font-mono text-[11px] tracking-[0.18em] uppercase text-ivory-soft tabular-nums">
    {children}
  </span>
);

// ─── Interactive Overview Card ────────────────────────────────────────────────
const InteractiveOverview = ({ text }: { text: string }) => {
  const parsed = useMemo(() => parseProjectOverview(text), [text]);
  const [tab, setTab] = useState<"summary" | "capabilities" | "full">("summary");

  const tabs: { id: "summary" | "capabilities" | "full"; label: string }[] = [
    { id: "summary", label: "Summary" },
    { id: "capabilities", label: "Highlights" },
    { id: "full", label: "Full Write-up" },
  ];

  return (
    <LiquidGlassCard borderRadius={26} className="p-6 sm:p-9 md:p-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <span
            className="h-2 w-2 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]"
            aria-hidden="true"
          />
          <h2 className="font-mono text-[11px] tracking-[0.3em] uppercase text-vermilion">
            Project Overview
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Project overview view"
          className="flex flex-wrap gap-1.5"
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
                className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  active
                    ? "border border-vermilion/50 bg-vermilion/15 text-ivory"
                    : "border border-white/[0.09] text-ivory-dim hover:border-white/25 hover:text-ivory"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === "summary" && (
          <motion.div
            key="summary"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="space-y-4"
          >
            {parsed.summary.slice(0, 3).map((para, i) => (
              <p
                key={i}
                className="text-ivory font-normal text-base md:text-[17px] leading-relaxed max-w-prose"
              >
                {para}
              </p>
            ))}
            {parsed.closing.map((para, i) => (
              <p
                key={`close-${i}`}
                className="pt-2 text-sm italic text-vermilion/95 md:text-base max-w-prose"
              >
                {para}
              </p>
            ))}
          </motion.div>
        )}

        {tab === "capabilities" && (
          <motion.div
            key="capabilities"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="grid gap-3 sm:grid-cols-2"
          >
            {parsed.capabilities.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-black/35 p-4"
              >
                <FiCheck aria-hidden="true" className="mt-1 shrink-0 text-vermilion" size={14} />
                <p className="text-sm leading-relaxed text-ivory-soft">{item}</p>
              </div>
            ))}
          </motion.div>
        )}

        {tab === "full" && (
          <motion.div
            key="full"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="space-y-4"
          >
            {parsed.allParagraphs.map((para, i) => (
              <p
                key={i}
                className="text-ivory-soft font-normal text-sm md:text-base leading-relaxed max-w-prose"
              >
                {para}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </LiquidGlassCard>
  );
};

// ─── Clean Tech Stack Pills ──────────────────────────────────────────────────
const TechStackCard = ({ techLines }: { techLines: string[] }) => (
  <LiquidGlassCard borderRadius={26} zoom={0.86} className="p-6 sm:p-7">
    <div className="mb-5 flex items-center justify-between border-b border-white/[0.08] pb-4">
      <h2 className="font-mono text-[11px] tracking-[0.3em] uppercase text-vermilion">
        Tech Stack
      </h2>
      <span className="font-mono text-[11px] text-ivory-dim tabular-nums">
        [{techLines.length}]
      </span>
    </div>

    <div className="flex flex-wrap gap-2">
      {techLines.map((tech, i) => (
        <span
          key={`${tech}-${i}`}
          className="rounded-full border border-white/[0.1] bg-black/35 px-3 py-1.5 font-mono text-[11px] text-ivory-soft"
        >
          {tech}
        </span>
      ))}
    </div>
  </LiquidGlassCard>
);

// ─── FlexCarousel Gallery + Lightbox ──────────────────────────────────────────
const FlexGallery = ({
  project,
  images,
  showEffects,
}: {
  project: Project;
  images: NonNullable<Project["images"]>;
  showEffects: boolean;
}) => {
  const [idx, setIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const carouselItems = useMemo(
    () =>
      images.map((img, i) => ({
        src: normalizeProjectImageUrl(img.image, 1200),
        alt: getProjectScreenshotAlt(project, i, img.caption),
        title: img.caption?.trim() || `${project.title}`,
        subtitle: `Visual ${String(i + 1).padStart(2, "0")} of ${String(images.length).padStart(
          2,
          "0"
        )}`,
      })),
    [images, project]
  );

  const prev = useCallback(
    () => setIdx((i) => (i === 0 ? images.length - 1 : i - 1)),
    [images.length]
  );
  const next = useCallback(
    () => setIdx((i) => (i === images.length - 1 ? 0 : i + 1)),
    [images.length]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, prev, next]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif italic text-2xl md:text-3xl text-ivory">
            Visual Gallery
          </h2>
          <p className="mt-1 text-xs text-ivory-dim">
            {images.length > 1
              ? "Drag, swipe, or click a screenshot through the liquid lens."
              : "Click the visual to inspect it in full screen."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="liquid-pill-secondary inline-flex min-h-10 items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-[0.14em] text-ivory-soft hover:text-ivory cursor-pointer"
        >
          <FiMaximize2 size={13} className="text-vermilion" aria-hidden="true" />
          Fullscreen
        </button>
      </div>

      <div className="relative h-[400px] w-full sm:h-[470px] md:h-[520px]">
        {showEffects ? (
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center font-mono text-xs text-ivory-faint">
                Loading gallery...
              </div>
            }
          >
            <FlexCarousel
              items={carouselItems}
              preset="liquid"
              intro="rise"
              cardHeight={0.56}
              gap={12}
              squeeze={0.2}
              focusOnClick
              captions
              captureWheel={false}
              onChange={(activeIndex) => setIdx(activeIndex)}
              className="text-ivory"
            />
          </Suspense>
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-ivory-faint">
            Loading gallery...
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {isMounted &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="fixed inset-0 z-[110] bg-[#000000]/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
                onClick={() => setLightboxOpen(false)}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(false);
                  }}
                  className="liquid-icon-box absolute top-4 right-4 sm:top-6 sm:right-6 z-[120] min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-ivory-soft hover:text-ivory active:scale-95 transition cursor-pointer"
                  aria-label="Close full screen image"
                >
                  <FiX size={22} aria-hidden="true" />
                </button>

                <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-[120] px-3.5 py-1.5 rounded-full bg-[#000000]/80 border border-white/12 backdrop-blur-md font-mono text-[11px] text-vermilion tracking-widest tabular-nums">
                  {String(idx + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
                </div>

                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      prev();
                    }}
                    className="liquid-icon-box absolute left-2 sm:left-6 z-[120] p-3 rounded-xl text-ivory-soft hover:text-ivory active:scale-95 transition cursor-pointer"
                    aria-label="Previous image"
                  >
                    <FiChevronLeft size={24} />
                  </button>
                )}

                <motion.img
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  src={normalizeProjectImageUrl(images[idx].image, 1600)}
                  alt={getProjectScreenshotAlt(project, idx, images[idx].caption)}
                  width={1600}
                  height={900}
                  onClick={(e) => e.stopPropagation()}
                  className="max-w-full max-h-full object-contain rounded-xl select-none shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
                />

                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      next();
                    }}
                    className="liquid-icon-box absolute right-2 sm:right-6 z-[120] p-3 rounded-xl text-ivory-soft hover:text-ivory active:scale-95 transition cursor-pointer"
                    aria-label="Next image"
                  >
                    <FiChevronRight size={24} />
                  </button>
                )}

                {images[idx].caption && (
                  <div className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-[#000000]/85 border border-white/12 backdrop-blur-md font-mono text-xs text-ivory max-w-[85%] text-center">
                    {images[idx].caption}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};

// ─── Parallax Hero ────────────────────────────────────────────────────────────
const ProjectHero = ({
  project,
  techCount,
}: {
  project: Project;
  techCount: number;
}) => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <section ref={ref} className="relative pt-28 md:pt-40 pb-10 md:pb-16 overflow-hidden">
      <motion.div
        style={{ y, opacity }}
        className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-wrap items-center gap-3 mb-9 md:mb-11"
        >
          <Link
            to="/"
            className="liquid-pill-secondary inline-flex items-center gap-2 px-4 py-2 rounded-full font-mono text-[11px] text-ivory-soft hover:text-ivory transition-all"
          >
            <FiChevronLeft className="text-vermilion" aria-hidden="true" />
            <span className="tracking-[0.18em] uppercase">Portfolio</span>
          </Link>
          <Link
            to="/freelance"
            className="liquid-pill-secondary inline-flex items-center px-4 py-2 rounded-full font-mono text-[11px] text-ivory-soft hover:text-ivory transition-all tracking-[0.18em] uppercase"
          >
            Freelance Services
          </Link>
        </motion.div>

        <AnimatedTitle text={project.title} />

        <motion.p
          initial={{ opacity: 1, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.5 }}
          className="mt-6 md:mt-7 text-ivory-soft text-sm md:text-lg max-w-2xl font-light leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
        >
          {project.short_description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="flex flex-wrap gap-2.5 mt-7"
        >
          {typeof project.views === "number" && <MetaChip>{project.views} views</MetaChip>}
          {project.images && project.images.length > 0 && (
            <MetaChip>{project.images.length} visuals</MetaChip>
          )}
          <MetaChip>{techCount} technologies</MetaChip>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="flex flex-wrap gap-3.5 mt-8"
        >
          {project.github_url && (
            <ActionButton
              href={project.github_url}
              icon={<FaGithub className="text-base" />}
              label="Repository"
            />
          )}
          {project.live_url && (
            <ActionButton
              href={project.live_url}
              icon={<FaExternalLinkAlt className="text-xs" />}
              label="Live Demo"
              primary
            />
          )}
        </motion.div>
      </motion.div>
    </section>
  );
};

// ─── Faded First-Screenshot Background (matches Home ProjectRow) ─────────────
const CardFadePreview = ({
  project,
  direction = "left",
}: {
  project: BaseProject;
  direction?: "left" | "right";
}) => {
  const [failed, setFailed] = useState(false);
  const raw = project.images?.[0]?.image;
  if (!raw || failed) return null;
  const src = normalizeProjectImageUrl(raw, 1200);
  const isRight = direction === "right";
  const gradient = isRight
    ? "linear-gradient(270deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.9) 55%, rgba(0,0,0,0.35) 82%, transparent 100%)"
    : "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.9) 55%, rgba(0,0,0,0.35) 82%, transparent 100%)";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        maskImage: gradient,
        WebkitMaskImage: gradient,
      }}
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-center opacity-[0.68] transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-[0.82]"
      />
      <div
        className={`absolute inset-0 ${
          isRight
            ? "bg-gradient-to-l from-black/50 via-black/28 to-transparent"
            : "bg-gradient-to-r from-black/50 via-black/28 to-transparent"
        }`}
      />
    </div>
  );
};

// ─── Previous / Next Project Switcher ─────────────────────────────────────────
const ProjectPager = ({
  prevProject,
  nextProject,
}: {
  prevProject: BaseProject | null;
  nextProject: BaseProject | null;
}) => {
  if (!prevProject && !nextProject) return null;
  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 mb-12">
      <div className="grid gap-4 sm:grid-cols-2">
        {prevProject ? (
          <Link to={`/projects/${prevProject.slug}`} className="group block">
            <LiquidGlassCard borderRadius={22} zoom={0.88} className="h-full transition-transform duration-300 group-hover:-translate-y-0.5">
              <CardFadePreview key={prevProject.slug} project={prevProject} direction="left" />
              <div className="relative z-10 p-6 sm:p-7">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion">
                  <FiChevronLeft aria-hidden="true" />
                  Previous project
                </span>
                <p className="mt-2 font-serif italic text-2xl text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] group-hover:text-vermilion transition-colors">
                  {prevProject.title}
                </p>
              </div>
            </LiquidGlassCard>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextProject && (
          <Link to={`/projects/${nextProject.slug}`} className="group block">
            <LiquidGlassCard borderRadius={22} zoom={0.88} className="h-full text-left sm:text-right transition-transform duration-300 group-hover:-translate-y-0.5">
              <CardFadePreview key={nextProject.slug} project={nextProject} direction="right" />
              <div className="relative z-10 p-6 sm:p-7">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-vermilion sm:flex-row-reverse">
                  <FiChevronRight aria-hidden="true" />
                  Next project
                </span>
                <p className="mt-2 font-serif italic text-2xl text-ivory drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] group-hover:text-vermilion transition-colors">
                  {nextProject.title}
                </p>
              </div>
            </LiquidGlassCard>
          </Link>
        )}
      </div>
    </div>
  );
};

// ─── Related Projects ─────────────────────────────────────────────────────────
const RelatedProjects = ({ projects }: { projects: BaseProject[] }) => {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 pb-20 md:pb-24">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span
              className="w-1.5 h-1.5 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]"
              aria-hidden="true"
            />
            <h2 className="font-mono text-[11px] tracking-[0.3em] uppercase text-vermilion">
              Related Projects
            </h2>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-mono">
            <Link
              to="/#projects"
              className="py-1.5 text-ivory-soft hover:text-vermilion underline decoration-white/20 underline-offset-4 transition-colors"
            >
              All projects
            </Link>
            <Link
              to="/freelance"
              className="py-1.5 text-ivory-soft hover:text-vermilion underline decoration-white/20 underline-offset-4 transition-colors"
            >
              Hire for AI development
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((rel) => (
            <LiquidGlassCard
              key={rel.slug}
              borderRadius={24}
              zoom={0.88}
              onClick={() => navigate(`/projects/${rel.slug}`)}
              className="group h-full cursor-pointer transition-transform duration-300 hover:-translate-y-0.5"
            >
              <CardFadePreview project={rel} direction="left" />
              <div className="relative z-10 p-7 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-serif italic font-normal text-2xl md:text-3xl text-ivory leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                    <Link
                      to={`/projects/${rel.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="hover:text-ivory focus:outline-none"
                    >
                      {rel.title}
                    </Link>
                  </h3>
                  <p className="mt-2.5 text-sm text-ivory-soft font-normal leading-relaxed">
                    {getProjectHomeTeaser(rel)}
                  </p>
                </div>
                <span className="inline-flex min-h-9 w-fit shrink-0 items-center rounded-full border border-white/15 px-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory-soft transition-colors group-hover:border-vermilion/55 group-hover:bg-vermilion/15 group-hover:text-ivory">
                  Open
                </span>
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
const LoadingSkeleton = () => (
  <div className="min-h-screen bg-[#000000] text-ivory flex items-center justify-center">
    <motion.div
      className="flex flex-col items-center gap-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="w-10 h-10 rounded-full border-2 border-vermilion/15 border-t-[#E98259]"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      <p className="font-mono text-[11px] text-ivory-dim tracking-[0.28em] uppercase">
        loading_project
      </p>
    </motion.div>
  </div>
);

// ─── Selector Tabs ────────────────────────────────────────────────────────────
const SelectorTabs = ({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) => (
  <div className="flex overflow-x-auto selector-tabs p-1">
    {options.map((opt) => (
      <motion.button
        key={opt.value}
        type="button"
        onClick={() => onChange(opt.value)}
        whileTap={{ scale: 0.96 }}
        className={`selector-tab ${value === opt.value ? "selector-tab-active" : ""}`}
      >
        {opt.label}
      </motion.button>
    ))}
  </div>
);

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function ProjectDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const lensMapUrl = useCardLensMap();

  const [project, setProject] = useState<Project | null>(
    () => getSnapshotProjectBySlug(slug) as Project | null
  );
  const [prevSlug, setPrevSlug] = useState(slug);
  const [allProjects, setAllProjects] = useState<BaseProject[]>(() => portfolioSnapshot.projects);
  const [notFound, setNotFound] = useState(false);
  const [showEffects, setShowEffects] = useState(false);
  const [showCursor, setShowCursor] = useState(false);

  // Inline AI Explainer
  const [explanationType, setExplanationType] = useState("technical");
  const [complexity, setComplexity] = useState("normal");
  const [explanationCache, setExplanationCache] = useState<Record<string, string>>({});
  const [explanation, setExplanation] = useState("");
  const [typedText, setTypedText] = useState("");
  const [explainError, setExplainError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Up next toast
  const [showRecommendation, setShowRecommendation] = useState(false);
  const [dismissRecommendation, setDismissRecommendation] = useState(false);

  // Sync cleanly when slug changes without triggering cascading effect setState warnings
  if (slug !== prevSlug) {
    const snapshotMatch = getSnapshotProjectBySlug(slug) as Project | null;
    setPrevSlug(slug);
    setProject(snapshotMatch);
    setNotFound(false);
    setShowRecommendation(false);
    setDismissRecommendation(false);
    setExplanation("");
    setTypedText("");
    setExplainError("");
    setCopied(false);
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setShowEffects(true);
      setShowCursor(
        window.matchMedia("(pointer: fine)").matches &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const snapshotMatch = getSnapshotProjectBySlug(slug) as Project | null;
    const label =
      slug
        ?.split("-")
        .map((part) => part[0]?.toUpperCase() + part.slice(1))
        .join(" ") ?? "Project";

    setPageMetadata(
      snapshotMatch
        ? buildProjectMetadata(snapshotMatch)
        : {
            ...PAGE_SEO.projectIndex,
            title: `${label} | Keval Parmar`,
            path: `/projects/${slug ?? ""}`,
            type: "article",
          }
    );
    window.scrollTo({ top: 0, behavior: "smooth" });

    api
      .get("projects/")
      .then((res) => {
        if (cancelled) return;
        const all: Project[] = Array.isArray(res.data) ? res.data : [];
        const found = all.find((p) => p.slug === slug) ?? null;
        if (all.length > 0) setAllProjects(all);
        if (found) {
          setProject(found);
          setNotFound(false);
        } else if (!snapshotMatch) {
          setProject(null);
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!cancelled && !snapshotMatch) setNotFound(true);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!project) return;
    setPageMetadata(buildProjectMetadata(project));
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const t = setTimeout(() => {
      setShowRecommendation(true);
      api.post(`projects/${project.slug}/increment-view/`).catch(() => {});
    }, 8000);
    return () => clearTimeout(t);
  }, [project]);

  useEffect(() => {
    if (!explanation) return;
    let i = 0;
    const resetFrame = window.requestAnimationFrame(() => setTypedText(""));
    const id = setInterval(() => {
      setTypedText(explanation.slice(0, i + 4));
      i += 4;
      if (i >= explanation.length) {
        setTypedText(explanation);
        clearInterval(id);
      }
    }, 16);
    return () => {
      window.cancelAnimationFrame(resetFrame);
      clearInterval(id);
    };
  }, [explanation]);

  const activeCacheKey = project ? `${project.slug}:${explanationType}:${complexity}` : "";

  const handleExplain = useCallback(
    async (force = false) => {
      if (!project) return;
      const key = `${project.slug}:${explanationType}:${complexity}`;
      setExplainError("");
      setCopied(false);

      if (!force && explanationCache[key]) {
        setExplanation(explanationCache[key]);
        return;
      }

      try {
        setLoading(true);
        setExplanation("");
        setTypedText("");
        const res = await api.post(`projects/${project.slug}/explain/`, {
          type: explanationType,
          complexity,
        });
        const content = String(res.data?.content ?? "").trim();
        if (!content) {
          setExplainError("The AI explainer returned an empty response. Please try again.");
          return;
        }
        setExplanationCache((prev) => ({ ...prev, [key]: content }));
        setExplanation(content);
      } catch {
        setExplainError("Could not generate the breakdown right now. Please try again shortly.");
      } finally {
        setLoading(false);
      }
    },
    [project, explanationType, complexity, explanationCache]
  );

  const handleCopyExplanation = useCallback(async () => {
    if (!explanation) return;
    try {
      await navigator.clipboard.writeText(explanation);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [explanation]);

  if (notFound) return <NotFound />;
  if (!project) return <LoadingSkeleton />;

  const relatedProjects = getRelatedProjects(project.slug, allProjects);
  const recommendedProject = relatedProjects[0] ?? null;

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject =
    allProjects.length > 1 && currentIdx >= 0
      ? allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length]
      : null;
  const nextProject =
    allProjects.length > 1 && currentIdx >= 0
      ? allProjects[(currentIdx + 1) % allProjects.length]
      : null;

  const techLines = project.tech_stack
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const hasCachedForSelection = Boolean(activeCacheKey && explanationCache[activeCacheKey]);

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`relative min-h-screen bg-[#000000] text-ivory overflow-x-hidden ${
        showCursor ? "custom-cursor-wrapper" : ""
      }`}
    >
      <LiquidLensFilter id="project-liquid-glass" mapUrl={lensMapUrl} />

      {showEffects && (
        <Suspense fallback={null}>
          {showCursor && <LiquidGlassCursor />}
          <AsciiKoiCanvas />
        </Suspense>
      )}

      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_50%_30%,rgba(233,130,89,0.05)_0%,transparent_70%)]" />

      <Navbar />
      <ScrollProgress />
      <Grain />

      <main id="main-content" className="relative z-10">
        <ProjectHero project={project} techCount={techLines.length} />

        <LiquidSectionDivider label="Overview & Stack" />

        <div className="px-6 md:px-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 md:gap-8 items-start">
            <InteractiveOverview key={project.slug} text={project.detailed_description} />

            <div className="lg:sticky lg:top-28 h-fit">
              <TechStackCard techLines={techLines} />
            </div>
          </div>
        </div>

        {/* ── FlexCarousel Visual Gallery ──────────────────────────────────── */}
        {project.images && project.images.length > 0 && (
          <>
            <LiquidSectionDivider label="Visual Gallery" />
            <section className="px-6 md:px-10 max-w-6xl mx-auto">
              <FlexGallery
                key={`gallery-${project.slug}`}
                project={project}
                images={project.images}
                showEffects={showEffects}
              />
            </section>
          </>
        )}

        {/* ── Inline AI Architecture Explainer ─────────────────────────────── */}
        <LiquidSectionDivider label="AI Architecture Explainer" />

        <section className="px-6 md:px-10 max-w-6xl mx-auto mb-12">
          <LiquidGlassCard borderRadius={26} zoom={0.9} className="p-6 sm:p-8 md:p-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div
                  className="liquid-icon-box w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <FaBrain className="text-vermilion text-sm" />
                </div>
                <div>
                  <h2 className="font-serif italic text-2xl text-ivory leading-tight">
                    Explain this build
                  </h2>
                  <p className="text-xs text-ivory-dim mt-0.5">
                    Tailored inline breakdown by audience and technical depth.
                  </p>
                </div>
              </div>

              {explanation && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyExplanation}
                    className="liquid-pill-secondary inline-flex min-h-9 items-center gap-2 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory-soft hover:text-ivory cursor-pointer"
                  >
                    {copied ? (
                      <FiCheck size={12} className="text-vermilion" aria-hidden="true" />
                    ) : (
                      <FiCopy size={12} className="text-vermilion" aria-hidden="true" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExplain(true)}
                    disabled={loading}
                    className="liquid-pill-secondary inline-flex min-h-9 items-center gap-2 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory-soft hover:text-ivory disabled:opacity-40 cursor-pointer"
                  >
                    <FiRefreshCw
                      size={12}
                      className={`text-vermilion ${loading ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    Regenerate
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 items-start sm:items-center justify-between">
              <div className="flex flex-wrap gap-2.5">
                <SelectorTabs
                  value={explanationType}
                  onChange={setExplanationType}
                  options={[
                    { label: "Technical", value: "technical" },
                    { label: "Non-Tech", value: "simple" },
                    { label: "Recruiter", value: "hr" },
                  ]}
                />
                <SelectorTabs
                  value={complexity}
                  onChange={setComplexity}
                  options={[
                    { label: "Basic", value: "basic" },
                    { label: "Normal", value: "normal" },
                    { label: "Advanced", value: "advanced" },
                  ]}
                />
              </div>

              <button
                type="button"
                onClick={() => handleExplain(false)}
                disabled={loading}
                className="liquid-pill-primary disabled:opacity-50 w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-full cursor-pointer inline-flex items-center justify-center gap-2.5 text-sm font-medium text-ivory"
              >
                {loading ? (
                  <FiRefreshCw className="animate-spin text-sm text-vermilion" aria-hidden="true" />
                ) : (
                  <FiZap className="text-sm text-vermilion" aria-hidden="true" />
                )}
                {loading
                  ? "Generating..."
                  : hasCachedForSelection
                  ? "Show saved breakdown"
                  : "Generate breakdown"}
              </button>
            </div>

            {explainError && (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-vermilion/30 bg-vermilion/[0.08] px-4 py-3 text-sm text-vermilion"
              >
                {explainError}
              </p>
            )}

            <AnimatePresence mode="wait">
              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 space-y-3 border-t border-white/[0.08] pt-6 animate-pulse"
                >
                  <div className="h-4 w-2/3 rounded bg-white/[0.08]" />
                  <div className="h-3.5 w-full rounded bg-white/[0.06]" />
                  <div className="h-3.5 w-5/6 rounded bg-white/[0.06]" />
                  <div className="h-3.5 w-4/5 rounded bg-white/[0.06]" />
                </motion.div>
              )}

              {!loading && explanation && (
                <motion.div
                  key={`${activeCacheKey}-${explanation.length}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="mt-6 border-t border-white/[0.08] pt-6"
                >
                  <div className="markdown-body text-ivory-soft text-sm md:text-base leading-relaxed max-w-prose">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ node: _node, ...props }) => (
                          <a
                            {...props}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-vermilion hover:text-ivory underline font-semibold transition-colors"
                          />
                        ),
                      }}
                    >
                      {typedText}
                    </ReactMarkdown>
                    {typedText.length < explanation.length && (
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                        className="inline-block w-[2px] h-[1em] ml-1 bg-vermilion align-middle"
                      />
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </LiquidGlassCard>
        </section>

        {/* ── Previous / Next Project Switcher ─────────────────────────────── */}
        <LiquidSectionDivider label="Continue Exploring" />
        <ProjectPager prevProject={prevProject} nextProject={nextProject} />

        {/* ── Related Projects ─────────────────────────────────────────────── */}
        {relatedProjects.length > 0 && <RelatedProjects projects={relatedProjects} />}
      </main>

      {/* ── Recommendation Toast ─────────────────────────────────────────── */}
      <AnimatePresence>
        {showRecommendation && !dismissRecommendation && recommendedProject && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-5 right-4 md:bottom-8 md:right-8 z-[90] max-w-[260px] md:max-w-xs"
          >
            <LiquidGlassCard borderRadius={20} className="p-4 md:p-5">
              <button
                type="button"
                onClick={() => setDismissRecommendation(true)}
                aria-label="Dismiss recommendation"
                className="absolute top-2 right-2 text-ivory-faint hover:text-ivory transition min-w-[36px] min-h-[36px] flex items-center justify-center z-20 cursor-pointer"
              >
                <FaTimes size={12} aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="liquid-icon-box w-6 h-6 rounded-lg flex items-center justify-center"
                  aria-hidden="true"
                >
                  <FaBrain className="text-vermilion text-[10px]" />
                </div>
                <span className="font-mono text-[10px] text-vermilion tracking-[0.2em] uppercase">
                  up_next
                </span>
              </div>
              <button
                type="button"
                className="w-full text-left cursor-pointer group mt-2 pt-2 border-t border-white/[0.08]"
                onClick={() => {
                  setDismissRecommendation(true);
                  navigate(`/projects/${recommendedProject.slug}`);
                }}
              >
                <p className="text-xs text-ivory-dim mb-1">Next recommended</p>
                <p className="text-sm text-ivory font-medium group-hover:text-vermilion transition">
                  {recommendedProject.title}
                </p>
              </button>
            </LiquidGlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="relative z-10 py-8 text-center bg-[#000000]/60 backdrop-blur-md border-t border-white/[0.06]">
        <p className="font-mono text-ivory-faint text-xs tracking-[0.2em] tabular-nums flex items-center justify-center gap-3">
          <span>© 2026 KEVAL_PARMAR</span>
          <span className="w-1 h-1 rounded-full bg-white/10" aria-hidden="true" />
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
          font-size: clamp(2.45rem, 5.8vw, 4.75rem);
          line-height: 1.06;
          letter-spacing: -0.035em;
          color: var(--color-text-primary);
        }
        .hero-display .font-serif {
          letter-spacing: -0.02em;
        }

        .liquid-glass-card {
          --mx: 50%;
          --my: 50%;
          background: rgba(0, 0, 0, 0.44);
          backdrop-filter: url(#project-liquid-glass) blur(2.5px) saturate(145%) brightness(0.75);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.75);
          border: 1px solid rgba(255, 255, 255, 0.09);
          box-shadow:
            inset 0 1px 0.5px 0 rgba(255, 255, 255, 0.22),
            inset 0 -1px 1.5px 0 rgba(233, 130, 89, 0.12),
            0 16px 40px -8px rgba(0, 0, 0, 0.65);
          transition: border-color 0.35s ease, box-shadow 0.35s ease, background 0.35s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .liquid-glass-card:hover {
          background: rgba(0, 0, 0, 0.52);
          border-color: rgba(255, 255, 255, 0.14);
          box-shadow:
            inset 0 1px 1px 0 rgba(255, 255, 255, 0.28),
            inset 0 -1.5px 2px 0 rgba(233, 130, 89, 0.2),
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
            rgba(233, 130, 89, 0.16) 100%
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

        .liquid-divider-line {
          height: 2px;
          border-radius: 9999px;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(255, 255, 255, 0.16) 35%,
            rgba(233, 130, 89, 0.38) 50%,
            rgba(255, 255, 255, 0.16) 65%,
            transparent 100%
          );
          box-shadow:
            0 1px 4px rgba(0, 0, 0, 0.6),
            0 0 12px rgba(233, 130, 89, 0.18);
        }
        .liquid-divider-pill {
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: url(#project-liquid-glass) blur(3px) saturate(150%);
          -webkit-backdrop-filter: blur(3px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.28),
            inset 0 -1px 1px rgba(233, 130, 89, 0.15),
            0 6px 20px rgba(0, 0, 0, 0.5);
        }

        .liquid-pill-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          border-radius: 9999px;
          background: rgba(233, 130, 89, 0.14);
          backdrop-filter: url(#project-liquid-glass) blur(2.5px) saturate(145%);
          -webkit-backdrop-filter: blur(3px) saturate(145%);
          border: 1px solid rgba(233, 130, 89, 0.38);
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.28),
            inset 0 -1px 1.5px rgba(233, 130, 89, 0.18),
            0 10px 28px -4px rgba(0, 0, 0, 0.55);
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .liquid-pill-primary:hover {
          background: rgba(233, 130, 89, 0.22);
          border-color: rgba(233, 130, 89, 0.58);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.38),
            inset 0 -1px 2px rgba(233, 130, 89, 0.28),
            0 14px 34px -4px rgba(0, 0, 0, 0.7);
        }

        .liquid-pill-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          border-radius: 9999px;
          background: rgba(0, 0, 0, 0.46);
          backdrop-filter: url(#project-liquid-glass) blur(2.5px) saturate(145%);
          -webkit-backdrop-filter: blur(3px) saturate(145%);
          border: 1px solid rgba(255, 255, 255, 0.11);
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.22),
            inset 0 -1px 1px rgba(233, 130, 89, 0.1),
            0 10px 28px -4px rgba(0, 0, 0, 0.5);
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .liquid-pill-secondary:hover {
          background: rgba(0, 0, 0, 0.58);
          border-color: rgba(233, 130, 89, 0.35);
        }

        .liquid-icon-box {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.24),
            0 4px 12px rgba(0, 0, 0, 0.35);
        }

        .liquid-chip {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: inset 0 1px 0.5px rgba(255, 255, 255, 0.18);
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85);
        }

        .selector-tabs {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 9999px;
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.4);
        }
        .selector-tab {
          padding: 0.45rem 0.95rem;
          min-height: 38px;
          border-radius: 9999px;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          text-transform: uppercase;
          white-space: nowrap;
          color: rgba(242, 239, 230, 0.78);
          transition: all 0.2s ease;
          letter-spacing: 0.1em;
          cursor: pointer;
        }
        .selector-tab:hover { color: var(--color-text-primary); }
        .selector-tab-active {
          background: rgba(233, 130, 89, 0.14);
          border: 1px solid rgba(233, 130, 89, 0.38);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.28),
            0 2px 8px rgba(0, 0, 0, 0.35);
          color: var(--color-text-primary);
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
