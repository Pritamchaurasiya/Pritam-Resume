"use client";

import { notifyOwner } from "@/lib/notifyOwner";
import { useHydrated } from "../useHydrated";
import { usePrepareIntake } from "./usePrepareIntake";
import { Receipt } from "./Receipt";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Bookmark, Check, Copy, Mail, Send, Trash2 } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import {
  apiRequest,
  type ContactInquiryResponse,
  generateIdempotencyKey,
  isIntakeReceipt,
  useApiBaseUrl,
} from "@/lib/api";

interface SavedDraft {
  readonly id: string;
  readonly projectType: string;
  readonly timeline: string;
  readonly scopeSize: number;
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly savedAt: string;
}

const PROJECT_TYPES = [
  "Web Application",
  "Backend / API",
  "Collaboration / Internship",
  "UI / Portfolio Refactor",
  "Other",
] as const;

const TIMELINES = ["Flexible", "1–2 weeks", "2–4 weeks", "ASAP"] as const;

const DRAFTS_STORAGE_KEY = "pritam_contact_drafts_v1";
const DRAFTS_CHANGE_EVENT = "pritam-contact-drafts";

let cachedDraftsRaw: string | null = null;
const EMPTY_DRAFTS: readonly SavedDraft[] = [];
let cachedDraftsList: readonly SavedDraft[] = EMPTY_DRAFTS;

function readSavedDrafts(): readonly SavedDraft[] {
  if (typeof window === "undefined") return EMPTY_DRAFTS;
  try {
    const raw = window.localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (raw === cachedDraftsRaw) return cachedDraftsList;
    if (!raw) {
      cachedDraftsRaw = null;
      cachedDraftsList = EMPTY_DRAFTS;
      return EMPTY_DRAFTS;
    }
    const parsed = JSON.parse(raw) as SavedDraft[];
    cachedDraftsRaw = raw;
    cachedDraftsList = Array.isArray(parsed) ? parsed.slice(0, 4) : EMPTY_DRAFTS;
    return cachedDraftsList;
  } catch {
    return EMPTY_DRAFTS;
  }
}

function writeSavedDrafts(next: readonly SavedDraft[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next.slice(0, 4)));
    window.dispatchEvent(new Event(DRAFTS_CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function ContactForm({ showScopeControls = false }: { showScopeControls?: boolean }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [projectType, setProjectType] = useState<string>(PROJECT_TYPES[0]);
  const [timeline, setTimeline] = useState<string>(TIMELINES[0]);
  const [scopeSize, setScopeSize] = useState(4);
  const [scopeExpanded, setScopeExpanded] = useState(showScopeControls);
  const [website, setWebsite] = useState("");
  const attempt = useRef<{ key: string; fingerprint: string } | null>(null);
  const prepareIntake = usePrepareIntake();
  const [submitting, setSubmitting] = useState(false);
  const lock = useRef(false);
  const [reference, setReference] = useState("");
  const [slow, setSlow] = useState(false);
  const success = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reference) {
      success.current?.focus({ preventScroll: true });
      success.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [reference]);
  const [error, setError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { playSound } = usePortfolioUI();
  const apiBase = useApiBaseUrl();
  const ready = useHydrated();

  const savedDrafts = useSyncExternalStore<readonly SavedDraft[]>(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener(DRAFTS_CHANGE_EVENT, onStoreChange);
      window.addEventListener("storage", onStoreChange);
      return () => {
        window.removeEventListener(DRAFTS_CHANGE_EVENT, onStoreChange);
        window.removeEventListener("storage", onStoreChange);
      };
    },
    readSavedDrafts,
    () => EMPTY_DRAFTS,
  );

  const validateFields = () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || cleanName.length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return null;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return null;
    }
    if (!cleanMessage || cleanMessage.length < 10) {
      setError("Please write a short message (at least 10 characters).");
      return null;
    }
    setError(null);
    return { cleanName, cleanEmail, cleanMessage };
  };

  const openMailtoDraft = (validated: { cleanName: string; cleanEmail: string; cleanMessage: string }) => {
    playSound("confirm");
    const { cleanName, cleanEmail, cleanMessage } = validated;
    const scopeLines = scopeExpanded
      ? `\nProject Type: ${projectType}\nTimeline: ${timeline}\nEstimated Modules/Pages: ${scopeSize}`
      : "";

    const subject = encodeURIComponent(
      scopeExpanded
        ? `[${projectType}] Inquiry from ${cleanName}`
        : `Portfolio Inquiry from ${cleanName}`,
    );
    const body = encodeURIComponent(
      `Name: ${cleanName}\nReply-To: ${cleanEmail}${scopeLines}\n\n${cleanMessage}`,
    );

    const mailtoUrl = `mailto:${portfolio.contact.email}?subject=${subject}&body=${body}`;
    setStatusNotice(
      `Opening your email client to compose a message to ${portfolio.contact.email}. If no mail app opens, copy the email address above.`,
    );
    window.open(mailtoUrl, "_blank");
  };

  const validateAndCompose = async (event: React.FormEvent) => {
    event.preventDefault();
    if (lock.current || reference) return;
    const validated = validateFields();
    if (!validated) return;

    if (apiBase) {
      setStatusNotice(null);
      if (navigator.onLine === false) {
        setError("You’re offline. Your message is still here. Reconnect and send again.");
        return;
      }
      lock.current = true;
      setSubmitting(true);
      const timer = window.setTimeout(() => setSlow(true), 4500);
      try {
        const fingerprint = JSON.stringify([validated, projectType, timeline, scopeSize, website]);
        if (attempt.current?.fingerprint !== fingerprint) {
          attempt.current = { key: generateIdempotencyKey("inquiry"), fingerprint };
        }
        const idempotencyKey = attempt.current.key;
        const submission = {
          name: validated.cleanName,
          email: validated.cleanEmail,
          message: validated.cleanMessage,
          project_type: projectType,
          timeline,
          scope_size: scopeSize,
          idempotency_key: idempotencyKey,
          mail_transport: "browser",
          website,
        };
        const res = await apiRequest<ContactInquiryResponse>("/api/v1/contact/inquiries/", {
          method: "POST",
          timeoutMs: 75_000,
          headers: { "X-Idempotency-Key": idempotencyKey },
          body: submission,
        });

        const id = res.ok ? res.data?.inquiry?.id : null;
        if (res.ok && isIntakeReceipt(res.status, id)) {
          attempt.current = null;
          setReference(id);
          setName("");
          setEmail("");
          setMessage("");
          void notifyOwner(res.data.delivery_ticket, id, submission);
          playSound("confirm");
          return;
        }
        if (!res.ok && res.status >= 400 && res.status < 500) {
          setError(res.status === 429 ? "Please wait before trying again, or compose an email below." : res.error);
          return;
        }
        setError("I couldn’t confirm your message was saved. Retry with the same details or compose an email below.");
        return;
      } finally {
        window.clearTimeout(timer);
        lock.current = false;
        setSubmitting(false);
        setSlow(false);
      }
    }

    openMailtoDraft(validated);
  };

  const handleSaveDraftLocally = () => {
    const validated = validateFields();
    if (!validated) return;
    const draft: SavedDraft = {
      id: `draft-${Date.now()}`,
      projectType,
      timeline,
      scopeSize,
      name: validated.cleanName,
      email: validated.cleanEmail,
      message: validated.cleanMessage,
      savedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    if (!writeSavedDrafts([draft, ...savedDrafts])) {
      setStatusNotice(null);
      setError("Browser storage is unavailable. Copy your message before leaving this page.");
      return;
    }
    playSound("confirm");
    setStatusNotice(
      "Draft saved locally in your browser's storage. Click 'Compose email draft' whenever you're ready to send.",
    );
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.contact.email);
      playSound("confirm");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Clipboard API is not available. Copy the email address manually.");
      setCopied(false);
    }
  };

  return (
    <form onInputCapture={prepareIntake} onSubmit={validateAndCompose} noValidate className="editorial-card space-y-5 p-6 sm:p-8">
      {reference ? (
        <div ref={success} tabIndex={-1} className="scroll-mt-24 space-y-4 outline-none">
          <p role="status" className="sr-only">Message received. Ref #{reference.slice(0,8)}</p>
          <Receipt reference={reference}/>
          <button type="button" className="min-h-11 text-sm underline underline-offset-4" onClick={() => {
            setReference("");
            requestAnimationFrame(() => document.getElementById("contact-name")?.focus());
          }}>Write another message</button>
        </div>
      ) : (
      <>
      <noscript>
        <p>
          The form needs JavaScript.{" "}
          <a className="underline" href={`mailto:${portfolio.contact.email}`}>Email Pritam directly</a>
        </p>
      </noscript>
      <fieldset className="min-w-0 space-y-5" disabled={!ready || submitting} aria-busy={!ready || submitting}>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
        <div>
          <p className="section-eyebrow">
            {apiBase ? "Send a message" : "Draft an email"}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {apiBase
              ? "Your message is saved in my private inbox. FormSubmit also sends a copy to my email. Please leave out passwords and payment details."
              : "Review and send the draft in your email app."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!showScopeControls && (
            <button
              type="button"
              onClick={() => setScopeExpanded((prev) => !prev)}
              aria-expanded={scopeExpanded}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              {scopeExpanded ? "Hide scope options" : "+ Project scope"}
            </button>
          )}
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--text)] transition hover:border-[var(--accent)]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Copied email" : portfolio.contact.email}</span>
          </button>
        </div>
      </div>

      {scopeExpanded && (
        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              Topic / Project Type
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PROJECT_TYPES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setProjectType(item)}
                  aria-pressed={projectType === item}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    projectType === item
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                Timeline
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TIMELINES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTimeline(item)}
                    aria-pressed={timeline === item}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      timeline === item
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)]"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-scope-slider"
                className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Estimated Modules / Pages: <strong className="text-[var(--text)]">{scopeSize}</strong>
              </label>
              <input
                id="contact-scope-slider"
                type="range"
                min={1}
                max={16}
                value={scopeSize}
                onChange={(e) => setScopeSize(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]"
          >
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={4}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about your idea, collaboration, or project..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      {scopeExpanded && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">
          <strong className="text-[var(--text)]">Live summary:</strong> {projectType} · Timeline:{" "}
          {timeline} · Scope: {scopeSize} unit(s)
          {name.trim() ? ` · ${name.trim()}` : ""}
        </div>
      )}

      {submitting && (
        <p role="status" className="rounded-xl bg-[var(--bg)] px-4 py-3 text-sm">
          {slow ? "Still waiting for a reference. Your message is here. Please keep this page open." : "Saving your message…"}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--text)]"
        >
          {error}
        </p>
      )}

      {statusNotice && (
        <p
          role="status"
          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]"
        >
          {statusNotice}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "Saving…" : apiBase ? "Send inquiry" : "Compose email draft"}</span>
        </button>

        {apiBase && (
          <button
            type="button"
            onClick={() => {
              const validated = validateFields();
              if (validated) openMailtoDraft(validated);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
          >
            <Mail className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            <span>Compose email draft</span>
          </button>
        )}

        {scopeExpanded && (
          <button
            type="button"
            onClick={handleSaveDraftLocally}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
          >
            <Bookmark className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Save draft locally</span>
          </button>
        )}

        <a
          href={`mailto:${portfolio.contact.email}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
        >
          <Mail className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
          <span>Email Pritam</span>
        </a>
      </div>

      {showScopeControls && savedDrafts.length > 0 && (
        <div className="border-t border-[var(--border)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Saved Browser Drafts ({savedDrafts.length})
            </p>
            <button
              type="button"
              onClick={() => {
                if (!writeSavedDrafts([])) setError("Could not clear drafts. Check your browser storage.");
                else setStatusNotice("Saved drafts cleared.");
              }}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent)]"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span>Clear drafts</span>
            </button>
          </div>
          <ul className="mt-2 space-y-1.5">
            {savedDrafts.map((draft) => (
              <li
                key={draft.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              >
                <button type="button" className="min-h-11 min-w-0 truncate text-left font-medium text-[var(--text)] underline underline-offset-4"
                  onClick={() => {
                    if ((name || email || message) && !window.confirm("Replace the current text with this saved draft?")) return;
                    setProjectType(draft.projectType);
                    setTimeline(draft.timeline);
                    setScopeSize(draft.scopeSize);
                    setName(draft.name);
                    setEmail(draft.email);
                    setMessage(draft.message);
                    setError(null);
                    setStatusNotice("Draft restored. Review it before sending.");
                    document.getElementById("contact-message")?.focus();
                  }}>
                  Open · [{draft.projectType}] {draft.name} ({draft.timeline})
                </button>
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {draft.savedAt}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      </fieldset>
      </>
      )}
    </form>
  );
}
