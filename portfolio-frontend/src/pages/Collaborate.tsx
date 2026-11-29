import { lazy, Suspense, useEffect, useState, useRef, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "framer-motion";
import { FaClipboardList, FaClock, FaCompass, FaPaperPlane, FaBrain, FaChevronDown } from "react-icons/fa";
import Navbar from "../components/Navbar";
import { LiquidChatOrb, LiquidGlassCard, LiquidGlassPill, LiquidLensFilter } from "../components/LiquidGlass";
import { useCardLensMap } from "../hooks/useLensMap";
import api from "../api/axios";
import { COLLABORATE_SCHEMA, PAGE_SEO, setPageMetadata } from "../seo";

const ChatModal = lazy(() => import("../components/ChatModal"));
const AsciiKoiCanvas = lazy(() => import("../components/AsciiKoiCanvas"));
const LiquidGlassCursor = lazy(() => import("../components/LiquidGlassCursor"));

// ─── Film Grain ───────────────────────────────────────────────────────────────
const Grain = () => (
  <div
    className="pointer-events-none fixed inset-0 z-[80] opacity-[0.05] mix-blend-overlay"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E/svg%3E")`,
    }}
  />
);

const EASE = [0.22, 1, 0.36, 1] as const;

// ─── Scroll progress bar ──────────────────────────────────────────────────────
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

// ─── Parallax hero (Koi pond shows through) ───────────────────────────────────
const TITLE_WORDS: { word: string; accent: boolean }[] = [
  { word: "Start", accent: false },
  { word: "a", accent: false },
  { word: "project", accent: false },
  { word: "inquiry", accent: true },
  { word: "or", accent: false },
  { word: "say", accent: false },
  { word: "hello.", accent: false },
];

const CollabHero = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const scrimOpacity = useTransform(scrollYProgress, [0, 1], [0.15, 0.55]);

  return (
    <section ref={ref} className="relative pt-36 md:pt-52 pb-20 md:pb-32 overflow-hidden">
      <motion.div
        style={{ opacity: scrimOpacity }}
        className="absolute inset-0 bg-[#000000] pointer-events-none"
      />

      <motion.div
        style={{ y, opacity }}
        className="relative z-10 text-center max-w-3xl mx-auto px-6 will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
          className="flex justify-center items-center gap-4 mb-8"
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-vermilion/40" />
          <span className="font-mono text-[11px] tracking-[0.35em] uppercase text-vermilion">
            collaborate
          </span>
          <span className="h-px w-12 bg-gradient-to-r from-vermilion/40 to-transparent" />
        </motion.div>

        <h1
          className="hero-display mb-6 md:mb-8 drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]"
          aria-label="Start a project inquiry or say hello."
        >
          {TITLE_WORDS.map(({ word, accent }, i) => (
            <span
              key={i}
              className="inline-block align-bottom pb-[0.08em] -mb-[0.08em] mr-[0.28em] last:mr-0"
            >
              <motion.span
                className={`inline-block will-change-transform ${
                  accent ? "font-serif italic font-normal text-vermilion" : ""
                }`}
                initial={{ y: 10, rotate: 1.2, opacity: 1 }}
                animate={{ y: 0, rotate: 0, opacity: 1 }}
                transition={{ duration: 0.65, ease: EASE, delay: i * 0.055 }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 1, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
          className="text-ivory-soft text-sm md:text-lg font-light leading-relaxed max-w-xl mx-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
        >
          Share your timeline, goals, or technical stack for freelance projects, consulting, or
          engineering opportunities.
        </motion.p>
      </motion.div>
    </section>
  );
};

export default function Collaborate() {
  const location = useLocation();
  const routeService = (location.state as { selectedService?: string } | null)?.selectedService ?? "";
  const [selectedService, setSelectedService] = useState(routeService);
  const [prevRouteService, setPrevRouteService] = useState(routeService);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasOpenedChat, setHasOpenedChat] = useState(false);
  const [status, setStatus] = useState("idle"); // idle, submitting, success
  const [showEffects, setShowEffects] = useState(false);
  const [showCursor, setShowCursor] = useState(false);
  const lensMapUrl = useCardLensMap();

  if (routeService !== prevRouteService) {
    setPrevRouteService(routeService);
    if (routeService) {
      setSelectedService(routeService);
    }
  }

  const openChat = () => {
    setHasOpenedChat(true);
    setIsChatOpen(true);
  };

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

  // Custom Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsDropdownOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDropdownOpen]);
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    scope: "",
    engagement: "Freelance Project",
  });
  // Bots fill every input they find; humans never see this one.
  const [trap, setTrap] = useState("");
  const [error, setError] = useState("");

  const engagementOptions = [
    "Freelance Project",
    "Full-Time Role / Internship",
    "Technical Consulting",
    "Other",
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Silently accept and drop: don't tell the bot it was caught.
    if (trap) {
      setStatus("success");
      return;
    }

    const lastSent = Number(localStorage.getItem("lastInquiry") ?? 0);
    if (Date.now() - lastSent < 30_000) {
      setError("Please wait 30 seconds before sending another inquiry.");
      return;
    }

    setError("");
    setStatus("submitting");

    try {
      const formattedScope = selectedService
        ? `[Selected Service: ${selectedService}]\n${formData.scope}`
        : formData.scope;
      await api.post("inquire/", {
        name: formData.name,
        company: formData.company,
        email: formData.email,
        engagement_type: formData.engagement,
        scope: formattedScope,
      });
      localStorage.setItem("lastInquiry", String(Date.now()));
      setStatus("success");
      setSelectedService("");
      setFormData({
        name: "",
        company: "",
        email: "",
        scope: "",
        engagement: "Freelance Project",
      });
    } catch (err) {
      console.error("Failed to send inquiry", err);
      setStatus("idle");
      setError("System error. Please try again.");
    }
  };

  const inquiryNotes = [
    {
      icon: <FaCompass className="text-vermilion text-xl" />,
      title: "Project Scoping",
      desc: "Every inquiry begins with a brief scoping exchange to clarify your goals, constraints, and milestones before code is written.",
    },
    {
      icon: <FaClock className="text-vermilion text-xl" />,
      title: "Engagement Options",
      desc: "Open to freelance projects, technical consulting, and full-time or internship roles. Replies typically arrive within 24 hours.",
    },
    {
      icon: <FaClipboardList className="text-ivory-faint text-xl" />,
      title: "What to Include",
      desc: "Mention your target timeline, current stack, and whether you need a prototype, API integration, or full-stack web application.",
    },
  ];

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={`relative min-h-screen bg-[#000000] text-ivory overflow-x-hidden ${showCursor ? "custom-cursor-wrapper" : ""}`}
    >
      {/* ── Shared SVG Optical Refraction Filter for Cards & Inputs ── */}
      <LiquidLensFilter id="collab-liquid-glass" mapUrl={lensMapUrl} />

      {/* ── Background: Live ASCII Koi Fish Pond & Cursor ── */}
      {showEffects && (
        <Suspense fallback={null}>
          <AsciiKoiCanvas />
          {showCursor && <LiquidGlassCursor />}
        </Suspense>
      )}

      {/* Ambient gradient glow in center water */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_50%_30%,rgba(233,130,89,0.05)_0%,transparent_70%)]" />

      <Navbar />
      <ScrollProgress />
      <Grain />

      {/* ── Main Content (Hero + Inquiry Grid) ── */}
      <main id="main-content" className="relative z-10">
        <CollabHero />

        <div className="pb-24 pt-4 md:pt-8">
          <section className="relative flex flex-col items-center justify-start px-6 md:px-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-16 w-full">
            {/* Left Column: Inquiry Notes & AI Closer */}
            <div className="lg:col-span-6 xl:col-span-7 space-y-12">
              <div>
                <motion.h2
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, ease: EASE }}
                  className="font-mono text-[11px] text-vermilion tracking-[0.35em] uppercase mb-6 flex items-center gap-4"
                >
                  <span className="h-px bg-white/[0.12] flex-grow max-w-[40px]" />
                  Before You Reach Out
                </motion.h2>

                <div className="space-y-4">
                  {inquiryNotes.map((note, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + idx * 0.12, duration: 0.7, ease: EASE }}
                    >
                      <LiquidGlassCard borderRadius={20} contentClassName="flex flex-col" className="p-6 md:p-7 group transition-transform duration-500 hover:-translate-y-0.5" zoom={0.86}>
                        <div className="grid grid-cols-[auto_auto_1fr] gap-4 md:gap-5 items-start">
                          <span className="font-mono text-xs text-vermilion/90 tracking-[0.25em] tabular-nums pt-2">
                            0{idx + 1}
                          </span>
                          <div className="liquid-icon-box w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" aria-hidden="true">
                            {note.icon}
                          </div>
                          <div>
                            <h3 className="text-xl md:text-2xl font-serif italic font-normal text-ivory mb-1.5 transition-transform duration-500 group-hover:translate-x-1 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                              {note.title}
                            </h3>
                            <p className="text-sm font-normal text-ivory-soft leading-relaxed transition-transform duration-500 group-hover:translate-x-1">
                              {note.desc}
                            </p>
                          </div>
                        </div>
                      </LiquidGlassCard>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Liquid Glass AI Closer Box */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, ease: EASE }}
              >
                <LiquidGlassCard borderRadius={22} contentClassName="flex flex-col" className="p-7 md:p-8">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div>
                      <h3 className="text-ivory font-normal mb-1 font-serif italic text-xl md:text-2xl drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                        Not sure where to start?
                      </h3>
                      <p className="text-sm text-vermilion font-medium">
                        Ask my AI assistant to scope your stack.
                      </p>
                    </div>
                    <LiquidGlassPill
                      onClick={openChat}
                      variant="secondary"
                      className="px-6 py-3.5 text-sm font-medium text-ivory whitespace-nowrap min-h-[44px]"
                    >
                      <FaBrain className="text-vermilion text-sm" aria-hidden="true" />
                      <span>Ask my AI assistant</span>
                    </LiquidGlassPill>
                  </div>
                </LiquidGlassCard>
              </motion.div>
            </div>

            {/* Right Column: The Liquid Glass Inquiry Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, ease: EASE }}
              className="lg:col-span-6 xl:col-span-5"
            >
              <LiquidGlassCard
                allowOverflow={true}
                borderRadius={26}
                contentClassName="flex flex-col"
                className="p-8 md:p-10 min-h-[480px]"
              >
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-8">
                  <h2 className="text-2xl font-serif italic font-normal text-ivory drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                    Project Inquiry
                  </h2>
                  <span className="w-2 h-2 rounded-full bg-vermilion shadow-[0_0_8px_#E98259]" aria-hidden="true" />
                </div>

                <AnimatePresence mode="wait">
                  {status === "success" ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="py-10 flex flex-col items-center justify-center text-center flex-grow"
                    >
                      <div className="relative mb-8 mt-4" aria-hidden="true">
                        <div className="absolute inset-0 rounded-full border border-vermilion/35 animate-ping opacity-40" />
                        <div className="absolute inset-[-15px] rounded-full border border-vermilion/20 animate-pulse opacity-30" />
                        <div className="liquid-icon-box relative w-20 h-20 rounded-full flex items-center justify-center">
                          <FaPaperPlane className="text-vermilion text-2xl ml-[-2px] mt-[2px]" />
                        </div>
                      </div>

                      <h3 className="text-2xl font-serif italic font-normal mb-3 text-ivory">
                        Transmission Received
                      </h3>
                      <p className="text-sm text-ivory-soft font-normal leading-relaxed max-w-[260px] mx-auto">
                        I will review your architecture parameters and initialize contact shortly.
                      </p>

                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className="mt-10 min-h-[44px] px-4 text-[11px] font-mono text-vermilion hover:text-ivory tracking-[0.2em] uppercase transition-colors cursor-pointer"
                      >
                        [ Send Another ]
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      onSubmit={handleSubmit}
                      className="space-y-5 flex-grow flex flex-col justify-between"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="space-y-5">
                        {selectedService && (
                          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-vermilion/[0.08] border border-vermilion/30">
                            <div className="min-w-0">
                              <span className="block font-mono text-[11px] uppercase tracking-widest text-vermilion">
                                Selected Service
                              </span>
                              <span className="block text-sm text-ivory truncate">
                                {selectedService}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedService("")}
                              aria-label="Clear selected service"
                              className="text-ivory-muted hover:text-ivory text-sm font-mono min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
                            >
                              ×
                            </button>
                          </div>
                        )}
                        <input
                          type="text"
                          name="website"
                          tabIndex={-1}
                          autoComplete="off"
                          aria-hidden="true"
                          value={trap}
                          onChange={(e) => setTrap(e.target.value)}
                          className="absolute left-[-9999px] w-px h-px opacity-0"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label htmlFor="collab-name" className="block text-[11px] font-mono text-ivory-muted uppercase tracking-[0.18em] mb-2">
                              Name
                            </label>
                            <input
                              id="collab-name"
                              type="text"
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              className="liquid-input w-full rounded-xl px-4 py-3 text-base sm:text-sm text-ivory placeholder:text-ivory/60 focus:outline-none"
                              placeholder="John"
                            />
                          </div>
                          <div>
                            <label htmlFor="collab-company" className="block text-[11px] font-mono text-ivory-muted uppercase tracking-[0.18em] mb-2">
                              Company
                            </label>
                            <input
                              id="collab-company"
                              type="text"
                              required
                              value={formData.company}
                              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                              className="liquid-input w-full rounded-xl px-4 py-3 text-base sm:text-sm text-ivory placeholder:text-ivory/60 focus:outline-none"
                              placeholder="Acme AI"
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="collab-email" className="block text-[11px] font-mono text-ivory-muted uppercase tracking-[0.18em] mb-2">
                            Email
                          </label>
                          <input
                            id="collab-email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="liquid-input w-full rounded-xl px-4 py-3 text-base sm:text-sm text-ivory placeholder:text-ivory/60 focus:outline-none"
                            placeholder="you@company.com"
                          />
                        </div>

                        {/* ── CUSTOM LIQUID GLASS DROPDOWN ── */}
                        <div className="relative z-30">
                          <label id="collab-engagement-label" className="block text-[11px] font-mono text-ivory-muted uppercase tracking-[0.18em] mb-2">
                            Engagement Type
                          </label>

                          <button
                            type="button"
                            aria-labelledby="collab-engagement-label"
                            aria-haspopup="listbox"
                            aria-expanded={isDropdownOpen}
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className={`liquid-input w-full min-h-[44px] rounded-xl px-4 py-3 text-base sm:text-sm text-ivory flex justify-between items-center cursor-pointer text-left ${isDropdownOpen ? "liquid-input-active" : ""}`}
                          >
                            <span>{formData.engagement}</span>
                            <FaChevronDown
                              aria-hidden="true"
                              className={`text-xs text-vermilion transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : "rotate-0"}`}
                            />
                          </button>

                          <AnimatePresence>
                            {isDropdownOpen && (
                              <>
                                <div
                                  className="fixed inset-0 z-30"
                                  onClick={() => setIsDropdownOpen(false)}
                                />

                                <motion.div
                                  role="listbox"
                                  aria-labelledby="collab-engagement-label"
                                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                                  transition={{ duration: 0.18, ease: EASE }}
                                  className="liquid-dropdown absolute top-[calc(100%+8px)] left-0 w-full z-40 rounded-xl overflow-hidden p-1.5"
                                >
                                  {engagementOptions.map((option, idx) => {
                                    const active = formData.engagement === option;
                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        role="option"
                                        aria-selected={active}
                                        onClick={() => {
                                          setFormData({ ...formData, engagement: option });
                                          setIsDropdownOpen(false);
                                        }}
                                        className={`w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-lg text-sm cursor-pointer transition-all flex items-center justify-between ${active
                                          ? "bg-white/[0.1] text-ivory font-medium border border-white/[0.12]"
                                          : "text-ivory-muted hover:bg-white/[0.05] hover:text-ivory"
                                        }`}
                                      >
                                        <span>{option}</span>
                                        {active && (
                                          <span className="w-1.5 h-1.5 rounded-full bg-vermilion shadow-[0_0_6px_#E98259]" aria-hidden="true" />
                                        )}
                                      </button>
                                    );
                                  })}
                                </motion.div>
                              </>
                            )}
                          </AnimatePresence>
                        </div>

                        <div>
                          <label htmlFor="collab-scope" className="block text-[11px] font-mono text-ivory-muted uppercase tracking-[0.18em] mb-2">
                            Scope & Tech Stack
                          </label>
                          <textarea
                            id="collab-scope"
                            required
                            rows={4}
                            value={formData.scope}
                            onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                            className="liquid-input w-full rounded-xl px-4 py-3 text-base sm:text-sm text-ivory placeholder:text-ivory/60 focus:outline-none resize-none relative z-10"
                            placeholder={
                              selectedService
                                ? `Share your goals and timeline for ${selectedService}...`
                                : "Tell me about the architecture you want to build..."
                            }
                          />
                        </div>
                      </div>

                      <div className="pt-4 relative z-10">
                        <motion.button
                          type="submit"
                          disabled={status === "submitting"}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          className="liquid-pill-btn liquid-pill-primary w-full min-h-[48px] py-3.5 rounded-xl text-ivory text-sm font-medium flex justify-center items-center gap-2.5 disabled:opacity-50 cursor-pointer"
                        >
                          {status === "submitting" ? (
                            "Sending..."
                          ) : (
                            <>
                              <span>Send project inquiry</span>
                              <FaPaperPlane className="text-xs text-vermilion" aria-hidden="true" />
                            </>
                          )}
                        </motion.button>
                        {error && (
                          <p role="alert" className="text-center text-[11px] text-vermilion font-mono tracking-wider uppercase mt-3">
                            {error}
                          </p>
                        )}
                        <p className="text-center text-[11px] text-vermilion mt-4 font-mono tracking-[0.18em] uppercase tabular-nums flex items-center justify-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-vermilion shadow-[0_0_6px_#E98259]" aria-hidden="true" />
                          Responds within 24 hours.
                        </p>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </LiquidGlassCard>
            </motion.div>
          </div>
          </section>
        </div>
      </main>

      {/* ── Floating Spherical Liquid Glass Chat Orb ── */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.div
            key="collab-chat-orb"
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
          <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} mode="sales" />
        </Suspense>
      )}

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

        /* ── Hero Display & Section Titles (Matches Home & Freelance) ─ */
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

        /* ── Smoked Apple Liquid Glass Card ───────────────────────── */
        .liquid-glass-card {
          --mx: 50%;
          --my: 50%;
          background: rgba(4, 8, 6, 0.34);
          backdrop-filter: url(#collab-liquid-glass) blur(2.5px) saturate(145%) brightness(0.75);
          -webkit-backdrop-filter: blur(3px) saturate(145%) brightness(0.75);
          border: 1px solid rgba(255, 255, 255, 0.09);
          box-shadow:
            inset 0 1px 0.5px 0 rgba(255, 255, 255, 0.22),
            inset 0 -1px 1.5px 0 rgba(255, 255, 255, 0.06),
            0 18px 44px -8px rgba(0, 0, 0, 0.65);
          transition: border-color 0.35s ease, box-shadow 0.35s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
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
        }
        .liquid-glass-card:hover .liquid-card-glare {
          opacity: 1;
        }

        /* ── Liquid Glass Form Inputs & Dropdown ──────────────────── */
        .liquid-input {
          background: rgba(4, 8, 6, 0.42);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow:
            inset 0 1px 2px rgba(0, 0, 0, 0.45),
            inset 0 1px 0.5px rgba(255, 255, 255, 0.12);
          transition: all 0.25s ease;
        }
        .liquid-input:hover {
          border-color: rgba(255, 255, 255, 0.18);
        }
        .liquid-input:focus, .liquid-input:focus-visible, .liquid-input-active {
          border-color: rgba(233, 130, 89, 0.55);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.22),
            0 0 0 2px rgba(233, 130, 89, 0.25);
        }

        .liquid-dropdown {
          background: rgba(4, 8, 6, 0.9);
          backdrop-filter: url(#collab-liquid-glass) blur(6px) saturate(150%);
          -webkit-backdrop-filter: blur(8px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.25),
            0 20px 50px rgba(0, 0, 0, 0.85);
        }

        /* ── Liquid Icon Box & Action Buttons ─────────────────────── */
        .liquid-icon-box {
          /* No base background: pure glass */
          border: 1px solid rgba(255, 255, 255, 0.11);
          box-shadow:
            inset 0 1px 0.5px rgba(255, 255, 255, 0.24),
            0 4px 12px rgba(0, 0, 0, 0.35);
        }

        /* ── Liquid Glass Pill CTA (Matches Home & Freelance) ─────── */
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
