import { describe, expect, it } from "vitest";
import {
  autocompleteTerminalCommand,
  runTerminalCommand,
  TERMINAL_COMMANDS,
} from "@/data/terminal";

describe("developer terminal helper", () => {
  it("lists all documented commands via help", () => {
    const res = runTerminalCommand("help");
    expect(res.kind).toBe("info");
    const joined = res.output.join("\n");
    for (const cmd of TERMINAL_COMMANDS) {
      expect(joined).toContain(cmd);
    }
  });

  it("returns truthful identity and LearningHub facts", () => {
    const who = runTerminalCommand("whoami");
    expect(who.output.join(" ")).toContain("Pritam Chaurasiya");

    const lh = runTerminalCommand("learninghub");
    const text = lh.output.join(" ");
    expect(text).toContain("LearningHub");
    expect(text).toContain("github.com/Pritamchaurasiya/Learning_Hub");
    expect(text).toContain("learninghub-385.pages.dev");
  });

  it("supports clear, unknown command errors, and prefix autocomplete", () => {
    expect(runTerminalCommand("clear").kind).toBe("clear");
    expect(runTerminalCommand("does-not-exist").kind).toBe("error");
    expect(autocompleteTerminalCommand("lea")).toBe("learninghub");
    expect(autocompleteTerminalCommand("work")).toBe("workflow");
  });
});
