import Link from "next/link";
import type { MDXComponents } from "mdx/types";

/**
 * Shared MDX component map used by next-mdx-remote/rsc blog posts.
 * Named getMDXComponents so async Server Components do not trigger hook rules.
 */
export function getMDXComponents(components: MDXComponents = {}): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="mt-8 mb-4 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="mt-8 mb-3 text-2xl font-semibold tracking-tight text-[var(--text)]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-6 mb-2 text-lg font-semibold tracking-tight text-[var(--text)]">
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="my-4 text-base leading-relaxed text-[var(--text-secondary)]">
        {children}
      </p>
    ),
    a: ({ href = "#", children }) => {
      const isExternal = /^https?:\/\//i.test(href);
      if (isExternal) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 transition-colors hover:decoration-[var(--accent)]"
          >
            {children}
          </a>
        );
      }
      return (
        <Link
          href={href}
          className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 transition-colors hover:decoration-[var(--accent)]"
        >
          {children}
        </Link>
      );
    },
    ul: ({ children }) => (
      <ul className="my-4 list-disc space-y-1.5 pl-6 text-base text-[var(--text-secondary)]">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-4 list-decimal space-y-1.5 pl-6 text-base text-[var(--text-secondary)]">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="my-6 rounded-r-xl border-l-4 border-[var(--accent)] bg-[var(--surface)] px-4 py-2.5 italic text-[var(--text-secondary)]">
        {children}
      </blockquote>
    ),
    code: ({ children, className }) => {
      if (!className) {
        return (
          <code className="rounded bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-xs text-[var(--text)]">
            {children}
          </code>
        );
      }
      return <code className={className}>{children}</code>;
    },
    pre: ({ children }) => (
      <pre className="my-5 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--dark-surface)] p-4 font-mono text-xs text-[var(--dark-text)]">
        {children}
      </pre>
    ),
    hr: () => <hr className="my-8 border-t border-[var(--border)]" />,
    table: ({ children }) => (
      <div className="my-6 overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full border-collapse text-left text-sm">
          {children}
        </table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border-b border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border-t border-[var(--border)] px-4 py-2.5 text-[var(--text-secondary)]">
        {children}
      </td>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold text-[var(--text)]">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic text-[var(--text)]">{children}</em>
    ),
    ...components,
  };
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return getMDXComponents(components);
}
