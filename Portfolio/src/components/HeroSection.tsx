"use client";

import Image from "next/image";
import Link from "./IntentLink";
import {
  ArrowDownRight,
  ArrowUpRight,
  FileText,
  Languages,
} from "lucide-react";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { ReplyLink } from "./ReplyLink";
import { portfolio } from "@/data/portfolio";
import { useProjectLanguage } from "./ProjectLanguage";
import { Knot } from "./Knot";

// The contour artwork scales with the stage without intercepting scroll or taps.
const contours = Array.from({ length: 18 }, (_, index) => {
  const i = Math.round((index * 23) / 17);
  return `M-50 ${158 + i * 6} C270 ${45 + i * 12} 445 ${388 - i * 6} 820 ${203 + i * 3} S1230 ${28 + i * 11} 1490 ${74 + i * 8}`;
});

export function HeroSection() {
  const [hi, setHi] = useProjectLanguage();
  const { scrollTo } = useSmoothScroll();
  return (
    <section id="hero" className="studio" aria-labelledby="studio-headline">
      <svg
        className="contours"
        aria-hidden="true"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        strokeWidth=".85"
      >
        {contours.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
      <div className="editorial-container">
        <div className="bio" lang={hi ? "hi" : "en"}>
          <div className="studio-identity">
            <Link href="/about/" className="byline" lang="en">
              <Image
                src={
                  process.env.NODE_ENV === "production"
                    ? "/images/avatar.webp"
                    : "/images/pritam-portrait.jpg"
                }
                alt=""
                width={48}
                height={48}
                priority
              />
              <span>
                Pritam Chaurasiya{" "}
                <span className="role-name">
                  {portfolio.identity.positioning}
                </span>
              </span>
            </Link>
            <button
              type="button"
              className="studio-language"
              onClick={() => setHi(!hi)}
              lang={hi ? "en" : "hi"}
              aria-label={
                hi ? "View project options in English" : "हिन्दी में प्रोजेक्ट देखें"
              }
            >
              <Languages aria-hidden="true" size={16} />
              {hi ? "English" : "हिन्दी"}
            </button>
          </div>
          <h1 id="studio-headline" key={hi ? "hi" : "en"}>
            {hi ? "आपकी वेबसाइट" : "I build sites"}
            <br />
            <em>
              {hi ? "आपके अंदाज़ में।" : "with you."}
              <svg
                aria-hidden="true"
                viewBox="0 0 240 20"
                preserveAspectRatio="none"
              >
                <path
                  pathLength="1"
                  d="M3 17C49 9 184 1 231 6C249 9 162 11 154 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </em>
          </h1>
          <p>
            {hi
              ? "आपके ग्राहक एक ही जगह बुकिंग कर सकें, कीमत पूछ सकें या ऑर्डर दे सकें।"
              : "Give customers one place to book a service, ask for a quote or place an order."}{" "}
            <span className="studio-options">
              <a href="#plan" className="studio-link">
                {hi ? "प्लान बनाएँ" : "Plan your website"}
              </a>{" "}
              {hi ? "या" : "or"}{" "}
              <a
                href="#design"
                className="studio-link"
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  event.preventDefault();
                  if (location.hash !== "#design")
                    history.pushState(null, "", "#design");
                  document
                    .getElementById("start-title")
                    ?.focus({ preventScroll: true });
                  scrollTo("#design", { offset: -72 });
                }}
              >
                {hi ? "तीन डिज़ाइन देखें" : "preview three designs"}
              </a>
              {hi ? "।" : "."}
            </span>
          </p>
          <div className="actions">
            <Link href={hi ? "/request/?lang=hi" : "/request/"}>
              {hi ? "कीमत पूछें" : "Get a quote"}{" "}
              <ArrowUpRight aria-hidden="true" size={18} />
            </Link>
            <ReplyLink hi={hi} />
          </div>
          <div className="hero-more">
            <button
              onClick={() => {
                if (location.hash !== "#work")
                  history.pushState(null, "", "#work");
                document
                  .getElementById("lab-heading")
                  ?.focus({ preventScroll: true });
                scrollTo("#work", { offset: -42 });
              }}
            >
              {hi ? "मेरे प्रोजेक्ट" : "See the work"}{" "}
              <ArrowDownRight aria-hidden="true" size={18} />
            </button>
            <Link className="cv-link" href="/resume/">
              <FileText size={16} aria-hidden="true" />
              {hi ? "रिज़्यूमे" : "Résumé"}{" "}
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <Knot hi={hi} />
      </div>
    </section>
  );
}
