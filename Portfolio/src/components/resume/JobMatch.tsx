"use client";

import { useState } from "react";
import { portfolio } from "@/data/portfolio";
import { matchJobDescription } from "@/lib/skillMatch";
import s from "./JobMatch.module.css";

const resumeSkills = Object.values(portfolio.resume.skills).flat();

export function JobMatch() {
  const [text, setText] = useState("");
  const { listed, notListed } = matchJobDescription(text, resumeSkills);
  const total = listed.length + notListed.length;

  return (
    <details className={`no-print ${s.box}`}>
      <summary>
        Hiring? Check this résumé against your job description
      </summary>
      <label htmlFor="job-text">
        Paste the job description. It stays in your browser.
      </label>
      <textarea
        id="job-text"
        rows={5}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="We are looking for a developer with React, Django and AWS experience…"
      />
      <div role="status">
        {text.trim() && total === 0 && (
          <p>No technologies recognised yet. Try pasting the requirements section.</p>
        )}
        {total > 0 && (
          <>
            <p>
              <strong>
                {listed.length} of {total}
              </strong>{" "}
              recognised requirements are listed on this résumé.
            </p>
            {[
              { title: "Listed", items: listed, style: s.hit },
              { title: "Not listed", items: notListed, style: s.miss },
            ].map(
              (group) =>
                group.items.length > 0 && (
                  <div key={group.title}>
                    <h3>{group.title}</h3>
                    <ul className={group.style}>
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ),
            )}
            <p className={s.note}>
              A keyword check, not an assessment. Ask about anything that matters to the role.
            </p>
            <a
              href={`mailto:${portfolio.contact.email}?subject=${encodeURIComponent("Role enquiry")}&body=${encodeURIComponent(
                `Hello Pritam,\n\nOur role mentions: ${[...listed, ...notListed].join(", ")}.\n`,
              )}`}
            >
              Email Pritam about this role
            </a>
          </>
        )}
      </div>
    </details>
  );
}
