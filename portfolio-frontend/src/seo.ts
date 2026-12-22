import type { Project } from "./types";

export const SITE_ORIGIN = "https://kevalparmar.me";
export const SOCIAL_IMAGE = `${SITE_ORIGIN}/og-image.png`;

export interface ProjectSeoConfig {
  title: string;
  description: string;
  homeTeaser: string;
  applicationCategory: string;
  relatedSlugs: [string, string];
  imageAltBase: string;
}

export const PROJECT_SEO_MAP: Record<string, ProjectSeoConfig> = {
  "optimus-ai-assistant": {
    title: "Optimus AI Assistant — LangGraph Agent | Keval Parmar",
    description:
      "Case study of Optimus AI Assistant: a desktop assistant using ModernBERT intent routing, six LangGraph agents, ChromaDB memory, and Groq LLM failover.",
    homeTeaser:
      "Voice and text desktop assistant coordinating six LangGraph agents with local ModernBERT routing and browser automation.",
    applicationCategory: "UtilitiesApplication",
    relatedSlugs: ["financial-assistant-bot", "adiyogi-wellness"],
    imageAltBase: "Optimus AI Assistant desktop application interface",
  },
  "adiyogi-wellness": {
    title: "Adiyogi Wellness — React & Django AI App | Keval Parmar",
    description:
      "Case study of Adiyogi Wellness: a React, TypeScript, and Django REST wellness app with multilingual AI chat, audio interaction, and MongoDB insights.",
    homeTeaser:
      "Full-stack wellness app built with React and Django, pairing multilingual chat with audio interaction and weekly insights.",
    applicationCategory: "HealthApplication",
    relatedSlugs: ["museum-ticket-booking-assistant", "optimus-ai-assistant"],
    imageAltBase: "Adiyogi Wellness React and Django AI wellness platform interface",
  },
  "talent-tuner": {
    title: "Talent Tuner — Gemini Profile Review App | Keval Parmar",
    description:
      "Case study of Talent Tuner: a Flask web app powered by Google's Gemini API to review resumes, evaluate code quality, and improve LinkedIn profiles.",
    homeTeaser:
      "Flask web tool using Google's Gemini API to analyze resumes, evaluate code, and refine LinkedIn profiles.",
    applicationCategory: "BusinessApplication",
    relatedSlugs: ["adiyogi-wellness", "financial-assistant-bot"],
    imageAltBase: "Talent Tuner Flask and Gemini API profile review interface",
  },
  "financial-assistant-bot": {
    title: "Financial Assistant Bot — Streamlit LLM | Keval Parmar",
    description:
      "Case study of Financial Assistant Bot: a Streamlit chatbot using LangGraph, Yahoo Finance, and DuckDuckGo search for live stock prices and market news.",
    homeTeaser:
      "Streamlit finance chatbot combining LangGraph tool-calling with Yahoo Finance quotes and DuckDuckGo market search.",
    applicationCategory: "FinanceApplication",
    relatedSlugs: ["optimus-ai-assistant", "museum-ticket-booking-assistant"],
    imageAltBase: "Financial Assistant Bot Streamlit stock market chatbot interface",
  },
  "flower-image-generator-using-dcgan": {
    title: "Flower Image Generator DCGAN in PyTorch | Keval Parmar",
    description:
      "Case study of Flower Image Generator using DCGAN: a CPU-optimized PyTorch GAN trained on the Oxford 102 Flower Dataset to synthesize realistic flowers.",
    homeTeaser:
      "PyTorch generative adversarial network trained on over 8,000 Oxford 102 flower photos to synthesize floral imagery.",
    applicationCategory: "DeveloperApplication",
    relatedSlugs: ["optimus-ai-assistant", "talent-tuner"],
    imageAltBase: "Flower Image Generator DCGAN PyTorch output",
  },
  "museum-ticket-booking-assistant": {
    title: "Museum Ticket Booking AI with LangGraph | Keval Parmar",
    description:
      "Case study of Museum Ticket Booking Assistant: a Django and MongoDB ticketing system with QR e-tickets and an English, Hindi, and Gujarati LangGraph bot.",
    homeTeaser:
      "Django and MongoDB event ticketing platform generating QR e-tickets alongside a trilingual LangGraph assistant.",
    applicationCategory: "TravelApplication",
    relatedSlugs: ["adiyogi-wellness", "financial-assistant-bot"],
    imageAltBase: "Museum Ticket Booking Assistant Django and LangGraph interface",
  },
  saptri: {
    title: "Saptri - Rust Autonomous Research Runtime | Keval Parmar",
    description:
      "Case study of Saptri, an open-source, model-agnostic autonomous research runtime built in Rust with a custom agent harness, BYOK model providers, evidence-driven research, headless browsing, and an interactive terminal interface.",
    homeTeaser:
      "Open-source Rust research runtime with a custom agent harness, BYOK model providers, evidence-driven browsing, and an interactive terminal interface.",
    applicationCategory: "DeveloperApplication",
    relatedSlugs: ["optimus-ai-assistant", "financial-assistant-bot"],
    imageAltBase: "Saptri autonomous research runtime interface",
  },
};

export const PAGE_SEO = {
  home: {
    title: "Keval Parmar | AI Application Engineer Portfolio",
    description:
      "Portfolio of Keval Parmar, an AI application engineer working with Python, LangGraph, Django, React, and Rust. Read his background, skills, and seven projects.",
    path: "/",
  },
  freelance: {
    title: "AI Engineer & Full-Stack AI Development | Keval Parmar",
    description:
      "Independent AI Engineer for AI application development, agentic workflows, RAG systems, LLM integration, and full-stack product engineering. Based in India, working worldwide.",
    path: "/freelance",
  },
  collaborate: {
    title: "Contact for AI & Software Inquiries | Keval Parmar",
    description:
      "Send a project inquiry, technical consulting note, or role opportunity to Keval Parmar. Share your timeline and stack and expect a reply within 24 hours.",
    path: "/collaborate",
  },
  projectIndex: {
    title: "AI Engineering Case Studies | Keval Parmar",
    description:
      "Explore AI and full-stack software projects by Keval Parmar, spanning LangGraph agents, Django web apps, and PyTorch models.",
  },
  notFound: {
    title: "Page Not Found (404) | Keval Parmar",
    description: "This page could not be found on Keval Parmar's portfolio.",
    robots: "noindex, follow",
  },
} as const;

export const PERSON_SCHEMA = {
  "@type": "Person",
  "@id": `${SITE_ORIGIN}/#person`,
  name: "Keval Parmar",
  url: `${SITE_ORIGIN}/`,
  jobTitle: "AI Application Engineer",
  description:
    "AI application engineer building LLM applications, retrieval-augmented generation systems, agents, and full-stack software.",
  sameAs: [
    "https://www.linkedin.com/in/keval-parmar234/",
    "https://github.com/KevalParmar75",
  ],
  knowsAbout: [
    "AI application development",
    "Large language models",
    "Retrieval-augmented generation",
    "AI agents",
    "Workflow automation",
    "Python",
    "Django",
    "React",
  ],
};

export const HOME_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    PERSON_SCHEMA,
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: "Keval Parmar",
      publisher: { "@id": `${SITE_ORIGIN}/#person` },
      inLanguage: "en",
    },
  ],
};

export const FREELANCE_FAQS = [
  {
    question: "Do you work with startups and early-stage founders?",
    answer:
      "Yes. I can work with founders and small teams to clarify requirements, choose a practical technical approach, and build an initial product. The scope and milestones are agreed before development starts.",
  },
  {
    question: "Can you integrate AI into an existing application?",
    answer:
      "Yes. I can assess the existing application and integrate an AI service or workflow through suitable APIs and backend boundaries. The approach depends on the current stack, data, security requirements, and expected behavior.",
  },
  {
    question: "Do you work with open-source and self-hosted LLMs?",
    answer:
      "Yes. Open-weight and self-hosted models can be considered alongside hosted APIs. Model choice depends on quality needs, latency, privacy, available infrastructure, and operating cost.",
  },
  {
    question: "Who owns the source code and intellectual property?",
    answer:
      "Ownership and licensing terms are set out in the project agreement. The agreement also identifies any third-party libraries, model services, or other components with separate license terms.",
  },
  {
    question: "How do you handle confidential business data?",
    answer:
      "Data handling and access requirements should be discussed before work begins. We can agree what data is necessary, how it may be accessed, and which model or hosting services are appropriate. Please do not submit confidential data in the initial inquiry form.",
  },
  {
    question: "What happens if project requirements change?",
    answer:
      "We review the change, its effect on scope, cost, and timing, and agree on an updated plan before proceeding with the additional work.",
  },
  {
    question: "Do you provide post-deployment maintenance?",
    answer:
      "Maintenance and follow-up engineering can be agreed as a separate engagement. The project agreement defines the included handoff and any continuing support; there is no unlimited support promise.",
  },
  {
    question: "How are hosting, API, and infrastructure costs handled?",
    answer:
      "Third-party usage and hosting costs are scoped separately from engineering fees. Accounts, expected usage, and who pays each provider are clarified during planning and documented in the agreement.",
  },
  {
    question: "Can you work with international clients?",
    answer:
      "Yes. I’m based in India and work remotely. Communication cadence, meeting overlap, deliverables, and payment arrangements are agreed for each project.",
  },
  {
    question: "How do you price projects?",
    answer:
      "Pricing depends on scope, complexity, integrations, and infrastructure. After understanding the requirements, I’ll propose a scoped engagement with its fees and milestones before work begins. This page does not publish fixed prices.",
  },
] as const;

export const FREELANCE_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    PERSON_SCHEMA,
    {
      "@type": "Service",
      name: "AI Application Engineering and Full-Stack Development",
      serviceType: [
        "AI Application Development",
        "AI Agent Development",
        "RAG Development",
        "LLM Integration",
        "AI Workflow Automation",
        "Full-Stack AI Development",
      ],
      description:
        "Independent engineering for AI applications, agentic workflows, RAG systems, LLM integration, and full-stack software products.",
      provider: { "@id": `${SITE_ORIGIN}/#person` },
      url: `${SITE_ORIGIN}${PAGE_SEO.freelance.path}`,
      areaServed: ["India", "Europe", "United States", "Worldwide"],
    },
    {
      "@type": "FAQPage",
      mainEntity: FREELANCE_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

export const COLLABORATE_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    PERSON_SCHEMA,
    {
      "@type": "ContactPage",
      "@id": `${SITE_ORIGIN}${PAGE_SEO.collaborate.path}#contactpage`,
      name: PAGE_SEO.collaborate.title,
      description: PAGE_SEO.collaborate.description,
      url: `${SITE_ORIGIN}${PAGE_SEO.collaborate.path}`,
      about: { "@id": `${SITE_ORIGIN}/#person` },
      inLanguage: "en",
    },
  ],
};

export function optimizeCloudinaryImage(url: string, width = 1280): string {
  const marker = "/image/upload/";
  if (!url.includes("res.cloudinary.com") || !url.includes(marker)) {
    return url;
  }
  const idx = url.indexOf(marker);
  const after = url.slice(idx + marker.length);
  if (/^(?:f_|q_|w_|c_)/.test(after)) {
    return url;
  }
  return `${url.slice(0, idx + marker.length)}f_auto,q_auto,w_${width},c_limit/${after}`;
}

export function getProjectHomeTeaser(project: Project): string {
  return PROJECT_SEO_MAP[project.slug]?.homeTeaser ?? project.short_description;
}

export function getProjectScreenshotAlt(project: Project, index: number, caption?: string | null): string {
  if (caption?.trim()) return caption.trim();
  const base = PROJECT_SEO_MAP[project.slug]?.imageAltBase ?? `${project.title} application`;
  return `${base} — screenshot ${index + 1}`;
}

export function getRelatedProjects(slug: string | undefined, projects: Project[]): Project[] {
  if (!slug) return [];
  const preferred = PROJECT_SEO_MAP[slug]?.relatedSlugs;
  if (preferred) {
    const matched = preferred
      .map((s) => projects.find((p) => p.slug === s))
      .filter((p): p is Project => Boolean(p));
    if (matched.length > 0) return matched;
  }
  return projects.filter((p) => p.slug !== slug).slice(0, 2);
}

export type PageMetadata = {
  title: string;
  description: string;
  path?: string;
  robots?: string;
  type?: "website" | "article";
  image?: string;
  structuredData?: Record<string, unknown>;
};

export function buildProjectMetadata(project: Project): PageMetadata {
  const path = `/projects/${project.slug}`;
  const canonicalUrl = `${SITE_ORIGIN}${path}`;
  const seoConfig = PROJECT_SEO_MAP[project.slug];
  const title = seoConfig?.title ?? `${project.title} | Keval Parmar`;
  const description = seoConfig?.description ?? project.short_description;
  const rawImage = project.images?.[0]?.image;
  const image = rawImage ? optimizeCloudinaryImage(rawImage, 1200) : SOCIAL_IMAGE;

  return {
    title,
    description,
    path,
    type: "article",
    image,
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "SoftwareApplication",
          "@id": `${canonicalUrl}#software`,
          name: project.title,
          description,
          url: canonicalUrl,
          applicationCategory: seoConfig?.applicationCategory ?? "DeveloperApplication",
          operatingSystem: "Cross-platform",
          author: { "@id": `${SITE_ORIGIN}/#person` },
          ...(project.github_url ? { codeRepository: project.github_url } : {}),
          ...(project.live_url ? { sameAs: project.live_url } : {}),
          image,
          keywords: (project.tech_stack ?? "")
            .split(/\r?\n/)
            .map((tech) => tech.trim())
            .filter(Boolean),
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${SITE_ORIGIN}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: project.title,
              item: canonicalUrl,
            },
          ],
        },
      ],
    },
  };
}

export function getRouteMetadata(pathname: string, projects: Project[] = []): PageMetadata {
  if (pathname === "/") {
    return { ...PAGE_SEO.home, structuredData: HOME_SCHEMA };
  }
  if (pathname === "/freelance") {
    return { ...PAGE_SEO.freelance, structuredData: FREELANCE_SCHEMA };
  }
  if (pathname === "/collaborate") {
    return { ...PAGE_SEO.collaborate, structuredData: COLLABORATE_SCHEMA };
  }
  if (pathname.startsWith("/projects/")) {
    const slug = pathname.slice("/projects/".length).replace(/\/+$/, "");
    const project = projects.find((p) => p.slug === slug);
    if (project) return buildProjectMetadata(project);
  }
  return { ...PAGE_SEO.notFound, path: undefined };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderHeadTagsHtml(meta: PageMetadata): string {
  const robots = meta.robots ?? "index, follow, max-image-preview:large";
  const type = meta.type ?? "website";
  const image = meta.image ?? SOCIAL_IMAGE;
  const canonicalUrl = meta.path ? `${SITE_ORIGIN}${meta.path}` : null;

  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="author" content="Keval Parmar" />`,
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
  ];

  if (canonicalUrl) {
    lines.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
  }

  lines.push(
    `<meta property="og:type" content="${escapeHtml(type)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  );
  if (canonicalUrl) {
    lines.push(`<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`);
  }
  lines.push(`<meta property="og:image" content="${escapeHtml(image)}" />`);
  if (image === SOCIAL_IMAGE) {
    lines.push(
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
    );
  }
  lines.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
  );

  if (meta.structuredData) {
    const json = JSON.stringify(meta.structuredData).replace(/</g, "\\u003c");
    lines.push(`<script id="page-structured-data" type="application/ld+json">${json}</script>`);
  }

  return lines.join("\n  ");
}

function setMeta(key: "name" | "property", value: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${value}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(key, value);
    document.head.append(element);
  }
  element.content = content;
}

export function setPageMetadata({
  title,
  description,
  path,
  robots = "index, follow, max-image-preview:large",
  type = "website",
  image = SOCIAL_IMAGE,
  structuredData,
}: PageMetadata) {
  document.title = title;
  setMeta("name", "description", description);
  setMeta("name", "robots", robots);
  setMeta("property", "og:type", type);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:image", image);

  if (image === SOCIAL_IMAGE) {
    setMeta("property", "og:image:width", "1200");
    setMeta("property", "og:image:height", "630");
  } else {
    document.head.querySelector('meta[property="og:image:width"]')?.remove();
    document.head.querySelector('meta[property="og:image:height"]')?.remove();
  }

  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  setMeta("name", "twitter:image", image);

  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (path) {
    const link = canonical ?? document.createElement("link");
    link.rel = "canonical";
    link.href = `${SITE_ORIGIN}${path}`;
    if (!canonical) document.head.append(link);
    setMeta("property", "og:url", link.href);
  } else {
    canonical?.remove();
    document.head.querySelector('meta[property="og:url"]')?.remove();
  }

  document.getElementById("page-structured-data")?.remove();
  if (structuredData) {
    const script = document.createElement("script");
    script.id = "page-structured-data";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(structuredData);
    document.head.append(script);
  }
}
