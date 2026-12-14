"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AssistantLanguage } from "@/data/assistant";
import { stopNarration } from "./useNarration";

type Result = ArrayLike<{ transcript: string }> & { isFinal: boolean };
interface Recognition {
  lang: string;
  interimResults: boolean;
  start(): void;
  abort(): void;
  stop(): void;
  onresult: (event: { results: ArrayLike<Result> }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
}
type Constructor = new () => Recognition;

const labels = {
  idle: ["", ""],
  listening: [
    "Listening… Tap the mic to finish.",
    "सुन रहा हूँ… रोकने के लिए माइक दबाएँ।",
  ],
  review: ["Check your words, then tap Send.", "मैसेज जाँचें, फिर भेजें।"],
  denied: [
    "Allow microphone access or type below.",
    "माइक की अनुमति दें या नीचे लिखें।",
  ],
  unavailable: [
    "Voice input isn’t available here. Type below.",
    "माइक उपलब्ध नहीं है। नीचे लिखें।",
  ],
  retry: [
    "I didn’t catch that. Try again or type below.",
    "सुनाई नहीं दिया। दोबारा बोलें या लिखें।",
  ],
  network: [
    "Voice connection failed. Type or try again.",
    "कनेक्शन नहीं हुआ। लिखें या फिर से बोलें।",
  ],
} as const;
type State = keyof typeof labels;

export function useDictation(
  lang: AssistantLanguage,
  draft: string,
  update: (text: string) => void,
) {
  const [state, setState] = useState<State>("idle");
  const mic = useRef<Recognition | null>(null);

  const cancel = useCallback(() => {
    const active = mic.current;
    mic.current = null;
    setState("idle");
    if (active) {
      try {
        active.abort();
      } catch {
        /* Some engines already ended. */
      }
    }
  }, []);

  useEffect(() => {
    window.addEventListener("pagehide", cancel);
    return () => {
      window.removeEventListener("pagehide", cancel);
      cancel();
    };
  }, [cancel]);

  function toggle() {
    if (mic.current) {
      try {
        mic.current.stop();
      } catch {
        cancel();
      }
      return;
    }
    stopNarration();
    const browser = window as Window & {
      SpeechRecognition?: Constructor;
      webkitSpeechRecognition?: Constructor;
    };
    const Ctor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Ctor) {
      setState("unavailable");
      return;
    }
    try {
      const recognizer = new Ctor();
      mic.current = recognizer;
      recognizer.lang = lang === "hi" ? "hi-IN" : "en-IN";
      recognizer.interimResults = true;
      let transcript = "";
      const finish = (result: State) => {
        if (mic.current !== recognizer) return;
        mic.current = null;
        setState(result);
      };
      recognizer.onresult = (event) => {
        if (mic.current !== recognizer) return;
        transcript = Array.from(event.results, (result) =>
          result[0]?.transcript?.trim(),
        )
          .filter(Boolean)
          .join(" ");
        update(
          [draft.trimEnd(), transcript].filter(Boolean).join(" ").slice(0, 500),
        );
      };
      recognizer.onerror = ({ error }) =>
        finish(
          error === "not-allowed" || error === "service-not-allowed"
            ? "denied"
            : error === "network"
              ? "network"
              : error === "no-speech"
                ? "retry"
                : "unavailable",
        );
      recognizer.onend = () => finish(transcript ? "review" : "retry");
      setState("listening");
      recognizer.start();
    } catch {
      cancel();
      setState("unavailable");
    }
  }
  return {
    toggle,
    cancel,
    listening: state === "listening",
    label: labels[state][lang === "hi" ? 1 : 0],
  };
}
