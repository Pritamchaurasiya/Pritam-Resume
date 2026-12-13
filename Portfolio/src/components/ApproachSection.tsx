"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe,
  Smartphone,
  PencilRuler,
  PanelsTopLeft,
} from "lucide-react";
import Link from "./IntentLink";
import { Reveal } from "./motion/Reveal";
import s from "./ApproachSection.module.css";

const stages = [
  {
    label: "Plan",
    title: "Decide what visitors need.",
    summary:
      "For a cabin rental, guests want photos, available dates and a way to enquire. We agree on those tasks, the pages and the budget first.",
    item: "Page plan",
    icon: PencilRuler,
  },
  {
    label: "Build",
    title: "Try the first working page.",
    summary:
      "I turn the plan into a page you can try. You can check the layout, change the wording and test a booking enquiry before I build the rest.",
    item: "Working preview",
    icon: PanelsTopLeft,
  },
  {
    label: "Test",
    title: "Try it on a small screen.",
    summary:
      "I check how the site works on a phone, with a keyboard and on a slow connection. I also test what happens if a guest misses a field.",
    item: "Device checks",
    icon: Smartphone,
  },
  {
    label: "Launch",
    title: "Go live and check delivery.",
    summary:
      "I publish the site, check that an enquiry reaches its destination and show you how to update details such as prices or opening dates.",
    item: "Launch & handover",
    icon: Globe,
  },
] as const;

// The same vector scene moves between the wireframe, browser and handset.
function Cabin() {
  return (
    <svg
      viewBox="0 0 480 260"
      className={s.scene}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="ridge-sky" x2="0" y2="1">
          <stop stopColor="#ffbb82" />
          <stop offset=".65" stopColor="#ffe5b5" />
        </linearGradient>
        <path
          id="fir"
          d="M0 0 -6 17 -3 16 -10 29 -5 27 -14 43 -2 41 -2 47 2 47 2 41 13 43 6 27 10 29 3 16 6 17Z"
        />
      </defs>
      <path d="M0 0H480V260H0Z" fill="url(#ridge-sky)" />
      <circle cx="302" cy="89" r="57" fill="#fff7d7" className={s.sun} />
      <path
        fill="#f39765"
        d="M0 91 65 54 109 90 136 73 196 103 234 79 345 141 399 100 480 137V260H0Z"
      />
      <path
        fill="#ce6550"
        d="M0 122 43 87 126 118 181 89 276 161 368 103 386 107 454 66 480 81V260H0Z"
      />
      <path
        fill="#6c6761"
        d="M0 167 64 118 127 151 146 148 212 185 328 159 418 114 480 139V260H0Z"
      />
      <path
        fill="#305756"
        d="M0 98 91 154 117 149 232 205 322 175 412 168 480 122V260H0Z"
      />
      <path fill="#efae77" d="M0 193H480V260H0Z" />
      <path
        fill="#193c38"
        d="M0 170Q136 190 235 190T480 158V199L269 216 110 212Z"
      />
      <g fill="#193c38">
        {[33, 72, 97, 129, 162, 189, 225, 355, 371, 409, 448, 471].map(
          (x, i) => (
            <use
              key={x}
              href="#fir"
              transform={`translate(${x} ${189 - ((i % 4) + 1) * 12 - 32}) scale(${0.85 + (i % 4) * 0.27})`}
            />
          ),
        )}
      </g>
      <g transform="translate(229 110)">
        <path d="M0 83 46 3 86 82Z" fill="#f8a25e" />
        <path fill="#6b301d" d="M12 83 46 19 77 83Z" />
        <path
          fill="#ffdb89"
          d="M44 32 44 57 31 57ZM49 33 60 57 49 57ZM28 62H44V82H18ZM49 62H63L72 82H49Z"
        />
        <path fill="#111f25" d="M-6 83 45 -6H85L136 82H82L45 10 5 83Z" />
        <path
          stroke="#ecc993"
          strokeWidth="3"
          d="M-5 83 45 -7 90 83M45 -7H86L137 82"
          fill="none"
        />
      </g>
      <path fill="#0e302f" d="M0 188Q107 190 187 220T480 232V260H0Z" />
      <g fill="#0e302f">
        {[0, 33, 62, 78, 104, 137, 442, 470].map((x, i) => (
          <use
            key={x}
            href="#fir"
            transform={`translate(${x} ${216 - ((i % 3) + 1.5) * 42}) scale(${(i % 3) + 1.5})`}
          />
        ))}
      </g>
      <path
        stroke="#9e6842"
        strokeWidth="2.5"
        fill="none"
        d="m195 54q7-2 11 4 2-7 10-8m9-19q5-1 9 4 2-6 9-7"
      />
    </svg>
  );
}

export function ApproachSection() {
  const [index, setIndex] = useState(0);
  const stage = stages[index]!;
  const Icon = stage.icon;
  return (
    <section id="approach" aria-labelledby="path-title" className={s.process}>
      <div className="editorial-container">
        <Reveal className={s.spread}>
          <div className={s.intro}>
            <p className="section-eyebrow">How I work</p>
            <h2 id="path-title">
              From brief <em>to launch.</em>
            </h2>
            <div
              role="group"
              aria-label="Website project stages"
              className={s.selector}
            >
              {stages.map(({ label }, i) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={index === i}
                  onClick={() => setIndex(i)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={s.visual} data-stage={index} aria-hidden="true">
            <div className={s.window}>
              <div className={s.bar}>
                <i />
                <i />
                <i />
                <span>Pine Ridge</span>
              </div>
              <Cabin />
              <div className={s.caption}>
                A weekend away. <ArrowUpRight size={18} />
              </div>
            </div>
            <div className={s.chit} key={stage.label}>
              <Icon size={17} />
              {stage.item}
              {index === 3 && <Check size={16} />}
            </div>
          </div>
          <div className={s.copy}>
            <div aria-live="polite" aria-atomic="true">
              <div key={index} className={s.note}>
                <p>Cabin rental example · 0{index + 1} / 04</p>
                <h3>{stage.title}</h3>
                <p>{stage.summary}</p>
              </div>
            </div>
            <Link href="/approach/">
              See all 19 steps <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
