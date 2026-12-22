import { useState, type FormEvent } from "react";
import { FiCheck } from "react-icons/fi";
import api from "../api/axios";

const inputClass =
  "liquid-input w-full rounded-xl px-4 py-3 text-base text-ivory placeholder:text-ivory-faint focus:outline-none sm:text-sm";

const categories = [
  "AI Application Engineering",
  "Agentic Systems & Workflow Automation",
  "RAG & Knowledge Engineering",
  "LLM Infrastructure & Optimization",
  "MVP & Product Engineering",
  "Other",
];

interface FreelanceInquiryFormProps {
  selectedCategory?: string;
  selectionToken?: number;
}

export default function FreelanceInquiryForm({
  selectedCategory = "",
  selectionToken = 0,
}: FreelanceInquiryFormProps) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    category: selectedCategory,
    description: "",
    budget: "",
    timeline: "",
    technology: "",
    website: "",
  });
  const [prevToken, setPrevToken] = useState(selectionToken);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState("");

  if (selectionToken !== prevToken) {
    setPrevToken(selectionToken);
    if (selectedCategory) {
      setStatus("idle");
      setError("");
      setForm((current) => ({ ...current, category: selectedCategory }));
    }
  }

  const update = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (error) setError("");
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.website) return;

    const lastSent = Number(localStorage.getItem("lastInquiry") ?? 0);
    if (Date.now() - lastSent < 30_000) {
      setError("Please wait 30 seconds before sending another inquiry.");
      return;
    }

    setError("");
    setStatus("submitting");
    const scope = [
      form.description.trim(),
      form.budget && `Estimated budget: ${form.budget}`,
      form.timeline && `Expected timeline: ${form.timeline}`,
      form.technology && `Existing technology or infrastructure: ${form.technology}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      await api.post("freelance-inquire/", {
        name: form.name.trim(),
        email: form.email.trim(),
        company: form.company.trim(),
        engagement_type: form.category,
        scope: `[Project category: ${form.category}]\n\n${scope}`,
      });
      localStorage.setItem("lastInquiry", String(Date.now()));
      setStatus("success");
    } catch {
      setStatus("idle");
      setError("Your inquiry could not be sent. Please try again or reach out via the contact page.");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-vermilion/25 bg-vermilion/[0.06] p-8 text-center sm:p-10"
      >
        <div
          aria-hidden="true"
          className="liquid-icon-box mb-6 flex h-14 w-14 items-center justify-center rounded-full text-vermilion"
        >
          <FiCheck size={24} />
        </div>
        <h3 className="font-serif text-3xl italic font-normal text-ivory">
          Inquiry received
        </h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ivory-soft">
          Thanks for sharing the project context. I&apos;ll review your requirements and follow up by email, usually within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setForm({
              name: "",
              email: "",
              company: "",
              category: "",
              description: "",
              budget: "",
              timeline: "",
              technology: "",
              website: "",
            });
          }}
          className="mt-8 inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm text-ivory-soft transition-colors hover:border-vermilion/50 hover:text-ivory cursor-pointer"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 sm:grid-cols-2"
      aria-busy={status === "submitting"}
    >
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.website}
        onChange={(event) => update("website", event.target.value)}
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      <label className="block text-sm text-ivory-soft">
        <span className="mb-2 block text-xs font-mono uppercase tracking-[0.14em] text-ivory-muted">
          Name <span className="text-vermilion" aria-hidden="true">*</span>
        </span>
        <input
          required
          autoComplete="name"
          maxLength={255}
          placeholder="Your name"
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block text-sm text-ivory-soft">
        <span className="mb-2 block text-xs font-mono uppercase tracking-[0.14em] text-ivory-muted">
          Email <span className="text-vermilion" aria-hidden="true">*</span>
        </span>
        <input
          required
          type="email"
          autoComplete="email"
          maxLength={254}
          placeholder="you@company.com"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block text-sm text-ivory-soft">
        <span className="mb-2 block text-xs font-mono uppercase tracking-[0.14em] text-ivory-muted">
          Company or project <span className="normal-case tracking-normal text-ivory-faint">(optional)</span>
        </span>
        <input
          autoComplete="organization"
          maxLength={255}
          placeholder="Company or product name"
          value={form.company}
          onChange={(event) => update("company", event.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block text-sm text-ivory-soft">
        <span className="mb-2 block text-xs font-mono uppercase tracking-[0.14em] text-ivory-muted">
          Focus area <span className="text-vermilion" aria-hidden="true">*</span>
        </span>
        <select
          required
          value={form.category}
          onChange={(event) => update("category", event.target.value)}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="" disabled className="bg-[#0d0d0d]">
            Select a focus area
          </option>
          {categories.map((category) => (
            <option key={category} value={category} className="bg-[#0d0d0d] text-ivory">
              {category}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm text-ivory-soft sm:col-span-2">
        <span className="mb-2 block text-xs font-mono uppercase tracking-[0.14em] text-ivory-muted">
          Project details <span className="text-vermilion" aria-hidden="true">*</span>
        </span>
        <textarea
          required
          minLength={10}
          maxLength={3500}
          rows={5}
          placeholder="What are you looking to build, automate, or improve? Include key goals and any constraints."
          value={form.description}
          onChange={(event) => update("description", event.target.value)}
          className={`${inputClass} resize-y`}
        />
      </label>
      <label className="block text-sm text-ivory-soft">
        <span className="mb-2 block text-xs font-mono uppercase tracking-[0.14em] text-ivory-muted">
          Estimated budget <span className="normal-case tracking-normal text-ivory-faint">(optional)</span>
        </span>
        <input
          maxLength={100}
          placeholder="Range or to be discussed"
          value={form.budget}
          onChange={(event) => update("budget", event.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block text-sm text-ivory-soft">
        <span className="mb-2 block text-xs font-mono uppercase tracking-[0.14em] text-ivory-muted">
          Expected timeline <span className="normal-case tracking-normal text-ivory-faint">(optional)</span>
        </span>
        <input
          maxLength={100}
          placeholder="e.g. next 4–6 weeks"
          value={form.timeline}
          onChange={(event) => update("timeline", event.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block text-sm text-ivory-soft sm:col-span-2">
        <span className="mb-2 block text-xs font-mono uppercase tracking-[0.14em] text-ivory-muted">
          Existing stack or infrastructure <span className="normal-case tracking-normal text-ivory-faint">(optional)</span>
        </span>
        <input
          maxLength={500}
          placeholder="Current languages, APIs, hosting, or data sources"
          value={form.technology}
          onChange={(event) => update("technology", event.target.value)}
          className={inputClass}
        />
      </label>
      <div className="pt-2 sm:col-span-2">
        <button
          disabled={status === "submitting"}
          type="submit"
          className="liquid-pill-btn liquid-pill-primary inline-flex min-h-12 w-full items-center justify-center rounded-full px-8 text-sm font-medium text-ivory transition-colors disabled:cursor-wait disabled:opacity-60 cursor-pointer sm:w-auto"
        >
          {status === "submitting" ? "Sending inquiry..." : "Send project inquiry"}
        </button>
        {error && (
          <p role="alert" className="mt-3 text-sm text-vermilion">
            {error}
          </p>
        )}
        <p className="mt-4 text-xs leading-relaxed text-ivory-faint">
          Details are used only to respond to this inquiry. Please avoid sharing credentials or sensitive personal data.
        </p>
      </div>
    </form>
  );
}
