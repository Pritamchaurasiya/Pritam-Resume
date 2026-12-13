"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Braces,
  Palette,
  Timer,
} from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { apiRequest } from "@/lib/api";
import { usePortfolioUI } from "./providers/PortfolioProviders";
import { ProjectModal } from "./ProjectModal";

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

function Quiz() {
  const [index, setIndex] = useState(0);
  const [choice, choose] = useState<number>();
  const q = questions[index]!;
  return (
    <>
      <small>
        Practice quiz · {index + 1} / {questions.length}
      </small>
      <h3>{q.ask}</h3>
      <div className="answers">
        {q.options.map((option, i) => (
          <button
            key={option}
            disabled={choice !== undefined}
            data-result={
              choice === undefined
                ? ""
                : i === q.correct
                  ? "correct"
                  : choice === i
                    ? "wrong"
                    : ""
            }
            onClick={() => choose(i)}
          >
            {option}
          </button>
        ))}
      </div>
      <p role="status">
        {choice === undefined
          ? "Choose an answer to check your reasoning."
          : (choice === q.correct
              ? "Correct. "
              : "Answer: " + q.options[q.correct] + ". ") + q.why}
      </p>
      {choice !== undefined && (
        <button
          className="run"
          onClick={() => {
            choose(undefined);
            setIndex((index + 1) % questions.length);
          }}
        >
          {index === questions.length - 1 ? "Start again" : "Next question"}{" "}
          <ArrowRight size={16} />
        </button>
      )}
    </>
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
  const timer = useRef<number>(0);
  const start = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function tap() {
    if (stage === "Wait…") {
      clearTimeout(timer.current);
      setStage("Too early");
      return;
    }
    if (stage === "Tap now") {
      setStage(Math.round(performance.now() - start.current) + " ms");
      return;
    }
    setStage("Wait…");
    timer.current = window.setTimeout(
      () => {
        start.current = performance.now();
        setStage("Tap now");
      },
      1200 + Math.random() * 2400,
    );
  }
  return (
    <>
      <small>Reaction timer</small>
      <h3>How fast are you?</h3>
      <p>Press start, then tap the button as soon as it says “Tap now”.</p>
      <button className="run" data-ready={stage === "Tap now"} onClick={tap}>
        {stage === "Wait…" || stage === "Tap now"
          ? stage
          : stage === "Start"
            ? "Start"
            : "Retry"}
      </button>
      <strong role="status">
        {stage.endsWith("ms") || stage === "Too early" ? stage : ""}
      </strong>
    </>
  );
}

const exhibits = [
  {
    id: "learninghub",
    label: "LearningHub",
    icon: BookOpen,
    Demo: Quiz,
    copy: "Try a sample study session with instant feedback, then explore the full LearningHub project.",
    url: "https://learninghub-385.pages.dev/",
    action: "Visit LearningHub",
  },
  {
    id: "learninghub-backend",
    label: "Backend",
    icon: Braces,
    Demo: Probe,
    copy: "Explore LearningHub’s backend design. For a live example, test the separate API serving this portfolio.",
    url: "https://github.com/Pritamchaurasiya/Learning_Hub",
    action: "View source",
  },
  {
    id: "pritam-portfolio",
    label: "Portfolio",
    icon: Palette,
    Demo: Studio,
    copy: "A portfolio that adapts to how you read. Try the display controls or open the printable résumé.",
    url: "/resume/",
    action: "Read résumé",
  },
  {
    id: "browser-arcade-cli",
    label: "Arcade",
    icon: Timer,
    Demo: Reaction,
    copy: "Test your timing in one round. Visit the arcade for memory, reflex and number games.",
    url: "/games/",
    action: "Enter arcade",
  },
];

export function ReelShowcase() {
  const [current, select] = useState(0);
  const [open, setOpen] = useState(false);
  const item = exhibits[current]!;
  const project = portfolio.projects.find((p) => p.id === item.id)!;
  return (
    <section id="work" className="lab" aria-labelledby="lab-heading">
      <div className="editorial-container">
        <div className="lab-head">
          <h2 id="lab-heading">
            Selected work<span>.</span>
          </h2>
          <Link href="/work/">
            All projects <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="lab-tabs" data-current={current} role="tablist" aria-label="Projects">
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
          <div className="demo" data-project={current}>
            <div key={item.id}>
              <item.Demo />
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
              <a href={item.url}>
                {item.action} <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
      <ProjectModal
        project={open ? project : null}
        onClose={() => setOpen(false)}
      />
    </section>
  );
}
