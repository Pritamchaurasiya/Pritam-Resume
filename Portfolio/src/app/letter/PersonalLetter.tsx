"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Feather,
  RotateCcw,
  Square,
  Type,
} from "lucide-react";
import Link from "@/components/IntentLink";
import { ReplyLink } from "@/components/ReplyLink";
import { useNarration } from "@/components/voice/useNarration";
import { portfolio } from "@/data/portfolio";
import styles from "./letter.module.css";

const hindi = {
  eyebrow: "प्रीतम की चिट्ठी",
  headline: "शुरुआत एक सवाल से।",
  subtext: "जब हम साथ मिलकर आपकी वेबसाइट बनाएँगे, तो पहले दिन क्या करेंगे?",
  salutation: "नमस्ते,",
  paragraphs: [
    "मान लीजिए हम आपकी वेबसाइट के बारे में बात करने बैठे हैं। मेरा पहला सवाल होगा कि आपके पिछले ग्राहक को आप तक पहुँचने के लिए क्या करना पड़ा?",
    "मिसाल के लिए, किसी को अपॉइंटमेंट लेना है। वे आपका नंबर ढूँढ़ते हैं, मैसेज करते हैं और इंतज़ार करते हैं। आप तीन समय बताते हैं। जब तक उनका जवाब आता है, एक समय कोई और बुक कर चुका होता है।",
    "मैं यहीं से शुरू करूँगा। हम एक छोटे से पेज पर खाली समय दिखाएँगे। फिर आपके फ़ोन से एक बुकिंग करके देखेंगे कि आपके इनबॉक्स में क्या आता है। इसे आज़माने के बाद ही हम तय करेंगे कि आगे क्या जोड़ना है।",
    "मेरे लिए फ़ॉरवर्ड डिप्लॉयमेंट का मतलब है कि पहले ख़ाके से लेकर वेबसाइट के लॉन्च तक मैं उसे इस्तेमाल करने वालों के साथ काम करूँ। आपके दिन का कौन सा काम थोड़ा आसान हो सकता है? मुझे लिखिए।",
  ],
  signoff: "पढ़ने के लिए शुक्रिया,",
};

function Postmark() {
  return (
    <svg
      viewBox="0 0 190 104"
      className={styles.postmark}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <g transform="rotate(10 137 53)">
        <circle cx="137" cy="53" r="46" strokeWidth="2.6" />
        <circle cx="137" cy="53" r="41" strokeDasharray="1 3" />
        <circle cx="137" cy="53" r="34" />
        <path
          d="M110 49l54-16-17 39-12-15-8 9 1-12zM128 54l36-21-29 24"
          strokeLinejoin="round"
        />
        <path d="M117 72q12 8 24 4M118 36l3-5 4 3" />
      </g>
      {[0, 10, 20, 30].map((dy) => (
        <path
          key={dy}
          d="M3 38c18-20 36 20 55 0s38 20 56 0"
          transform={"translate(0 " + dy + ")"}
        />
      ))}
    </svg>
  );
}

export function PersonalLetter() {
  const [hi, setHi] = useState(false);
  const [print, setPrint] = useState(false);
  const [resumeAt, setResumeAt] = useState(0);
  const { letter, identity } = portfolio;
  const copy = hi ? hindi : letter;
  const voice = useNarration();
  const playing = voice.current !== null;
  const passages = [
    copy.salutation,
    ...copy.paragraphs,
    copy.signoff + (hi ? " प्रीतम चौरसिया।" : " " + letter.signature + "."),
  ];
  const active = (index: number) =>
    voice.current === index ? styles.active : "";

  function play(from: number) {
    setResumeAt(0);
    voice.read(passages, hi ? "hi" : "en", from);
  }

  return (
    <div className={styles.page} lang={hi ? "hi" : "en"}>
      <header className={styles.heading}>
        <p className="section-eyebrow">{copy.eyebrow}</p>
        <h1>
          {hi ? (
            copy.headline
          ) : (
            <>
              Before we build <em>anything.</em>
            </>
          )}
        </h1>
        <p>{copy.subtext}</p>
      </header>

      <article aria-label="Personal letter" className={styles.sheet}>
        <div className={styles.sender}>
          <Image
            src={
              process.env.NODE_ENV === "production"
                ? "/images/avatar.webp"
                : identity.portraitSrc
            }
            alt={identity.portraitAlt}
            width={60}
            height={60}
            loading="eager"
          />
          <div lang="en">
            <strong>{letter.signature}</strong>
            <small>{letter.signatureRole}</small>
          </div>
          <Postmark />
        </div>

        <div className={styles.controls + " no-print"}>
          <button
            className={styles.listen}
            onClick={() => {
              if (voice.current === null) play(resumeAt);
              else {
                setResumeAt(voice.current);
                voice.stop();
              }
            }}
          >
            {playing ? (
              <Square size={13} fill="currentColor" aria-hidden />
            ) : (
              <AudioLines size={18} aria-hidden />
            )}
            {playing
              ? hi
                ? "रोकें"
                : "Stop"
              : resumeAt
                ? hi
                  ? "फिर सुनें"
                  : "Continue"
                : hi
                  ? "चिट्ठी सुनें"
                  : "Listen"}
          </button>
          {(playing || resumeAt > 0) && (
            <button
              onClick={() => play(0)}
              aria-label={hi ? "शुरू से सुनें" : "Listen from the start"}
            >
              <RotateCcw size={16} aria-hidden />
            </button>
          )}
          <button
            onClick={() =>
              voice.changeSpeed(
                voice.speed === 1 ? 1.2 : voice.speed === 1.2 ? 0.85 : 1,
              )
            }
            aria-label={
              (hi ? "पढ़ने की गति " : "Reading speed ") + voice.speed + "×"
            }
          >
            {voice.speed}×
          </button>
          <button
            onClick={() => {
              voice.stop();
              setResumeAt(0);
              setHi(!hi);
            }}
            lang={hi ? "en" : "hi"}
          >
            {hi ? "English" : "हिन्दी"}
          </button>
          {!hi && (
            <button className={styles.style} onClick={() => setPrint(!print)}>
              {print ? (
                <Feather size={16} aria-hidden />
              ) : (
                <Type size={16} aria-hidden />
              )}
              {print ? "Cursive" : "Plain text"}
            </button>
          )}
        </div>
        {voice.problem && (
          <p className={styles.notice} role="status">
            {voice.problem}
          </p>
        )}
        <div className={styles.body} data-script={!hi && !print}>
          <h2 className={active(0)}>{copy.salutation}</h2>
          {copy.paragraphs.map((text, index) => (
            <p className={active(index + 1)} key={text}>
              {text}
            </p>
          ))}
          <div className={active(passages.length - 1)}>
            <p>{copy.signoff}</p>
            <div lang="en" className={styles.signature}>
              <span>{letter.signature}</span>
              <svg aria-hidden="true" viewBox="0 0 320 26" fill="none">
                <path
                  d="M4 21 Q90 2 302 7 Q316 7 309 9 Q187 9 94 22"
                  pathLength="1"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
        <div className={styles.actions + " no-print"}>
          <Link href="/contact/">
            {hi ? "मुझे लिखें" : "Write back"}
            <ArrowRight size={17} aria-hidden />
          </Link>
          <ReplyLink hi={hi} />
        </div>
      </article>

      <section
        className={styles.principles}
        aria-label="Three principles in the letter"
      >
        <h2>
          {hi
            ? "साथ काम करने का मेरा तरीका"
            : "Three principles behind the letter"}
        </h2>
        {letter.principles.map(({ number, title, detail }, i) => (
          <div key={number}>
            <span>{number}</span>
            <h3>
              {hi
                ? [
                    "लोगों से शुरू करें।",
                    "एक काम पूरा करके दिखाएँ।",
                    "लॉन्च से पहले आज़माएँ।",
                  ][i]
                : title}
            </h3>
            <p>
              {hi
                ? [
                    "आपके ग्राहक जहाँ रुक जाते हैं, पहले उस हिस्से को समझेंगे।",
                    "फ़ॉर्म से लेकर इनबॉक्स तक का पूरा सफ़र साथ देखेंगे।",
                    "आपके फ़ोन पर जाँचेंगे कि बुकिंग सही समय पर पहुँची।",
                  ][i]
                : detail}
            </p>
          </div>
        ))}
        <Link href="/work/">
          {hi ? "मेरा काम देखें" : "See the work"}{" "}
          <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
    </div>
  );
}
