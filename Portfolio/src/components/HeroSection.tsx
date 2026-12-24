"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "./IntentLink";
import { ArrowDownRight, ArrowUpRight, FileText } from "lucide-react";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { ReplyLink } from "./ReplyLink";
import { portfolio } from "@/data/portfolio";
import { Knot } from "./Knot";

// The contour artwork scales with the stage without intercepting scroll or taps.
const contours = Array.from({ length: 18 }, (_, index) => {
  const i = Math.round((index * 23) / 17);
  return `M-50 ${158 + i * 6} C270 ${45 + i * 12} 445 ${388 - i * 6} 820 ${203 + i * 3} S1230 ${28 + i * 11} 1490 ${74 + i * 8}`;
});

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
              <span className="role-name">
                {portfolio.identity.positioning}
              </span>
            </span>
          </Link>
          <h1 id="studio-headline">
            <span className="hw" style={{ "--w": 0 } as CSSProperties}>
              I
            </span>{" "}
            <span className="hw" style={{ "--w": 1 } as CSSProperties}>
              build
            </span>{" "}
            <span className="hw" style={{ "--w": 2 } as CSSProperties}>
              sites
            </span>
            <br />
            <em className="hw" style={{ "--w": 4 } as CSSProperties}>
              with you.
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
            Give customers one place to book a service, ask for a quote or place
            an order.{" "}
            <span className="studio-options">
              <a href="#plan" className="studio-link">
                Plan your website
              </a>{" "}
              or{" "}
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
              </a>
              .
            </span>
          </p>
          <div className="actions">
            <Link href="/request/">
              Get a quote <ArrowUpRight aria-hidden="true" size={18} />
            </Link>
            <ReplyLink />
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
              See the work <ArrowDownRight aria-hidden="true" size={18} />
            </button>
            <Link className="cv-link" href="/resume/">
              <FileText size={16} aria-hidden="true" />
              Résumé <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <Knot />
      </div>
    </section>
  );
}
