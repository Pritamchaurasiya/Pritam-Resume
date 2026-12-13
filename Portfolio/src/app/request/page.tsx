import { pageMetadata } from "@/lib/pageMetadata";
import { Suspense } from "react";
import { PresetBrief } from "./WebsiteBrief";
import { portfolio } from "@/data/portfolio";
import "./brief.css";
export const metadata = pageMetadata(
  "/request/",
  "Request a Website Quote",
  "Describe your business, pages, budget and launch date. Send Pritam Chaurasiya a website project brief in English or Hindi.",
);
// An editable fallback could lose early keystrokes when the URL presets load.
function BriefLoading() {
  return (
    <div className="brief">
      <div className="editorial-container">
        <aside>
          <div className="brief-top">
            <span>PROJECT BRIEF</span>
          </div>
          <h1>
            Request a website<span>.</span>
          </h1>
          <p>
            Tell me what your visitors should be able to do. I’ll review the
            scope before quoting a price.
          </p>
        </aside>
        <section className="brief-loading">
          <h2>Loading your form…</h2>
          <p lang="hi">फ़ॉर्म खुल रहा है। आप अपनी ज़रूरतें ईमेल से भी भेज सकते हैं।</p>
          <a className="brief-mail" href={"mailto:" + portfolio.contact.email}>
            Email Pritam · {portfolio.contact.email}
          </a>
          <div aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </section>
      </div>
    </div>
  );
}

export default function RequestPage() {
  return (
    <Suspense fallback={<BriefLoading />}>
      <PresetBrief />
    </Suspense>
  );
}
