import { describe, expect, it } from "vitest";
import { matchJobDescription } from "./skillMatch";
import { buildMarkdownResume, buildPlainTextResume, buildVCard } from "./resumeExport";

const skills = ["TypeScript", "JavaScript", "React", "Django & Django REST Framework", "PostgreSQL"];

describe("matchJobDescription", () => {
  it("separates listed and unlisted requirements", () => {
    expect(matchJobDescription("React, Postgres and AWS", skills)).toEqual({
      listed: ["React", "PostgreSQL"],
      notListed: ["AWS"],
    });
  });

  it("matches whole terms only", () => {
    expect(matchJobDescription("JavaScript developer", skills).notListed).toEqual([]);
    expect(matchJobDescription("Java and C++", skills).notListed).toEqual(["Java", "C++"]);
  });

  it("ignores everyday words that look like technologies", () => {
    expect(matchJobDescription("Go to the rest of the team", skills)).toEqual({
      listed: [],
      notListed: [],
    });
  });

  it("does not treat React Native as React", () => {
    expect(matchJobDescription("React Native", skills)).toEqual({
      listed: [],
      notListed: ["React Native"],
    });
  });
});

describe("résumé exports", () => {
  it("includes education in both copy formats", () => {
    expect(buildPlainTextResume()).toContain("EDUCATION\n");
    expect(buildMarkdownResume()).toContain("## Education\n");
  });

  it("builds an importable vCard", () => {
    const card = buildVCard();
    expect(card.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\nN:Chaurasiya;Pritam;;;\r\n")).toBe(true);
    expect(card.endsWith("END:VCARD\r\n")).toBe(true);
  });
});
