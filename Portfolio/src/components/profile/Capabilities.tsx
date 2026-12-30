import { portfolio } from "@/data/portfolio";
import s from "./Profile.module.css";

/* One line drawing per practice area, in the order of portfolio.capabilities. */
const drawings = [
  // Stacked layers: data.
  <svg key="data" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 4 44 14 24 24 4 14Z" />
    <path d="M9 20.5 4 23l20 10 20-10-5-2.5" />
    <path d="M9 29.5 4 32l20 10 20-10-5-2.5" />
  </svg>,
  // Page wireframe: interface.
  <svg key="interface" viewBox="0 0 48 48" aria-hidden="true">
    <rect x="3" y="5" width="42" height="38" rx="3" />
    <path d="M3 13h42M8 9h.5M12 9h.5M16 9h.5" />
    <path d="M9 18h30v12H9zM9 18l30 12M39 18 9 30M9 35h13M26 35h13M9 39h9M26 39h9" />
  </svg>,
  // Nested shells: environments from local to production.
  <svg key="shipping" viewBox="0 0 48 48" aria-hidden="true">
    <rect x="4" y="4" width="40" height="40" rx="11" />
    <rect x="13" y="13" width="22" height="22" rx="7" />
    <rect x="19.5" y="19.5" width="9" height="9" rx="4" />
  </svg>,
];

export function Capabilities() {
  const { title, intro } = portfolio.capabilitiesIntro;

  return (
    <section aria-label="Technical skills by area" className={s.capabilities}>
      <div className="editorial-container">
        <p className={s.eyebrow}>Capabilities</p>
        <h2 className={s.title}>{title}</h2>
        <p className={s.lead}>{intro}</p>

        <div className={s.cards}>
          {portfolio.capabilities.map((capability, index) => (
            <article key={capability.number} className={s.card}>
              <div className={s.cardTop}>
                <b aria-hidden="true">{capability.number}</b>
                {drawings[index]}
              </div>
              <h3>{capability.title}</h3>
              <p>{capability.summary}</p>
              <ul className={s.chips}>
                {capability.projectStack.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
