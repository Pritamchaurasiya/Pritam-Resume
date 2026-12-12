"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  getAssistantReply,
  suggestedQuestions,
  type AssistantLanguage,
  type AssistantReply,
} from "@/data/assistant";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { apiRequest, type AssistantApiResponse, isBackendEnabled } from "@/lib/api";

interface ChatMessage {
  id: string;
  role: "user" | "guide";
  text: string;
  links?: AssistantReply["links"];
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function AssistantDrawerPanel() {
  const { setAssistantOpen, playSound } = usePortfolioUI();
  const { pauseScroll, resumeScroll } = useSmoothScroll();

  const [lang, setLang] = useState<AssistantLanguage>("en");
  const [input, setInput] = useState("");
  const [speakReplies, setSpeakReplies] = useState(false);
  const [micState, setMicState] = useState<"idle" | "listening" | "denied" | "unsupported">("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "guide",
      text: "Hi! I'm Portfolio Guide. Ask me in English or Hindi/Hinglish about Pritam, LearningHub, his documented stack, or how to contact him.",
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const idCounterRef = useRef(0);

  useEffect(() => {
    pauseScroll();
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      window.clearTimeout(timer);
      resumeScroll();
      recognitionRef.current?.stop();
    };
  }, [pauseScroll, resumeScroll]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const speakText = (text: string) => {
    if (!speakReplies || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "hi" ? "hi-IN" : "en-US";
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  };

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    playSound("tick");

    idCounterRef.current += 1;
    const seq = idCounterRef.current;

    if (!isBackendEnabled()) {
      const reply = getAssistantReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        { id: `u-${seq}`, role: "user", text: trimmed },
        { id: `g-${seq}`, role: "guide", text: reply.text, links: reply.links },
      ]);
      setInput("");
      speakText(reply.text);
      return;
    }

    setMessages((prev) => [...prev, { id: `u-${seq}`, role: "user", text: trimmed }]);
    setInput("");

    const res = await apiRequest<AssistantApiResponse>("/api/v1/assistant/ask/", {
      method: "POST",
      timeoutMs: 2500,
      body: { query: trimmed, preferred_lang: lang },
    });

    const reply: AssistantReply = res.ok
      ? { text: res.data.text, links: res.data.links }
      : getAssistantReply(trimmed, lang);

    setMessages((prev) => [
      ...prev,
      { id: `g-${seq}`, role: "guide", text: reply.text, links: reply.links },
    ]);
    speakText(reply.text);
  };

  const startVoiceInput = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Ctor) {
      setMicState("unsupported");
      return;
    }

    if (micState === "listening") {
      recognitionRef.current?.stop();
      setMicState("idle");
      return;
    }

    const recognition = new Ctor();
    recognition.lang = lang === "hi" ? "en-IN" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript ?? "";
      if (spoken.trim()) {
        askQuestion(spoken);
      }
      setMicState("idle");
    };
    recognition.onerror = (event) => {
      setMicState(event.error === "not-allowed" ? "denied" : "idle");
    };
    recognition.onend = () => {
      setMicState((prev) => (prev === "listening" ? "idle" : prev));
    };

    recognitionRef.current = recognition;
    setMicState("listening");
    recognition.start();
  };

  const starterChips = suggestedQuestions.map((item) => ({
    id: item.id,
    label: lang === "hi" ? item.labelHi : item.labelEn,
  }));

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Guide"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="no-print fixed inset-0 z-50 flex items-end justify-end bg-black/40 p-0 backdrop-blur-xs sm:p-5"
      onClick={() => setAssistantOpen(false)}
    >
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 360, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:h-[min(640px,88vh)] sm:max-w-md sm:rounded-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--text)]">Portfolio Guide</h2>
            </div>
            <p className="font-mono text-[10px] text-[var(--text-secondary)]">
              Local Q&amp;A · EN &amp; Hinglish · Grounded facts
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
              aria-label="Switch guide language between English and Hindi/Hinglish"
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              {lang === "en" ? "EN → HI" : "HI → EN"}
            </button>

            <button
              type="button"
              onClick={() => setSpeakReplies((prev) => !prev)}
              aria-pressed={speakReplies}
              aria-label={speakReplies ? "Disable spoken replies" : "Enable spoken replies"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] transition hover:text-[var(--text)]"
            >
              {speakReplies ? (
                <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setAssistantOpen(false)}
              aria-label="Close Portfolio Guide (Escape)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] transition hover:text-[var(--text)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[var(--accent)] text-white"
                    : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
                }`}
              >
                <p>{msg.text}</p>
                {msg.links && msg.links.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-2">
                    {msg.links.map((item) =>
                      item.external ? (
                        <a
                          key={item.href}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setAssistantOpen(false)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--accent)] hover:border-[var(--accent)]"
                        >
                          <span>{item.label}</span>
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={listEndRef} />
        </div>

        <div className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-2.5">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {starterChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => askQuestion(chip.label)}
                className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
              >
                {chip.label}
              </button>
            ))}
          </div>
          {micState === "denied" && (
            <p className="mt-1 text-[11px] text-[var(--accent)]">
              Microphone access was denied. Please type your question below.
            </p>
          )}
          {micState === "unsupported" && (
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Speech recognition is unavailable in this browser.
            </p>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            askQuestion(input);
          }}
          className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2.5"
        >
          <button
            type="button"
            onClick={startVoiceInput}
            aria-label={micState === "listening" ? "Stop listening" : "Start voice input"}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
              micState === "listening"
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text)]"
            }`}
          >
            {micState === "listening" ? (
              <MicOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Mic className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === "hi"
                ? "Pritam ya LearningHub ke baare me puchhein..."
                : "Ask about Pritam, LearningHub, or contact..."
            }
            aria-label="Ask Portfolio Guide"
            className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:outline-none"
          />

          <button
            type="submit"
            aria-label="Send message"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white transition hover:bg-[var(--accent-hover)]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export function AIAssistantDrawer() {
  const { assistantOpen, setAssistantOpen } = usePortfolioUI();

  return (
    <>
      {!assistantOpen && (
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          aria-label="Talk to Guide (Press N)"
          className="no-print fixed right-4 bottom-4 z-30 inline-flex sm:hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--dark-surface)] px-4 py-2.5 text-xs font-medium text-[var(--dark-text)] shadow-lg transition hover:border-[var(--accent)] sm:right-6 sm:bottom-6"
        >
          <MessageSquare className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span className="sr-only">Talk to Guide</span>
          <kbd className="hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
            N
          </kbd>
        </button>
      )}

      <AnimatePresence>
        {assistantOpen && <AssistantDrawerPanel key="guide-drawer" />}
      </AnimatePresence>
    </>
  );
}
