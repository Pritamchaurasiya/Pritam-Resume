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

describe("matchJobDescription wording", () => {
  const found = (text: string) => matchJobDescription(text, []).notListed;

  it("recognises common spellings", () => {
    expect(found("Golang developer")).toEqual(["Go"]);
    expect(found("Go developer")).toEqual(["Go"]);
    expect(found("Skills: Python, Go")).toEqual(["Python", "Go"]);
    expect(found("Node, ASP.NET")).toEqual(["C# / .NET", "Node.js"]);
    expect(found("rest apis")).toEqual(["REST APIs"]);
  });

  it("handles title case, one skill per line and plus signs", () => {
    expect(found("Go Engineer and Node Developer")).toEqual(["Go", "Node.js"]);
    expect(found("Go\nDocker\nNode\n")).toEqual(["Docker", "Go", "Node.js"]);
    expect(found("HTML+CSS, ES6+")).toEqual(["JavaScript", "HTML", "CSS"]);
  });

  it("reads hyphens, spacing and capitals", () => {
    expect(found("React-Native and React  Native")).toEqual(["React Native"]);
    expect(found("Node JS")).toEqual(["Node.js"]);
    expect(found("NODE.JS")).toEqual(["Node.js"]);
    expect(found("node developer")).toEqual(["Node.js"]);
  });

  it("reads AngularJS and doubled spaces", () => {
    expect(found("AngularJS on Google  Cloud")).toEqual(["Angular", "Google Cloud"]);
    expect(found("Amazon\u00a0Web Services")).toEqual(["AWS"]);
  });

  it("does not count everyday English as a skill", () => {
    expect(found("Go to each node swiftly and add guard rails")).toEqual([]);
    expect(found("Be responsive to clients from our accessible office")).toEqual([]);
  });

  it("still reads the résumé's own wording", () => {
    expect(matchJobDescription("responsive design, accessibility", ["Responsive & Accessible UI"])).toEqual({
      listed: ["Accessibility", "Responsive design"],
      notListed: [],
    });
  });
});

describe("résumé exports", () => {
  it("includes education in both copy formats", () => {
    expect(buildPlainTextResume()).toContain("EDUCATION\n");
    expect(buildMarkdownResume()).toContain("## Education\n");
  });

  it("lists the project's stack in both copy formats", () => {
    expect(buildPlainTextResume()).toContain("Stack: Flutter / Dart");
    expect(buildMarkdownResume()).toContain("**Stack:** Flutter / Dart");
  });

  it("builds an importable vCard", () => {
    const card = buildVCard();
    expect(card.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\nN:Chaurasiya;Pritam;;;\r\n")).toBe(true);
    expect(card.endsWith("END:VCARD\r\n")).toBe(true);
  });
});
