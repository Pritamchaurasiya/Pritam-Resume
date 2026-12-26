"use client";

import Link from "./IntentLink";
import Image from "next/image";
import { useProjectLanguage } from "./ProjectLanguage";
import { lazy, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  X,
  RotateCcw,
  TimerReset,
  ArrowRight,
  BookOpen,
  Braces,
  Palette,
  Timer,
} from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { apiRequest } from "@/lib/api";
import { usePortfolioUI } from "./providers/PortfolioProviders";
import { DeferredPanel } from "./DeferredPanel";
const ProjectModal = lazy(() =>
  import("./ProjectModal").then((module) => ({ default: module.ProjectModal })),
);

const questions = [
  {
    ask: "Which data structure is first in, first out?",
    options: ["Stack", "Queue", "Tree"],
    correct: 1,
    why: "The first item added to a queue is the first one removed.",
  },
  {
    ask: "Which HTTP method reads a resource?",
    options: ["GET", "PATCH", "DELETE"],
    correct: 0,
    why: "GET requests a representation of the resource.",
  },
  {
    ask: "Which CSS property sets space between grid items?",
    options: ["padding", "width", "gap"],
    correct: 2,
    why: "Gap sets the gutters between rows and columns.",
  },
];

type Round = { index: number; answers: number[] };
const freshRound: Round = { index: 0, answers: [] };

function Quiz({
  round,
  update,
}: {
  round: Round;
  update: (round: Round) => void;
}) {
  const { index, answers } = round;
  const choice = answers[index];
  const q = questions[index]!;
  const done = answers.length === questions.length;
  const score = answers.filter(
    (answer, i) => answer === questions[i]!.correct,
  ).length;
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const outcome =
    choice === undefined ? "ready" : choice === q.correct ? "correct" : "wrong";
  function answer(i: number) {
    if (choice !== undefined) return;
    update({ index, answers: [...answers, i] });
    // Keep the next action reachable after the answer buttons become disabled.
    requestAnimationFrame(() =>
      feedback.current?.focus({ preventScroll: true }),
    );
  }
  function advance() {
    update(done ? freshRound : { index: index + 1, answers });
    requestAnimationFrame(() =>
      heading.current?.focus({ preventScroll: true }),
    );
  }
  return (
    <div className="quiz" data-outcome={outcome}>
      <div className="quiz-top">
        <div>
          <small>{done ? "Final score" : "Practice quiz"}</small>
          <div className="round-total">
            {done ? score : index + 1} <span>/ {questions.length}</span>
          </div>
          <div className="round-meter" aria-hidden="true">
            {questions.map((item, i) => (
              <span
                key={item.ask}
                data-step={
                  i < answers.length
                    ? answers[i] === item.correct
                      ? "yes"
                      : "no"
                    : i === index
                      ? "now"
                      : "later"
                }
              />
            ))}
          </div>
        </div>
        <picture>
          {process.env.NODE_ENV === "production" && (
            <source
              type="image/webp"
              srcSet="/images/guide-144.webp 144w, /images/guide-264.webp 264w"
              sizes="(max-width: 800px) 114px, 132px"
            />
          )}
          <Image
            className="study-fox"
            alt=""
            width={120}
            height={120}
            src={
              process.env.NODE_ENV === "production"
                ? "/images/guide-192.webp"
                : "/images/guide-fox.webp"
            }
          />
        </picture>
      </div>
      <h3 tabIndex={-1} ref={heading} key={index}>
        {q.ask}
      </h3>
      <div className="answers">
        {q.options.map((option, i) => {
          const result =
            choice === undefined
              ? ""
              : i === q.correct
                ? "correct"
                : i === choice
                  ? "wrong"
                  : "";
          return (
            <button
              key={option}
              disabled={choice !== undefined}
              data-result={result}
              onClick={() => answer(i)}
            >
              {result === "correct" ? (
                <Check size={15} aria-hidden="true" />
              ) : result === "wrong" ? (
                <X size={15} aria-hidden="true" />
              ) : null}
              {option}
            </button>
          );
        })}
      </div>
      <p ref={feedback} role="status" tabIndex={-1} aria-atomic="true">
        {choice === undefined
          ? "Pick an answer to see why."
          : (choice === q.correct
              ? "Correct. "
              : "Answer: " + q.options[q.correct] + ". ") + q.why}
        {done && (
          <b>
            {" "}
            You got {score} out of {questions.length} right.
          </b>
        )}
      </p>
      <button className="run" disabled={choice === undefined} onClick={advance}>
        {done ? "Start again" : "Next question"}
        {done ? (
          <RotateCcw size={16} aria-hidden="true" />
        ) : (
          <ArrowRight size={16} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

function Probe() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(
    "Check this portfolio’s Django server and PostgreSQL connection.",
  );
  async function run() {
    setPending(true);
    const start = performance.now();
    const response = await apiRequest<{
      status: string;
      database?: { ok: boolean };
    }>("/readyz/", { timeoutMs: 60000 });
    setResult(
      response.ok &&
        response.data.status === "ready" &&
        response.data.database?.ok
        ? "HTTP 200 · Database ready · " +
            Math.round(performance.now() - start) +
            " ms round trip"
        : "Could not confirm readiness. Try again in a moment.",
    );
    setPending(false);
  }
  return (
    <>
      <small>Live check · Portfolio API</small>
      <h3>GET /readyz/</h3>
      <p role="status">
        {pending
          ? "Connecting… The server may take up to a minute to wake up."
          : result}
      </p>
      <button className="run" disabled={pending} onClick={run}>
        Run check <ArrowRight size={16} />
      </button>
      <a download href="/portfolio.postman_collection.json">
        Download Postman collection
      </a>
    </>
  );
}

function Studio() {
  const { toggleTheme, theme, setThemeStudioOpen } = usePortfolioUI();
  return (
    <>
      <small>Site preferences</small>
      <h3>Make this page yours.</h3>
      <p>
        Switch the entire site to {theme === "charcoal" ? "light" : "dark"} mode
        or adjust text size, contrast and motion.
      </p>
      <div className="answers">
        <button onClick={toggleTheme}>Switch theme</button>
        <button onClick={() => setThemeStudioOpen(true)}>Theme Studio</button>
      </div>
    </>
  );
}

function Reaction() {
  const [stage, setStage] = useState("Start");
  const [times, setTimes] = useState<number[]>([]);
  const clear = () => {
    setTimes([]);
    setStage("Start");
  };
  const start = useRef(0);
  useEffect(() => {
    if (stage !== "Wait…") return;
    const handle = window.setTimeout(
      () => {
        start.current = performance.now();
        setStage("Tap now");
      },
      1200 + Math.random() * 2400,
    );
    return () => clearTimeout(handle);
  }, [stage]);
  function tap() {
    if (stage === "Wait…") {
      setStage("Too early");
      return;
    }
    if (stage === "Tap now") {
      const time = Math.round(performance.now() - start.current);
      setTimes((prev) => [...prev.slice(-4), time]);
      setStage(time + " ms");
      return;
    }
    setStage("Wait…");
  }
  return (
    <>
      <small>Reaction timer</small>
      <h3>How fast are you?</h3>
      <p>Start a round and wait for “Tap now”. Try to beat your best time.</p>
      <button
        className="run reflex"
        data-ready={stage === "Tap now"}
        onClick={tap}
      >
        {stage === "Wait…" || stage === "Tap now"
          ? stage
          : stage === "Start"
            ? "Start"
            : "Retry"}
      </button>
      <strong role="status">
        {stage.endsWith("ms") || stage === "Too early" ? stage : ""}
      </strong>
      {times.length > 0 && (
        <div className="attempts">
          <span>
            Best of last {times.length} <b>{Math.min(...times)} ms</b>
          </span>
          <button onClick={clear}>
            <TimerReset size={16} aria-hidden="true" />
            Reset
          </button>
        </div>
      )}
    </>
  );
}

const exhibits = [
  {
    id: "learninghub",
    label: "LearningHub",
    icon: BookOpen,
    Demo: null,
    type: "education",
    brief: "Plan a learning site",
    copy: "I built LearningHub to help students practise a little at a time. Try three questions and see the reasoning behind each answer.",
    url: "https://learninghub-385.pages.dev/",
    action: "Visit LearningHub",
  },
  {
    id: "learninghub-backend",
    label: "Backend",
    icon: Braces,
    Demo: Probe,
    type: "app",
    brief: "Plan a web app",
    copy: "See how I organised the LearningHub API. The live check here tests this portfolio’s own server and database.",
    url: "https://github.com/Pritamchaurasiya/Learning_Hub",
    action: "View source",
  },
  {
    id: "pritam-portfolio",
    label: "Portfolio",
    icon: Palette,
    Demo: Studio,
    type: "portfolio",
    brief: "Plan my portfolio",
    copy: "I designed this site for reading on a phone and printing on A4. Try the display settings or open my résumé.",
    url: "/resume/",
    action: "Read résumé",
  },
  {
    id: "browser-arcade-cli",
    label: "Arcade",
    icon: Timer,
    Demo: Reaction,
    type: "app",
    brief: "Plan an interactive app",
    copy: "I made a set of short browser games. Try this reflex test, then play the full collection.",
    url: "/games/",
    action: "Enter arcade",
  },
];

export function ReelShowcase() {
  const [hi] = useProjectLanguage();
  const [current, select] = useState(0);
  const [round, update] = useState(freshRound);
  const [open, setOpen] = useState(false);
  const item = exhibits[current]!;
  const project = portfolio.projects.find((p) => p.id === item.id)!;
  return (
    <section id="work" className="lab" aria-labelledby="lab-heading">
      <div className="editorial-container">
        <div className="lab-head">
          <h2 id="lab-heading" tabIndex={-1}>
            Selected <em>work</em>
            <span>.</span>
          </h2>
          <Link href="/work/">
            All projects <ArrowUpRight size={18} />
          </Link>
        </div>
        <div
          className="lab-tabs"
          data-current={current}
          role="tablist"
          aria-label="Projects"
        >
          {exhibits.map(({ id, label, icon: Icon }, i) => (
            <button
              key={id}
              id={"tab-" + id}
              role="tab"
              aria-selected={current === i}
              aria-controls="exhibit"
              tabIndex={current === i ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => {
                const n = exhibits.length;
                const next = (
                  {
                    ArrowLeft: (i + n - 1) % n,
                    ArrowRight: (i + 1) % n,
                    Home: 0,
                    End: n - 1,
                  } as Record<string, number>
                )[e.key];
                if (next === undefined) return;
                e.preventDefault();
                select(next);
                document.getElementById("tab-" + exhibits[next]!.id)?.focus();
              }}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </div>
        <div
          id="exhibit"
          role="tabpanel"
          aria-labelledby={"tab-" + item.id}
          className="exhibit"
          tabIndex={0}
        >
          <div className="demo" key={"demo-" + item.id} data-project={current}>
            <div>
              {item.Demo ? (
                <item.Demo />
              ) : (
                <Quiz round={round} update={update} />
              )}
            </div>
          </div>
          <div className="explain" key={item.id}>
            <small>Project 0{current + 1} / 04</small>
            <h3>{project.title}</h3>
            <p>{item.copy}</p>
            <div className="stack">
              {project.technologies.slice(0, 3).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="lab-links">
              <button onClick={() => setOpen(true)}>
                Case study <ArrowRight size={16} />
              </button>
              {item.url.startsWith("http") ? (
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.action} <ArrowUpRight size={16} />
                </a>
              ) : (
                <Link href={item.url}>
                  {item.action} <ArrowUpRight size={16} />
                </Link>
              )}
            </div>
            <Link className="plan-similar" href={"/request/?" + (hi ? "lang=hi&" : "") + "type=" + item.type}>
              {hi ? "ऐसी वेबसाइट का प्लान बनाएँ" : item.brief}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
      <DeferredPanel open={open} close={() => setOpen(false)}>
        <ProjectModal
          project={open ? project : null}
          onClose={() => setOpen(false)}
        />
      </DeferredPanel>
    </section>
  );
}
