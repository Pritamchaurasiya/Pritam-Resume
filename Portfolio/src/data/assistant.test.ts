import { describe, expect, it } from "vitest";
import { detectQueryLanguage, getAssistantReply, projectEnquiry } from "@/data/assistant";

describe("Portfolio Guide grounded assistant", () => {
  it("answers LearningHub queries accurately in English", () => {
    const reply = getAssistantReply("What is LearningHub?", "en");
    expect(reply.text).toContain("e-learning");
    expect(reply.links?.some((l) => l.href === "https://learninghub-385.pages.dev")).toBe(true);
  });

  it("detects Hinglish questions and responds in Hinglish", () => {
    expect(detectQueryLanguage("LearningHub kya hai?", "en")).toBe("hi");
    const reply = getAssistantReply("Unse contact kaise karein?", "en");
    expect(reply.text).toContain("pritamgamingxyz@gmail.com");
  });

  it("returns GitHub links when asked about repositories", () => {
    const reply = getAssistantReply("Show me the GitHub repository.", "en");
    expect(reply.links?.some((l) => l.href === "https://github.com/Pritamchaurasiya/Learning_Hub")).toBe(true);
  });

  describe("detectQueryLanguage", () => {
    it("returns en for English queries", () => {
      expect(detectQueryLanguage("Hello, who is Pritam?", "en")).toBe("en");
      expect(detectQueryLanguage("What is the tech stack?", "en")).toBe("en");
      expect(detectQueryLanguage("How do I contact him?", "hi")).toBe("en");
      expect(detectQueryLanguage("Show me the GitHub repository.", "hi")).toBe("en");
    });

    it("returns hi for various Hinglish markers", () => {
      expect(detectQueryLanguage("LearningHub kya hai?", "en")).toBe("hi");
      expect(detectQueryLanguage("Kaise contact karun?", "en")).toBe("hi");
      expect(detectQueryLanguage("Batao Pritam ke baare me.", "en")).toBe("hi");
      expect(detectQueryLanguage("GitHub repository dikhao.", "en")).toBe("hi");
      expect(detectQueryLanguage("Unse kaise karein?", "en")).toBe("hi");
      expect(detectQueryLanguage("Kahan hai portfolio?", "en")).toBe("hi");
      expect(detectQueryLanguage("Mera sawal hai.", "en")).toBe("hi");
      expect(detectQueryLanguage("Tum kya karte ho?", "en")).toBe("hi");
    });
  });

  describe("getAssistantReply empty query", () => {
    it("returns a helpful English prompt", () => {
      const reply = getAssistantReply("", "en");
      expect(reply.text).toContain("Ask me about");
      expect(reply.links).toBeUndefined();
    });

    it("returns a helpful Hinglish prompt", () => {
      const reply = getAssistantReply("   ", "hi");
      expect(reply.text).toContain("Kuch poochho");
      expect(reply.links).toBeUndefined();
    });
  });

  describe("getAssistantReply tech query", () => {
    it("returns documented stack plus work and colophon links", () => {
      const reply = getAssistantReply("What tech stack is documented?", "en");
      expect(reply.text).toContain("Documented technologies");
      expect(reply.text).toContain("Django REST Framework");
      expect(reply.text).toContain("PostgreSQL");
      expect(reply.text).toContain("Next.js");
      expect(reply.links).toHaveLength(2);
      expect(reply.links?.some((l) => l.href === "/work/")).toBe(true);
      expect(reply.links?.some((l) => l.href === "/colophon/")).toBe(true);
    });

    it("detects tech via django keyword", () => {
      const reply = getAssistantReply("Tell me about Django.", "en");
      expect(reply.text).toContain("Documented technologies");
    });
  });

  describe("getAssistantReply games query", () => {
    it("returns arcade info and the games link", () => {
      const reply = getAssistantReply("Tell me about the games arcade.", "en");
      expect(reply.text).toContain("Reaction Timer");
      expect(reply.text).toContain("Memory Match");
      expect(reply.text).toContain("Orbit Dodge");
      expect(reply.links).toHaveLength(1);
      expect(reply.links?.[0]).toMatchObject({ label: "Open Arcade", href: "/games/" });
    });
  });

  describe("getAssistantReply unknown query", () => {
    it("returns fallback text with generic links", () => {
      const reply = getAssistantReply("Something completely unrelated xyz123", "en");
      expect(reply.text).toContain("Portfolio Guide");
      expect(reply.links).toHaveLength(3);
      expect(reply.links?.some((l) => l.href === "/work/")).toBe(true);
      expect(reply.links?.some((l) => l.href === "/resume/")).toBe(true);
      expect(reply.links?.some((l) => l.href === "/contact/")).toBe(true);
    });
  });

  describe("getAssistantReply external links", () => {
    it("includes GitHub and LinkedIn external links for repo/contact queries", () => {
      const githubReply = getAssistantReply("Show me GitHub repo.", "en");
      expect(githubReply.links?.some((l) => l.label === "GitHub Profile" && l.external === true)).toBe(true);
      expect(githubReply.links?.some((l) => l.label === "LearningHub Repo" && l.external === true)).toBe(true);

      const contactReply = getAssistantReply("How can I contact him via email?", "en");
      expect(contactReply.links?.some((l) => l.label === "LinkedIn" && l.external === true)).toBe(true);
      expect(contactReply.links?.some((l) => l.href === "mailto:pritamgamingxyz@gmail.com")).toBe(true);
    });
  });

  describe("getAssistantReply blog and approach queries", () => {
    it("links to blog and RSS feed for article queries", () => {
      const blogReply = getAssistantReply("Show me blog articles or RSS feed.", "en");
      expect(blogReply.links?.some((l) => l.href === "/blog/")).toBe(true);
      expect(blogReply.links?.some((l) => l.href === "/feed.xml")).toBe(true);
    });

    it("links to /approach/ and /colophon/ for workflow and CLI queries", () => {
      const reply = getAssistantReply("Tell me about his workflow and CLI terminal.", "en");
      expect(reply.links?.some((l) => l.href === "/approach/")).toBe(true);
      expect(reply.links?.some((l) => l.href === "/colophon/")).toBe(true);
    });
  });
});

describe("project enquiry shortcuts", () => {
  it.each([
    ["मेरी कोचिंग के लिए वेबसाइट चाहिए", "/request/?type=education&lang=hi"],
    ["Mujhe online store banwana hai", "/request/?type=store&lang=hi"],
    [
      "I need a portfolio site for client@example.org",
      "/request/?type=portfolio",
    ],
    ["How much does a website cost?", "/request/"],
  ])("maps %s to a brief without leaking user details", (question, href) => {
    expect(projectEnquiry(question, "en")?.links?.[0]?.href).toBe(href);
  });
  it("does not intercept general portfolio questions", () => {
    expect(projectEnquiry("How was this portfolio built?", "en")).toBeNull();
  });
});
