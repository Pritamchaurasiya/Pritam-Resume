"use client";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  GraduationCap,
  Mail,
  ShoppingBag,
} from "lucide-react";
import { sitePlans } from "@/data/sitePlans";
import Link from "./IntentLink";
import { useProjectLanguage } from "./ProjectLanguage";
import { ReplyLink } from "./ReplyLink";
import { Reveal } from "./motion/Reveal";
import s from "./ClientPlanner.module.css";

const icons = {
  business: Mail,
  booking: CalendarDays,
  store: ShoppingBag,
  education: GraduationCap,
} as const;

export function ClientPlanner() {
  const [choice, choose] = useState(sitePlans[0]!);
  const [hi, setHi] = useProjectLanguage();
  const lang = hi ? 1 : 0;
  const Icon = icons[choice.id];
  return (
    <section
      id="plan"
      aria-labelledby="plan-title"
      className={s.planner}
      lang={hi ? "hi" : "en"}
    >
      <div className="editorial-container">
        <Reveal className={s.layout}>
          <div>
            <div className={s.bar}>
              <span>{hi ? "वेबसाइट की योजना" : "Project planner"}</span>
              <button
                type="button"
                lang={hi ? "en" : "hi"}
                onClick={() => setHi(!hi)}
              >
                {hi ? "English" : "हिन्दी में देखें"}
              </button>
            </div>
            <h2 id="plan-title" tabIndex={-1}>
              {hi ? (
                <>
                  आपके ग्राहक <em>क्या करें?</em>
                </>
              ) : (
                <>
                  What should visitors <em>do?</em>
                </>
              )}
            </h2>
            <div
              role="group"
              aria-labelledby="plan-title"
              className={s.options}
            >
              {sitePlans.map((plan) => {
                const Glyph = icons[plan.id];
                return (
                  <button
                    key={plan.id}
                    type="button"
                    aria-pressed={choice === plan}
                    onClick={() => choose(plan)}
                  >
                    <Glyph aria-hidden="true" size={21} />
                    {plan.goal[lang]}
                    {choice === plan && <Check size={16} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
          <div className={s.panel}>
            <div className={s.art} aria-hidden="true">
              <Icon key={choice.id} size={25} />
              <svg
                viewBox="0 0 222 60"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
              >
                <path
                  strokeDasharray="3.5 5"
                  d="M2 32C58 28 90 69 116 47S100 -6 91 18S153 49 209 10"
                />
                <path d="M193 13L211 8 204 24" />
              </svg>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div key={choice.id} className={s.result}>
                <h3>{choice.title[lang]}</h3>
                <ol>
                  {choice.steps.map(([en, hindi], idx) => (
                    <li key={en}>
                      <span aria-hidden="true">0{idx + 1}</span>
                      {hi ? hindi : en}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <div className={s.links}>
              <Link
                href={"/request/?plan=" + choice.id + (hi ? "&lang=hi" : "")}
              >
                {hi ? "योजना में बदलाव करें" : "Edit this plan"}{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <ReplyLink plan={choice.id} hi={hi} />
            </div>
            <p>
              {hi
                ? "पहले ड्राफ़्ट देखें। भेजने पर ही मुझे जानकारी मिलेगी।"
                : "Review the draft first. I only receive it when you press send."}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
