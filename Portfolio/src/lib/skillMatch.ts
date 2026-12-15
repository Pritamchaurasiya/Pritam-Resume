/**
 * Compares a pasted job description with the skills listed on the résumé.
 * Runs entirely in the browser: the text is never stored or sent anywhere.
 */
interface Term {
  readonly label: string;
  readonly pattern: RegExp;
}

// Whole-term matching, so "Java" is not found inside "JavaScript".
const term = (label: string, source: string, flags = "i"): Term => ({
  label,
  pattern: new RegExp(`(?<![A-Za-z0-9_])(?:${source})(?![A-Za-z0-9_])`, flags),
});

// "Go" and "Node" are ordinary words too: count them only in a list or beside a role.
const IN_A_LIST_OR_ROLE =
  "(?=[^\\S\\r\\n]*(?:[,/);\\r\\n]|$)|\\.(?!\\w)|\\s+(?:[Dd]eveloper|[Ee]ngineer|[Pp]rogramming|[Bb]ackend|[Ss]ervices)\\b)";

const TERMS: readonly Term[] = [
  term("TypeScript", "typescript"),
  term("JavaScript", "javascript|ecmascript|ES6\\+?"),
  term("Python", "python"),
  term("Dart", "dart"),
  term("SQL", "sql"),
  term("HTML", "html5?"),
  term("CSS", "css3?"),
  term("Next.js", "next\\.?js"),
  term("React", "react(?:\\.?js)?(?![\\s-]*native)"),
  term("Tailwind CSS", "tailwind(?:\\s*css)?"),
  term("Flutter", "flutter"),
  term("Accessibility", "accessibility|a11y|wcag|accessible\\s+(?:UI|design|web|interfaces?|components?)"),
  term("Responsive design", "responsive(?=(?:\\s*(?:&|and|,))?(?:\\s+accessible)?\\s+(?:design|web|UI|layouts?|interfaces?))"),
  term("Django", "django"),
  term("REST APIs", "REST(?:ful)?|[Rr]estful|[Rr]est\\s+(?:APIs?|apis?)", ""),
  term("PostgreSQL", "postgres(?:ql)?"),
  term("Redis", "redis"),
  term("Celery", "celery"),
  term("Git", "git|github|gitlab"),
  term("Docker", "docker"),
  term("CI/CD", "ci\\s*/\\s*cd|github actions|continuous integration"),
  term("Cloudflare", "cloudflare"),
  term("Automated testing", "vitest|playwright|unit test(?:s|ing)?|automated test(?:s|ing)?"),
  // Common requirements that may not be on the résumé, reported honestly.
  term("Java", "java"),
  term("C++", "c\\+\\+"),
  term("C# / .NET", "c#|(?:asp)?\\.net"),
  term("Go", `[Gg]o[Ll]ang|Go${IN_A_LIST_OR_ROLE}`, ""),
  term("Rust", "rust"),
  term("PHP", "php|laravel"),
  term("Ruby", "[Rr]uby|Rails", ""),
  term("Swift", "Swift(?:UI)?", ""),
  term("Kotlin", "kotlin"),
  term("React Native", "react[\\s-]*native"),
  term("Angular", "angular(?:\\.?js)?"),
  term("Vue", "vue(?:\\.?js)?"),
  term("Node.js", `(?:NODE|[Nn]ode)[. ]?(?:js|JS|Js)|Node${IN_A_LIST_OR_ROLE}|node(?=\\s+(?:developer|engineer)\\b)`, ""),
  term("GraphQL", "graphql"),
  term("MongoDB", "mongo(?:db)?"),
  term("MySQL", "mysql"),
  term("AWS", "aws|amazon web services"),
  term("Azure", "azure"),
  term("Google Cloud", "gcp|google cloud"),
  term("Kubernetes", "kubernetes|k8s"),
  term("Terraform", "terraform"),
];

export interface JobMatch {
  readonly listed: readonly string[];
  readonly notListed: readonly string[];
}

export function matchJobDescription(
  jobText: string,
  resumeSkills: readonly string[],
): JobMatch {
  const resume = resumeSkills.join(" , ");
  const listed: string[] = [];
  const notListed: string[] = [];
  // Pasted PDFs often carry doubled or non-breaking spaces inside names.
  const job = jobText.replace(/[^\S\r\n]+/g, " ");
  for (const { label, pattern } of TERMS) {
    if (!pattern.test(job)) continue;
    (pattern.test(resume) ? listed : notListed).push(label);
  }
  return { listed, notListed };
}
