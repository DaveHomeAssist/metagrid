"use client";

import { type FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Section, SectionLabel, SectionTitle } from "@/components/Section";
import FadeIn from "@/components/FadeIn";
import {
  EMPTY_CONTACT_SNAPSHOT,
  MEMORY_EVENT,
  type InquiryType,
  clearDraft,
  contactSnapshot,
  refreshContactSnapshot,
  saveDraft,
} from "@/lib/intent";

type ContactInquiryType = InquiryType;

interface ContactFormValues {
  name: string;
  email: string;
  type: ContactInquiryType;
  message: string;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
}

type ContactSubmitStatus = "idle" | "submitting" | "success" | "error";

const INITIAL_CONTACT_FORM_VALUES: ContactFormValues = {
  name: "",
  email: "",
  type: "investor",
  message: "",
};

const CONTACT_INQUIRY_OPTIONS: ReadonlyArray<{
  value: ContactInquiryType;
  label: string;
}> = [
  { value: "investor", label: "Investor / Strategic Partner" },
  { value: "researcher", label: "Researcher / Advisor" },
  { value: "press", label: "Press / Media" },
  { value: "other", label: "Other" },
];

const CONTACT_INQUIRY_SUMMARIES: ReadonlyArray<{
  value: ContactInquiryType;
  label: string;
  desc: string;
}> = [
  { value: "investor", label: "Investors & Strategic Partners", desc: "Discuss the research plan or ask about a partnership." },
  { value: "researcher", label: "Researchers & Advisors", desc: "Suggest a test or propose a collaboration." },
  { value: "press", label: "Press & Media", desc: "Ask a question for a story." },
];

/** Prompts for what each kind of inquiry usually needs. Hints only; nothing is typed for the visitor. */
const CONTACT_MESSAGE_PLACEHOLDERS: Record<ContactInquiryType, string> = {
  investor: "Your firm or fund, typical check size, and what you'd like to discuss.",
  researcher: "Your field, your institution, and where you could help.",
  press: "Your outlet, the story angle, and your deadline.",
  other: "Tell us briefly what you're interested in...",
};

const AUDIENCE_LABELS: Record<"investor" | "researcher", string> = {
  investor: "Investor / Strategic Partner",
  researcher: "Researcher / Advisor",
};

const DRAFT_SAVE_DELAY_MS = 400;

function subscribeToMemory(onChange: () => void) {
  window.addEventListener(MEMORY_EVENT, onChange);
  return () => window.removeEventListener(MEMORY_EVENT, onChange);
}

const serverContactSnapshot = () => EMPTY_CONTACT_SNAPSHOT;

function listPages(pages: string[]): string {
  return pages.length > 1 ? `${pages.slice(0, -1).join(", ")} and ${pages[pages.length - 1]}` : pages[0] ?? "";
}

const CONTACT_FORMSPREE_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID;

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const nextErrors: ContactFormErrors = {};

  if (!values.name.trim()) {
    nextErrors.name = "Name is required.";
  }

  if (!values.email.trim()) {
    nextErrors.email = "Email is required.";
  } else if (!isValidEmail(values.email)) {
    nextErrors.email = "Please enter a valid email address.";
  }

  return nextErrors;
}

function getFormspreeEndpoint(formspreeId: string | undefined): string | null {
  const normalizedId = formspreeId?.trim();
  return normalizedId && /^[A-Za-z0-9_-]{4,64}$/.test(normalizedId)
    ? `https://formspree.io/f/${normalizedId}`
    : null;
}

export default function ContactForm() {
  const [identity, setIdentity] = useState({
    name: INITIAL_CONTACT_FORM_VALUES.name,
    email: INITIAL_CONTACT_FORM_VALUES.email,
  });
  // null means "not chosen on this visit": fall back to the saved draft, then the
  // reading-based suggestion, then the default. The visitor's choice always wins.
  const [typeChoice, setTypeChoice] = useState<ContactInquiryType | null>(null);
  const [messageChoice, setMessageChoice] = useState<string | null>(null);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<ContactSubmitStatus>("idle");

  // Held for the whole visit (see src/lib/intent.ts); the static HTML renders the empty snapshot.
  const memory = useSyncExternalStore(subscribeToMemory, contactSnapshot, serverContactSnapshot);
  const { draft, suggestion } = memory;
  const form: ContactFormValues = {
    ...identity,
    type: typeChoice ?? draft?.type ?? suggestion?.audience ?? INITIAL_CONTACT_FORM_VALUES.type,
    message: messageChoice ?? draft?.message ?? INITIAL_CONTACT_FORM_VALUES.message,
  };
  const draftRestored = !!draft && messageChoice === null && typeChoice === null;
  const typeSuggested = !draft && !!suggestion && typeChoice === null;

  const saveTimer = useRef<number | undefined>(undefined);
  const pendingDraft = useRef<{ type: ContactInquiryType; message: string } | null>(null);

  useEffect(() => {
    const timer = saveTimer;
    const pending = pendingDraft;
    return () => {
      window.clearTimeout(timer.current);
      if (pending.current) saveDraft(pending.current.type, pending.current.message);
    };
  }, []);

  const scheduleDraftSave = (type: ContactInquiryType, message: string) => {
    pendingDraft.current = { type, message };
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      if (pendingDraft.current) saveDraft(pendingDraft.current.type, pendingDraft.current.message);
      pendingDraft.current = null;
    }, DRAFT_SAVE_DELAY_MS);
  };

  const forgetDraft = () => {
    window.clearTimeout(saveTimer.current);
    pendingDraft.current = null;
    clearDraft();
    refreshContactSnapshot();
    window.dispatchEvent(new Event(MEMORY_EVENT));
    setTypeChoice(null);
    setMessageChoice(null);
  };

  const updateField = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K]
  ) => {
    if (field === "type") {
      setTypeChoice(value as ContactInquiryType);
      scheduleDraftSave(value as ContactInquiryType, form.message);
    } else if (field === "message") {
      setMessageChoice(value as string);
      scheduleDraftSave(form.type, value as string);
    } else {
      setIdentity((current) => ({ ...current, [field]: value }));
    }
    if (submitStatus === "error") setSubmitStatus("idle");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedForm: ContactFormValues = {
      name: form.name.trim(),
      email: form.email.trim(),
      type: form.type,
      message: form.message.trim(),
    };

    const nextErrors = validateContactForm(normalizedForm);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSubmitStatus("idle");
      return;
    }

    setSubmitStatus("submitting");

    const formspreeEndpoint = getFormspreeEndpoint(CONTACT_FORMSPREE_ID);
    if (!formspreeEndpoint) {
      console.error("NEXT_PUBLIC_FORMSPREE_ID is not set");
      setSubmitStatus("error");
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);

    try {
      const response = await fetch(formspreeEndpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(normalizedForm),
        signal: controller.signal,
      });

      if (response.ok) {
        setSubmitStatus("success");
        forgetDraft();
        setIdentity({ name: INITIAL_CONTACT_FORM_VALUES.name, email: INITIAL_CONTACT_FORM_VALUES.email });
        setErrors({});
      } else {
        setSubmitStatus("error");
      }
    } catch {
      setSubmitStatus("error");
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const formAvailable = getFormspreeEndpoint(CONTACT_FORMSPREE_ID) !== null;

  const inputClass =
    "font-[var(--font-body)] text-sm p-3 bg-[#12151c] border border-[#1f2533] rounded-md text-[#e8eaf0] w-full outline-none focus:border-[#00d4aa] transition-colors";

  return (
    <Section>
      <FadeIn>
        <SectionLabel text="Contact / Concept stage" />
        <SectionTitle level={1}>Contact <em>the team.</em></SectionTitle>
      </FadeIn>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-10">
        <FadeIn delay={0.1}>
          <p className="font-[var(--font-body)] text-base text-[#8892a4] leading-relaxed mb-8">
            Whether you&apos;re an investor, researcher, strategic partner, or
            journalist — we&apos;d like to hear from you.
          </p>
          <div role="group" aria-label="Who are you? Choosing one sets the inquiry type">
            {CONTACT_INQUIRY_SUMMARIES.map((summary, i) => {
              const selected = form.type === summary.value;
              return (
                <button
                  key={summary.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateField("type", summary.value)}
                  className={`block w-full text-left py-4 pl-3 -ml-3 pr-2 border-l-2 rounded-r-md cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d4aa] ${
                    i < 2 ? "border-b border-b-[#1f2533]" : ""
                  } ${selected ? "border-l-[#00d4aa] bg-[#00d4aa0d]" : "border-l-transparent hover:bg-[#12151c]"}`}
                >
                  <span className="block font-[var(--font-display)] text-[15px] font-semibold text-white mb-1">
                    {summary.label}
                  </span>
                  <span className="block font-[var(--font-body)] text-[13px] text-[#8892a4] leading-relaxed">
                    {summary.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </FadeIn>
        <FadeIn delay={0.2}>
          <form
            onSubmit={handleSubmit}
            className="bg-[#12151c] rounded-lg border border-[#1f2533] p-8 flex flex-col gap-4"
          >
            <div>
              <label htmlFor="contact-name" className="block text-sm mb-2">Your name</label>
              <input
                id="contact-name"
                placeholder="Your name"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                className={inputClass}
                autoComplete="name"
                maxLength={200}
                required
                aria-required="true"
                aria-describedby={errors.name ? "name-error" : undefined}
                aria-invalid={!!errors.name}
              />
              {errors.name && (
                <span id="name-error" role="alert" className="text-red-400 text-sm mt-1">
                  {errors.name}
                </span>
              )}
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-sm mb-2">Email address</label>
              <input
                id="contact-email"
                placeholder="Email address"
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                className={inputClass}
                autoComplete="email"
                maxLength={320}
                required
                aria-required="true"
                aria-describedby={errors.email ? "email-error" : undefined}
                aria-invalid={!!errors.email}
              />
              {errors.email && (
                <span id="email-error" role="alert" className="text-red-400 text-sm mt-1">
                  {errors.email}
                </span>
              )}
            </div>
            <div>
              <label htmlFor="contact-type" className="block text-sm mb-2">Inquiry type</label>
              <select
                id="contact-type"
                aria-describedby={typeSuggested || draftRestored ? "contact-memory-note" : undefined}
                value={form.type}
                onChange={(event) => updateField("type", event.target.value as ContactInquiryType)}
                className={`${inputClass} cursor-pointer`}
              >
                {CONTACT_INQUIRY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p
                id="contact-memory-note"
                aria-live="polite"
                className="font-[var(--font-body)] text-[12px] text-[#8892a4] leading-relaxed mt-2 empty:hidden"
              >
                {typeSuggested && suggestion
                  ? `Pre-selected ${AUDIENCE_LABELS[suggestion.audience]} because you spent the most time on ${listPages(suggestion.pages)}. Change it anytime.`
                  : draftRestored
                    ? "Restored your unsent message from this device."
                    : ""}
                {draftRestored && (
                  <>
                    {" "}
                    <button
                      type="button"
                      onClick={forgetDraft}
                      className="underline underline-offset-2 text-[#e8eaf0] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d4aa] rounded-sm"
                    >
                      Discard it
                    </button>
                  </>
                )}
              </p>
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-sm mb-2">Message</label>
              <textarea
                id="contact-message"
                placeholder={CONTACT_MESSAGE_PLACEHOLDERS[form.type]}
                rows={4}
                value={form.message}
                onChange={(event) => updateField("message", event.target.value)}
                className={`${inputClass} resize-y`}
                maxLength={5000}
                aria-describedby="contact-message-note"
              />
              <p id="contact-message-note" className="font-[var(--font-body)] text-[12px] text-[#8892a4] mt-1.5">
                Your name and email are never saved. While on-device memory is on (see the footer), an unsent message stays in this browser until you send it.
              </p>
            </div>
            <button
              type="submit"
              disabled={submitStatus === "submitting" || !formAvailable}
              className="w-full py-3 text-sm font-semibold bg-[#00d4aa] text-[#0a0c10] rounded-md hover:brightness-110 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {!formAvailable
                ? "Contact form unavailable"
                : submitStatus === "submitting"
                  ? "Sending..."
                  : "Send Request"}
            </button>
            <div aria-live="polite" className="mt-4">
              {!formAvailable && (
                <p className="text-amber-300">
                  The contact form is temporarily unavailable. Please check back shortly.
                </p>
              )}
              {submitStatus === "success" && <p className="text-[#00d4aa]">Message sent. We&apos;ll be in touch.</p>}
              {submitStatus === "error" && <p className="text-red-400">We couldn&apos;t send your message. Please try again later.</p>}
            </div>
          </form>
        </FadeIn>
      </div>
    </Section>
  );
}
