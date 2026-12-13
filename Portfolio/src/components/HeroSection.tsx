"use client";

import Image from "next/image";
import Link from "./IntentLink";
import { ArrowDownRight, ArrowUpRight, FileText } from "lucide-react";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { Knot } from "./Knot";

// The contour artwork scales with the stage without intercepting scroll or taps.
const contours = Array.from(
  { length: 24 },
  (_, i) =>
    `M-50 ${158 + i * 6} C270 ${45 + i * 12} 445 ${388 - i * 6} 820 ${203 + i * 3} S1230 ${28 + i * 11} 1490 ${74 + i * 8}`,
);

export function HeroSection() {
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
        <div className="bio">
          <Link href="/about/" className="byline">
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
              <span className="role-name">Student web developer</span>
            </span>
          </Link>
          <h1 id="studio-headline">
            I build sites
            <br />
            &amp;{" "}
            <em>
              study tools.
              <svg
                aria-hidden="true"
                viewBox="0 0 240 20"
                preserveAspectRatio="none"
              >
                <path
                  pathLength="1"
                  d="M3 16Q88 -2 234 7Q179 8 146 14"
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
            Try a quiz, explore a Django API or{" "}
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
              preview three designs
            </a>{" "}
            for your next website.
          </p>
          <div className="actions">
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
              See the work <ArrowDownRight aria-hidden="true" size={18} />
            </button>
            <Link href="/request/">
              Get a quote <ArrowUpRight aria-hidden="true" size={18} />
            </Link>
          </div>
          <Link className="cv-link" href="/resume/">
            <FileText size={16} aria-hidden="true" />
            Résumé <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <Knot />
      </div>
    </section>
  );
}
