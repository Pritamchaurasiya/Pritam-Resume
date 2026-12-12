"use client";

import Image from "next/image";
import { Quote, ExternalLink } from "lucide-react";
import type { Testimonial } from "@/types/portfolio";

interface TestimonialsGridProps {
  testimonials: Testimonial[];
}

export function TestimonialsGrid({ testimonials }: TestimonialsGridProps) {
  const visible = testimonials.filter((item) => item.visible !== false);

  if (visible.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {visible.map((testimonial) => (
        <article
          key={testimonial.id}
          className="editorial-card flex flex-col justify-between p-6"
        >
          <div>
            <Quote
              className="h-8 w-8 text-[var(--accent)] opacity-50"
              aria-hidden="true"
            />
            <p className="mt-4 text-base leading-relaxed text-[var(--text)]">
              &ldquo;{testimonial.content}&rdquo;
            </p>
          </div>

          <div className="mt-6 border-t border-[var(--border)] pt-4">
            <div className="flex items-center gap-3">
              {testimonial.avatar ? (
                <Image
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-full border border-[var(--border)] object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] font-semibold text-[var(--accent)]">
                  {testimonial.name.charAt(0)}
                </div>
              )}

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-[var(--text)]">
                    {testimonial.name}
                  </p>
                  {testimonial.linkedinUrl && (
                    <a
                      href={testimonial.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
                      aria-label={`${testimonial.name}'s LinkedIn profile`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  {testimonial.role}
                  {testimonial.company && ` at ${testimonial.company}`}
                </p>
                <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                  {testimonial.relationship}
                </p>
              </div>
            </div>

            {testimonial.date && (
              <p className="mt-3 font-mono text-xs text-[var(--text-secondary)]">
                {new Date(testimonial.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                })}
              </p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
