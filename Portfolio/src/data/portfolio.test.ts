import { describe, expect, it } from "vitest";
import {
  getFeaturedProject,
  getProjectById,
  getVisibleTestimonials,
  portfolio,
} from "@/data/portfolio";
import type { EditableField, PortfolioConfig } from "@/types/portfolio";
import { validatePortfolioConfig } from "@/types/portfolio";

describe("portfolio centralized configuration", () => {
  it("contains Pritam Chaurasiya verified identity and contact links", () => {
    expect(portfolio.identity.fullName).toBe("Pritam Chaurasiya");
    expect(portfolio.identity.wordmark).toBe("pritam.");
    expect(portfolio.contact.email).toBe("pritamgamingxyz@gmail.com");
    expect(portfolio.contact.githubUrl).toBe("https://github.com/Pritamchaurasiya");
    expect(portfolio.contact.linkedinUrl).toBe(
      "https://www.linkedin.com/in/pritam-chaurasiya-261a13367",
    );
  });

  it("publishes the owner-supplied profile facts and leaves the PDF URL to the build", () => {
    expect(portfolio.identity.location).toMatchObject({ confirmed: true, value: "Varanasi, UP, India" });
    expect(portfolio.identity.work.company).toBe("Shubham Infotech");
    expect(portfolio.education.confirmed).toBe(true);
    expect(portfolio.experience.items[0]?.type).toBe("employment");
    expect(portfolio.resume.certifications).toContain("NIELIT O-Level (Grade C)");
    expect(portfolio.resume.pdfUrl).toBeNull();
  });

  it("lists every stack tool and capability chip only once", () => {
    const unique = (values: string[]) => expect(new Set(values).size).toBe(values.length);
    unique(portfolio.stack.groups.flatMap((group) => group.items.map((item) => item.name)));
    unique(portfolio.capabilities.flatMap((capability) => capability.projectStack));
    unique(Object.values(portfolio.resume.skills).flat());
  });

  it("includes LearningHub as featured project with demo, repo, and honest status", () => {
    const lh = portfolio.projects.find((p) => p.id === "learninghub");
    expect(lh).toBeDefined();
    expect(lh?.liveUrl).toBe("https://learninghub-385.pages.dev");
    expect(lh?.githubUrl).toBe("https://github.com/Pritamchaurasiya/Learning_Hub");
    expect(lh?.status).toBe("in-progress");
    expect(lh?.highlights.implemented.length).toBeGreaterThan(0);
    expect(lh?.highlights.inProgress.length).toBeGreaterThan(0);
    expect(lh?.highlights.planned.length).toBeGreaterThan(0);
  });

  it("defines all four arcade games with distinct local storage keys", () => {
    expect(portfolio.games).toHaveLength(4);
    const keys = new Set(portfolio.games.map((g) => g.storageKey));
    expect(keys.size).toBe(4);
  });

  describe("getFeaturedProject", () => {
    it("returns a SafeProject with all required fields populated", () => {
      const project = getFeaturedProject();
      expect(project.id).toBe("learninghub");
      expect(project.slug).toBe("learninghub");
      expect(project.title).toBe("LearningHub");
      expect(project.tagline).toContain("E-learning");
      expect(project.description).toBeTruthy();
      expect(project.longDescription).toBeTruthy();
      expect(project.category).toBe("product");
      expect(project.status).toBe("in-progress");
      expect(project.statusLabel).toBeTruthy();
      expect(Array.isArray(project.technologies) && project.technologies.length).toBeGreaterThan(0);
      expect(typeof project.image).toBe("string");
      expect(project.image.length).toBeGreaterThan(0);
      expect(typeof project.imageAlt).toBe("string");
      expect(project.imageAlt.length).toBeGreaterThan(0);
      expect(project.highlights.implemented.length).toBeGreaterThan(0);
      expect(project.highlights.inProgress.length).toBeGreaterThan(0);
      expect(project.highlights.planned.length).toBeGreaterThan(0);
      expect(Array.isArray(project.architectureNotes)).toBe(true);
    });
  });

  describe("getProjectById", () => {
    it('returns the LearningHub project for slug "learninghub"', () => {
      const project = getProjectById("learninghub");
      expect(project).toBeDefined();
      expect(project?.id).toBe("learninghub");
      expect(project?.title).toBe("LearningHub");
      expect(project?.slug).toBe("learninghub");
      expect(project?.liveUrl).toBe("https://learninghub-385.pages.dev");
      expect(project?.githubUrl).toBe("https://github.com/Pritamchaurasiya/Learning_Hub");
    });

    it("returns undefined for a nonexistent slug", () => {
      expect(getProjectById("nonexistent")).toBeUndefined();
      expect(getProjectById("")).toBeUndefined();
      expect(getProjectById("learninghub-xyz")).toBeUndefined();
    });
  });

  describe("getVisibleTestimonials", () => {
    it("returns an empty array because both testimonials are visible: false", () => {
      const visible = getVisibleTestimonials();
      expect(Array.isArray(visible)).toBe(true);
      expect(visible).toHaveLength(0);
    });
  });

  describe("validatePortfolioConfig", () => {
    const validConfig = (): PortfolioConfig =>
      JSON.parse(JSON.stringify(portfolio)) as PortfolioConfig;

    it("does not throw for a valid config", () => {
      expect(() => validatePortfolioConfig(validConfig())).not.toThrow();
    });

    it("throws for missing identity.fullName", () => {
      const config = validConfig();
      config.identity.fullName = "";
      expect(() => validatePortfolioConfig(config)).toThrow(/identity\.fullName/);
    });

    it("throws for empty contact.email", () => {
      const config = validConfig();
      config.contact.email = "";
      expect(() => validatePortfolioConfig(config)).toThrow(/contact\.email/);
    });

    it("throws for empty projects array", () => {
      const config = validConfig();
      config.projects = [];
      expect(() => validatePortfolioConfig(config)).toThrow(/projects/);
    });
  });

  describe("EditableField type narrowing", () => {
    it("narrows confirmed and unconfirmed branches by the confirmed discriminant", () => {
      const confirmed: EditableField = {
        confirmed: true,
        value: "Confirmed value",
        label: "Availability",
        placeholderNote: "note",
      };
      const unconfirmed: EditableField = {
        confirmed: false,
        value: "Placeholder value",
        label: "Location",
        placeholderNote: "note",
      };

      const describe = (field: EditableField): string =>
        field.confirmed
          ? `confirmed: ${field.value}` // ConfirmedEditableField
          : `unconfirmed: ${field.value}`; // UnconfirmedEditableField

      expect(describe(confirmed)).toBe("confirmed: Confirmed value");
      expect(describe(unconfirmed)).toBe("unconfirmed: Placeholder value");
      expect(confirmed.confirmed).toBe(true);
      expect(unconfirmed.confirmed).toBe(false);
    });
  });
});
