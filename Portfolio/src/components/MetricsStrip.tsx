import { portfolio } from "@/data/portfolio";
import { Database, PanelsTopLeft, GitBranch, Plus } from "lucide-react";
import s from "./ApproachSection.module.css";

const icons = [Database, PanelsTopLeft, GitBranch];
export function MetricsStrip() {
  return (
    <section aria-label="Technical skills by area" className={s.stack}>
      <div className="editorial-container">
        <h2>Tools I use</h2>
        <div className={s.tools}>
          {portfolio.capabilities.map((cap) => {
            const Icon = icons[Number(cap.number) - 1] ?? PanelsTopLeft;
            return (
              <details key={cap.number}>
                <summary>
                  <Icon size={19} aria-hidden="true" />
                  {cap.title}
                  <Plus size={17} aria-hidden="true" />
                </summary>
                <p>{cap.summary}</p>
                <ul>
                  {cap.projectStack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
