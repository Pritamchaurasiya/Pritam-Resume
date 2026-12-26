"use client";

import Link from "next/link";
import Image from "next/image";
import { useMotionPreference } from "./motion/useMotionPreference";
import { useEffect, useRef, useState } from "react";
import { MotionFeatures } from "./motion/MotionFeatures";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import {
  ArrowUpRight,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  detectQueryLanguage,
  getAssistantReply,
  projectEnquiry,
  suggestedQuestions,
  type AssistantLanguage,
  type AssistantReply,
} from "@/data/assistant";
import { usePortfolioUI } from "@/components/providers/PortfolioProviders";
import { useDictation } from "./voice/useDictation";
import { stopNarration, useNarration } from "./voice/useNarration";
import { useDialogFocus } from "./useDialogFocus";
import {
  apiRequest,
  type AssistantApiResponse,
  isBackendEnabled,
} from "@/lib/api";

interface ChatMessage {
  id: string;
  role: "user" | "guide";
  text: string;
  links?: AssistantReply["links"];
}

function AssistantDrawerPanel() {
  const reduceMotion = useMotionPreference();
  const { setAssistantOpen, playSound } = usePortfolioUI();
  const dialogRef = useDialogFocus(() => setAssistantOpen(false));

  const [lang, setLang] = useState<AssistantLanguage>("en");
  const [input, setInput] = useState("");
  const [speakReplies, setSpeakReplies] = useState(false);
  const mic = useDictation(lang, input, setInput);
  const voice = useNarration();
  const autoRead = useRef(false);
  const sequence = useRef(0);
  const hi = lang === "hi";
  const welcomeHi =
    "प्रीतम के प्रोजेक्ट, स्किल्स या रिज़्यूमे के बारे में पूछें। वेबसाइट बनवाने के लिए नीचे अपनी ज़रूरतें बताएँ।";
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "guide",
      text: "Hi! I'm Portfolio Guide. Ask me about Pritam’s projects, skills or résumé. Looking for a website? Start a project brief here.",
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stopNarration();
    return () => {
      autoRead.current = false;
    };
  }, []);

  function stopAudio() {
    sequence.current++;
    mic.cancel();
    voice.stop();
  }

  useEffect(() => {
    if (messages.length < 2) return;
    listEndRef.current?.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
      block: "nearest",
    });
  }, [messages, reduceMotion]);

  const readable = (text: string) =>
    text
      .replace(
        /[\w.+-]+@[\w.-]+\.\w+/g,
        /[ऀ-ॿ]/.test(text) ? "नीचे दिए गए पते" : "the address below",
      )
      .replaceAll("LearningHub", "Learning Hub")
      .replaceAll("/resume/", "résumé")
      .replaceAll("/feed.xml", "the RSS feed");

  const lastReply = [...messages].reverse().find(
    (message) => message.role === "guide" && !message.text.endsWith("…"),
  );
  const lastText =
    lastReply?.id === "welcome" && hi ? welcomeHi : lastReply?.text;

  function replay() {
    stopAudio();
    if (lastText)
      voice.read([readable(lastText)], /[ऀ-ॿ]/.test(lastText) ? "hi" : "en");
  }

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    playSound("tick");

    stopAudio();
    const seq = sequence.current;
    const language = detectQueryLanguage(trimmed, lang);
    const speakText = (text: string) => {
      if (seq === sequence.current && autoRead.current)
        voice.read([readable(text)], /[ऀ-ॿ]/.test(text) ? "hi" : "en");
    };

    const brief = projectEnquiry(trimmed, lang);
    // Keep Hindi speech and contact details local, including when the API sleeps.
    const local =
      language === "hi" ||
      /whats\s*app|[\w.-]+@|\d[\d\s-]{7,}|\bletter\b/i.test(trimmed);
    if (brief || local || !isBackendEnabled()) {
      const reply = brief ?? getAssistantReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        { id: `u-${seq}`, role: "user", text: trimmed },
        { id: `g-${seq}`, role: "guide", text: reply.text, links: reply.links },
      ]);
      speakText(reply.text);
      return;
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${seq}`, role: "user", text: trimmed },
      {
        id: `g-${seq}`,
        role: "guide",
        text: lang === "hi" ? "एक पल…" : "One moment…",
      },
    ]);

    const res = await apiRequest<AssistantApiResponse>(
      "/api/v1/assistant/ask/",
      {
        method: "POST",
        timeoutMs: 2500,
        body: { query: trimmed, preferred_lang: lang },
      },
    );

    const reply: AssistantReply = res.ok
      ? { text: res.data.text, links: res.data.links }
      : getAssistantReply(trimmed, lang);

    setMessages((prev) =>
      prev.map((message) =>
        message.id === `g-${seq}`
          ? { ...message, text: reply.text, links: reply.links }
          : message,
      ),
    );
    speakText(reply.text);
  };

  const starterChips = suggestedQuestions.map((item) => ({
    id: item.id,
    label: lang === "hi" ? item.labelHi : item.labelEn,
  }));

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      ref={dialogRef}
      aria-label="Portfolio Guide"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.18 }}
      className="no-print fixed inset-0 z-50 flex items-end justify-end bg-black/40 p-0 backdrop-blur-xs sm:p-5"
      onClick={() => {
        stopAudio();
        setAssistantOpen(false);
      }}
    >
      <m.div
        initial={reduceMotion ? false : { x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: reduceMotion ? 0 : "100%" }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 360, damping: 34 }
        }
        onClick={(e) => e.stopPropagation()}
        className="guide-panel flex h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:h-[min(640px,88vh)] sm:max-w-md sm:rounded-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3.5">
          <div>
            <div className="flex items-center gap-2">
              <Image
                alt=""
                width={28}
                height={28}
                src={process.env.NODE_ENV === "production" ? "/images/guide-64.webp" : "/images/guide-fox.webp"}
              />
              <h2 className="text-sm font-semibold text-[var(--text)]">
                Portfolio Guide
              </h2>
            </div>
            <p className="font-mono text-[10px] text-[var(--text-secondary)]">
              English · हिन्दी · Hinglish
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setLang(hi ? "en" : "hi");
              }}
              aria-label="Switch guide language between English and Hindi/Hinglish"
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              {lang === "en" ? "EN → HI" : "HI → EN"}
            </button>

            <button
              type="button"
              onClick={() => {
                autoRead.current = !speakReplies;
                setSpeakReplies(!speakReplies);
                if (speakReplies) stopAudio();
                else replay();
              }}
              aria-pressed={speakReplies}
              aria-label={
                speakReplies
                  ? "Disable spoken replies"
                  : "Enable spoken replies"
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] transition hover:text-[var(--text)]"
            >
              {speakReplies ? (
                <Volume2
                  className="h-3.5 w-3.5 text-[var(--accent)]"
                  aria-hidden="true"
                />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                stopAudio();
                setAssistantOpen(false);
              }}
              data-dialog-close=""
              aria-label="Close Portfolio Guide (Escape)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] transition hover:text-[var(--text)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="voice-strip">
          <button
            type="button"
            onClick={voice.current === null ? replay : stopAudio}
          >
            {voice.current === null ? (
              <Volume2 size={15} aria-hidden />
            ) : (
              <span aria-hidden className="sound-wave">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
            )}
            {voice.current !== null
              ? hi
                ? "रोकें"
                : "Stop audio"
              : messages.length === 1
                ? hi
                  ? "परिचय सुनें"
                  : "Listen to intro"
                : hi
                  ? "फिर सुनें"
                  : "Replay reply"}
          </button>
          <span>
            {speakReplies
              ? hi
                ? "जवाब सुनें · चालू"
                : "Auto-read on"
              : hi
                ? "हिन्दी"
                : "English"}
          </span>
          <button
            type="button"
            aria-label={"Reading speed " + voice.speed + "×"}
            onClick={() =>
              voice.changeSpeed(
                voice.speed === 1 ? 1.2 : voice.speed === 1.2 ? 0.85 : 1,
              )
            }
          >
            {voice.speed}×
          </button>
        </div>
        <div
          className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4"
        >
          <div role="log" aria-live="polite" className="space-y-3">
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
                  <p>
                    {msg.id === "welcome" && lang === "hi"
                      ? welcomeHi
                      : msg.text}
                  </p>
                  {msg.id === "welcome" && (
                    <Link
                      href={lang === "hi" ? "/request/?lang=hi" : "/request/"}
                      className="guide-brief"
                      onClick={() => {
                        stopAudio();
                        setAssistantOpen(false);
                      }}
                    >
                      {lang === "hi" ? "वेबसाइट बनवाएँ" : "Request a website"}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  )}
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
                            <ArrowUpRight
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          </a>
                        ) : (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => {
                              stopAudio();
                              setAssistantOpen(false);
                            }}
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
          </div>
          {messages.length === 1 && (
            <div className="guide-options">
              {starterChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => askQuestion(chip.label)}
                >
                  {chip.label}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
          <div ref={listEndRef} />
        </div>

        {(messages.length > 1 || mic.label || voice.problem) && (
          <div className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-2.5">
            {messages.length > 1 && (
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
            )}
            <p role="status" className="voice-feedback">
              {mic.listening && (
                <span className="sound-wave" aria-hidden>
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
              {mic.label || voice.problem}
            </p>
          </div>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            askQuestion(input);
            setInput("");
          }}
          className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2.5"
        >
          <button
            type="button"
            onClick={() => {
              sequence.current++;
              mic.toggle();
            }}
            aria-pressed={mic.listening}
            aria-label={mic.listening ? "Stop listening" : "Start voice input"}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
              mic.listening
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text)]"
            }`}
          >
            {mic.listening ? (
              <MicOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Mic className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <input
            ref={inputRef}
            type="text"
            value={input}
            maxLength={500}
            onChange={(e) => {
              mic.cancel();
              setInput(e.target.value);
            }}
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
      </m.div>
    </m.div>
  );
}

export function AIAssistantDrawer() {
  const { assistantOpen } = usePortfolioUI();
  return (
    <MotionFeatures>
      <AnimatePresence>
        {assistantOpen && <AssistantDrawerPanel key="guide-drawer" />}
      </AnimatePresence>
    </MotionFeatures>
  );
}
