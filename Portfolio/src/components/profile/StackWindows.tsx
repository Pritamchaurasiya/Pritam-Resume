import { portfolio } from "@/data/portfolio";
import s from "./Profile.module.css";

export function StackWindows() {
  const { title, intro, groups } = portfolio.stack;

  return (
    <section aria-labelledby="stack-title" className="border-t border-[var(--border)] pt-12">
      <p className={s.eyebrow}>Stack</p>
      <h2 id="stack-title" className={s.title}>
        {title}
      </h2>
      <p className={s.lead}>{intro}</p>

      <div className={`${s.windows} mt-8`}>
        {[0, 1].map((column) => (
          <div key={column} className={s.column}>
            {groups.map((group, order) =>
              order % 2 === column ? (
                <article key={group.file} className={s.window} style={{ order }}>
                  <div className={s.bar} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <span>{group.file}</span>
                  </div>
                  <div className={s.body}>
                    <h3>{group.title}</h3>
                    <ul>
                      {group.items.map((item, index) => (
                        <li key={item.name}>
                          <b aria-hidden="true">{String(index + 1).padStart(2, "0")}</b>
                          <span>{item.name}</span>
                          <em>{item.tag}</em>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ) : null,
            )}
          </div>
        ))}
      </div>

      <p className="mt-6 text-sm text-[var(--text-secondary)]">
        <span className="font-semibold text-[var(--text)]">Currently deepening:</span>{" "}
        {portfolio.resume.skills.currentlyDeepening.join(", ")}.
      </p>
    </section>
  );
}
