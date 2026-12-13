import Link from "next/link";
import {
  ArrowUpRight,
  PanelsTopLeft,
  ShoppingBag,
  GraduationCap,
  CodeXml,
} from "lucide-react";
import { Reveal } from "./motion/Reveal";
import { websiteTypes } from "@/data/websiteTypes";

const offers = [
  {
    slug: "business",
    Icon: PanelsTopLeft,
    description: "Show services and collect enquiries",
  },
  {
    slug: "store",
    Icon: ShoppingBag,
    description: "List products and take orders",
  },
  {
    slug: "education",
    Icon: GraduationCap,
    description: "Share lessons and quizzes",
  },
  {
    slug: "app",
    Icon: CodeXml,
    description: "Build a dashboard or custom tool",
  },
] as const;

export function StartProject() {
  return (
    <section className="project-start" aria-labelledby="start-title">
      <div className="editorial-container">
        <Reveal className="project-invite">
          <div>
            <p className="section-eyebrow">Website requests</p>
            <h2 id="start-title">
              What can I <em>build for you?</em>
            </h2>
            <p>
              Pick a starting point for your brief. Tell me what you need in
              English or Hindi and request a quote.
            </p>
            <Link href="/request/" className="open-brief">
              Something else <ArrowUpRight aria-hidden="true" size={17} />
            </Link>
          </div>
          <div className="site-options">
            {offers.map(({ slug, Icon, description }) => (
              <Link key={slug} href={"/request/?type=" + slug} prefetch={false}>
                <Icon size={23} strokeWidth={1.65} aria-hidden="true" />
                <span>
                  <b>
                    {slug === "business"
                      ? "Business website"
                      : websiteTypes.find(([key]) => slug === key)![1]}
                  </b>
                  <small>{description}</small>
                </span>
                <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
