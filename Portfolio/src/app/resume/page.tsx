import { RequestLink } from "@/components/RequestLink";
import type { Metadata } from "next";
import { portfolio } from "@/data/portfolio";
import { ResumeActions } from "@/components/resume/ResumeActions";
import { ResumeInteractiveExperience } from "@/components/resume/ResumeInteractiveExperience";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "Interactive web résumé and printable A4 CV for Pritam Chaurasiya — Student Developer.",
  alternates: { canonical: "/resume/" },
};

export default function ResumePage() {
  return (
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

        <ResumeInteractiveExperience />
      </div>
    </div>
  );
}
