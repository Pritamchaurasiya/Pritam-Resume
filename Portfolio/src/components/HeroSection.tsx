"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { Knot } from "./Knot";

export function HeroSection() {
  const { scrollTo } = useSmoothScroll();
  return (
    <section id="hero" className="studio">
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
              width={46}
              height={46}
              priority
            />
            Pritam Chaurasiya · Student developer
          </Link>
          <h1>
            I build tools
            <br />
            for{" "}
            <em>
              learning.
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
            I’m Pritam Chaurasiya, a student web developer building study tools,
            browser games and Django APIs.
          </p>
          <div className="actions">
            <button
              onClick={() => {
                if (location.hash !== "#work")
                  history.pushState(null, "", "#work");
                scrollTo("#work");
              }}
            >
              See the work <ArrowDownRight size={19} />
            </button>
            <Link href="/resume/">
              Résumé <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <Knot />
      </div>
    </section>
  );
}
