"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AssistantLanguage } from "@/data/assistant";

export function selectVoice(voices: SpeechSynthesisVoice[], locale: string) {
  const language = locale.split("-")[0];
  const score = (voice: SpeechSynthesisVoice) => {
    const tag = voice.lang.replace("_", "-").toLowerCase();
    if (tag.split("-")[0] !== language) return -1;
    return (
      (tag === locale.toLowerCase() ? 8 : 0) +
      (voice.localService ? 4 : 0) +
      (/natural|premium|enhanced/i.test(voice.name) ? 2 : 0) +
      Number(voice.default)
    );
  };
  return voices
    .filter((v) => score(v) >= 0)
    .sort((a, b) => score(b) - score(a))[0];
}

// Speech synthesis is shared across the document. A guide reply and a letter
// should never queue behind one another or cancel someone else's new utterance.
let activeStop: (() => void) | null = null;
export function stopNarration() {
  activeStop?.();
}

export function useNarration() {
  const [current, setCurrent] = useState<number | null>(null);
  const [problem, setProblem] = useState("");
  const [speed, setSpeed] = useState(1);
  const rate = useRef(1);
  const session = useRef(0);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(function stopReading() {
    session.current++;
    utterance.current = null;
    setCurrent(null);
    if (activeStop === stopReading) {
      activeStop = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    // Some browsers prepare their voice list asynchronously on the first call.
    window.speechSynthesis?.getVoices?.();
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, [stop]);

  const read = useCallback(
    (passages: string[], language: AssistantLanguage, start = 0) => {
      stopNarration();
      setProblem("");
      const engine = window.speechSynthesis;
      const hi = language === "hi";
      const unavailable = hi
        ? "आवाज़ उपलब्ध नहीं है। आप नीचे पढ़ सकते हैं।"
        : "Audio isn’t available here. You can still read the text.";
      if (!engine || !window.SpeechSynthesisUtterance) {
        setProblem(unavailable);
        return;
      }
      activeStop = stop;
      const id = ++session.current;
      const locale = hi ? "hi-IN" : "en-IN";
      const sentences = passages.flatMap((passage, index) =>
        index < start
          ? []
          : passage
              .split(/(?<=[.!?।])\s+/u)
              .filter(Boolean)
              .map((text) => ({ index, text })),
      );

      function next(position: number) {
        if (session.current !== id) return;
        const line = sentences[position];
        if (!line) {
          stop();
          return;
        }
        const fail = () => {
          if (session.current !== id) return;
          stop();
          setProblem(unavailable);
        };
        try {
          const segment = new SpeechSynthesisUtterance(line.text);
          const voice = selectVoice(engine.getVoices(), locale);
          if (voice) segment.voice = voice;
          segment.lang = voice?.lang || locale;
          segment.rate = 0.97 * rate.current;
          segment.onend = () => next(position + 1);
          segment.onerror = fail;
          utterance.current = segment;
          setCurrent(line.index);
          engine.speak(segment);
        } catch {
          fail();
        }
      }
      next(0);
    },
    [stop],
  );

  function changeSpeed(value: number) {
    rate.current = value;
    setSpeed(value);
  }
  return { current, read, stop, speed, changeSpeed, problem };
}
