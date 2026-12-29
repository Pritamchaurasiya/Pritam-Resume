import { MotionFeatures } from "@/components/motion/MotionFeatures";
import { pageMetadata } from "@/lib/pageMetadata";
import { RequestLink } from "@/components/RequestLink";
import { portfolio } from "@/data/portfolio";
import { JobMatch } from "@/components/resume/JobMatch";
import { ResumeActions } from "@/components/resume/ResumeActions";
import { ResumeInteractiveExperience } from "@/components/resume/ResumeInteractiveExperience";
import { generateBreadcrumbSchema } from "@/lib/seo";

export const metadata = pageMetadata("/resume/", "Forward Deployment Engineer Résumé", "Read Pritam Chaurasiya’s developer résumé, review skills and projects, download the PDF or request a website quote.");

export default function ResumePage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: `${portfolio.siteUrl}/` },
    { name: "Résumé", url: `${portfolio.siteUrl}/resume/` },
  ]);

  return (
    <MotionFeatures>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="py-10 sm:py-14">
        <div className="editorial-container space-y-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="section-eyebrow">Online Résumé</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{portfolio.resume.pdfNote}</p>
            </div>
            <RequestLink />
            <ResumeActions />
          </div>

          <JobMatch />

          <ResumeInteractiveExperience />
        </div>
      </div>
    </MotionFeatures>
  );
}
