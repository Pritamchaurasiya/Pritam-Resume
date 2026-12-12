// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PortfolioProviders } from "@/components/providers/PortfolioProviders";
import { ContactForm } from "@/components/contact/ContactForm";
import { ResumeActions } from "@/components/resume/ResumeActions";
import { BlogEngagement } from "@/components/blog/BlogEngagement";
import { BlogFilterGrid } from "@/components/blog/BlogFilterGrid";
import type { BlogPost } from "@/types/blog";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/contact/",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.apiUrl;
  vi.restoreAllMocks();
});

describe("Progressive Django backend integration", () => {
  it("submits ContactForm to Django inquiry endpoint when backend URL is configured", async () => {
    document.documentElement.dataset.apiUrl = "http://127.0.0.1:8000";
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          duplicate: false,
          message: "Inquiry saved successfully.",
          inquiry: { id: "12345678-abcd-ef00-1234-567890abcdef", status: "new", created_at: "2026-12-12T05:00:00Z" },
        }),
        { status: 201, headers: { "content-type": "application/json" } },
      ),
    );

    render(
      <PortfolioProviders>
        <ContactForm />
      </PortfolioProviders>,
    );

    act(() => {
      fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Rohan" } });
      fireEvent.change(screen.getByLabelText("Email"), { target: { value: "rohan@example.com" } });
      fireEvent.change(screen.getByLabelText("Message"), {
        target: { value: "Interested in collaborating on Django + React engineering." },
      });
      fireEvent.click(screen.getByRole("button", { name: /Send inquiry/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Ref #12345678");
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/v1/contact/inquiries/",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("renders dynamic Download PDF and JSON Resume links when backend URL is configured", () => {
    document.documentElement.dataset.apiUrl = "http://127.0.0.1:8000";
    render(
      <PortfolioProviders>
        <ResumeActions />
      </PortfolioProviders>,
    );

    const pdfLink = screen.getByRole("link", { name: /Download PDF/i });
    expect(pdfLink).toHaveAttribute("href", "http://127.0.0.1:8000/api/v1/resume/pdf/?download=1");
    expect(screen.getByRole("link", { name: /JSON Resume/i })).toHaveAttribute(
      "href",
      "http://127.0.0.1:8000/api/v1/resume/json-resume/",
    );
  });

  it("loads BlogEngagement views, toggles Like, and posts a moderated comment", async () => {
    document.documentElement.dataset.apiUrl = "http://127.0.0.1:8000";
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            slug: "building-learninghub",
            views_count: 10,
            likes_count: 2,
            bookmarks_count: 1,
            comments: [],
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ views_count: 11 }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            slug: "building-learninghub",
            reaction_type: "like",
            active: true,
            likes_count: 3,
            bookmarks_count: 1,
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Comment submitted and queued for review." }), {
          status: 201,
          headers: { "content-type": "application/json" },
        }),
      );

    render(
      <PortfolioProviders>
        <BlogEngagement slug="building-learninghub" />
      </PortfolioProviders>,
    );

    await waitFor(() => {
      expect(screen.getByText(/11 views/i)).toBeInTheDocument();
    });

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Like \(2\)/i }));
    });
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Like \(3\)/i })).toHaveAttribute("aria-pressed", "true");
    });

    act(() => {
      fireEvent.change(screen.getByLabelText("Comment author name"), { target: { value: "Ananya" } });
      fireEvent.change(screen.getByLabelText("Comment body"), {
        target: { value: "Very clear Django architecture!" },
      });
      fireEvent.click(screen.getByRole("button", { name: /Post comment/i }));
    });
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("queued for review");
    });
  });

  it("filters BlogFilterGrid by search query and tag", () => {
    const samplePosts: BlogPost[] = [
      {
        slug: "building-learninghub",
        title: "Building LearningHub",
        description: "Django and Flutter exploration",
        date: "2026-11-29",
        tags: ["Django", "Flutter"],
        author: "Pritam Chaurasiya",
        readingTime: "3 min read",
        published: true,
      },
      {
        slug: "my-dev-tools",
        title: "Core Stack & Workflow",
        description: "Next.js and TypeScript workflow",
        date: "2026-11-30",
        tags: ["Next.js"],
        author: "Pritam Chaurasiya",
        readingTime: "2 min read",
        published: true,
      },
    ];

    render(<BlogFilterGrid posts={samplePosts} />);
    expect(screen.getByText("Building LearningHub")).toBeInTheDocument();
    expect(screen.getByText("Core Stack & Workflow")).toBeInTheDocument();

    act(() => {
      fireEvent.change(screen.getByLabelText("Search blog articles"), { target: { value: "Flutter" } });
    });
    expect(screen.getByText("Building LearningHub")).toBeInTheDocument();
    expect(screen.queryByText("Core Stack & Workflow")).toBeNull();
  });
});
