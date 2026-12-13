import { portfolio } from "@/data/portfolio";

export type AssistantLanguage = "en" | "hi";

export interface SuggestedQuestion {
  id: string;
  labelEn: string;
  labelHi: string;
}

export interface AssistantReply {
  text: string;
  links?: Array<{ label: string; href: string; external?: boolean }>;
}

export const suggestedQuestions: SuggestedQuestion[] = [
  {
    id: "about-pritam",
    labelEn: "Tell me about Pritam.",
    labelHi: "Pritam ke baare me batao.",
  },
  {
    id: "what-is-learninghub",
    labelEn: "What is LearningHub?",
    labelHi: "LearningHub kya hai?",
  },
  {
    id: "project-tech",
    labelEn: "Which technologies are documented in his project?",
    labelHi: "LearningHub me kaun-si technologies use hui hain?",
  },
  {
    id: "contact-pritam",
    labelEn: "How can I contact him?",
    labelHi: "Unse contact kaise karein?",
  },
  {
    id: "github-repo",
    labelEn: "Show me the GitHub repository.",
    labelHi: "GitHub repository dikhao.",
  },
];

const lh = portfolio.projects[0]!;

export function detectQueryLanguage(query: string, preferred: AssistantLanguage): AssistantLanguage {
  const lower = query.toLowerCase();
  const hinglishMarkers = [
    "kya",
    "kaun",
    "kaise",
    "batao",
    "baare",
    "dikhao",
    "hai",
    "hain",
    "tum",
    "mera",
    "unse",
    "karo",
    "karun",
    "karein",
    "chahiye",
    "kahan",
  ];
  if (hinglishMarkers.some((word) => new RegExp(`\\b${word}\\b`, "i").test(lower))) {
    return "hi";
  }
  const englishMarkers = /\b(how|what|who|where|when|why|which|show|tell|can|do|does|is|are|the|me)\b/i;
  if (englishMarkers.test(lower)) {
    return "en";
  }
  return preferred;
}

export function getAssistantReply(rawQuery: string, preferredLang: AssistantLanguage = "en"): AssistantReply {
  const query = rawQuery.trim();
  const lang = detectQueryLanguage(query, preferredLang);
  const q = query.toLowerCase();

  if (!query) {
    return {
      text:
        lang === "hi"
          ? "Kuch poochho — jaise Pritam ke baare me, LearningHub, tech stack, ya contact details."
          : "Ask me about Pritam, LearningHub, his documented tech stack, résumé, or how to get in touch.",
    };
  }

  if (q.includes("github") || q.includes("repo") || q.includes("source code")) {
    return {
      text:
        lang === "hi"
          ? `Pritam ka GitHub profile ${portfolio.contact.githubHandle} par hai, aur featured project LearningHub ka source repository GitHub par available hai.`
          : `Pritam's GitHub profile is at ${portfolio.contact.githubHandle}, and the LearningHub repository is public on GitHub.`,
      links: [
        { label: "GitHub Profile", href: portfolio.contact.githubUrl, external: true },
        { label: "LearningHub Repo", href: lh.githubUrl ?? portfolio.contact.githubUrl, external: true },
      ],
    };
  }

  if (
    q.includes("whatsapp") ||
    q.includes("whats app") ||
    q.includes("वॉट्सऐप") ||
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("linkedin") ||
    q.includes("reach") ||
    q.includes("connect") ||
    q.includes("sampark")
  ) {
    return {
      text:
        lang === "hi"
          ? `WhatsApp par jawab ke liye form bharein. Aap Pritam ko direct email (${portfolio.contact.email}) bhej sakte hain, ya LinkedIn aur GitHub par connect kar sakte hain.`
          : `Request a WhatsApp reply using the short form. You can also reach Pritam directly at ${portfolio.contact.email}, or connect via LinkedIn and GitHub.`,
      links: [
        { label: lang === "hi" ? "WhatsApp पर जवाब माँगें" : "Request a WhatsApp reply", href: lang === "hi" ? "/request/?via=whatsapp&lang=hi" : "/request/?via=whatsapp" },
        { label: `Email ${portfolio.contact.email}`, href: `mailto:${portfolio.contact.email}`, external: true },
        { label: "LinkedIn", href: portfolio.contact.linkedinUrl, external: true },
        { label: "Contact Page", href: "/contact/" },
      ],
    };
  }

  if (
    q.includes("tech") ||
    q.includes("stack") ||
    q.includes("framework") ||
    q.includes("language") ||
    q.includes("django") ||
    q.includes("flutter")
  ) {
    const stackList = lh.technologies.join(", ");
    return {
      text:
        lang === "hi"
          ? `LearningHub repository me yeh documented technologies hain: ${stackList}. Yeh portfolio khud Next.js 16, React, TypeScript aur Tailwind CSS me bana hai.`
          : `Documented technologies in the LearningHub repository include: ${stackList}. This portfolio itself is built with Next.js 16 App Router, React, TypeScript, and Tailwind CSS.`,
      links: [
        { label: "Inspect Work Details", href: "/work/" },
        { label: "See Colophon", href: "/colophon/" },
      ],
    };
  }

  if (q.includes("learninghub") || q.includes("learning hub") || q.includes("project") || q.includes("demo")) {
    return {
      text:
        lang === "hi"
          ? `LearningHub ek e-learning platform project hai jo structured courses, interactive ebooks, assessments aur AI-assisted tutoring explore karta hai. Iska live demo Cloudflare Pages par available hai aur status abhi "in-progress" rakha gaya hai taaki sab claims repository ke actual code se match karein.`
          : `${lh.description} The repository organizes Django REST Framework domain apps (users, courses, ebooks, tests_engine, ai_tutor, gamification) alongside Flutter and React web workspaces, with a public demo on Cloudflare Pages. It is marked honestly as in-progress.`,
      links: [
        { label: "Live Demo", href: lh.liveUrl ?? "#", external: true },
        { label: "Source Repository", href: lh.githubUrl ?? "#", external: true },
        { label: "View Work Page", href: "/work/" },
      ],
    };
  }

  if (q.includes("blog") || q.includes("article") || q.includes("rss") || q.includes("writing")) {
    return {
      text:
        lang === "hi"
          ? "Pritam ke technical articles /blog par available hain (jaise LearningHub architecture aur workflow breakdown), aur /feed.xml RSS feed bhi export hota hai."
          : "You can read technical articles on /blog/ (covering LearningHub architecture and workflow verification) or subscribe via the static RSS feed at /feed.xml.",
      links: [
        { label: "Read Blog", href: "/blog/" },
        { label: "RSS Feed", href: "/feed.xml", external: true },
      ],
    };
  }

  if (q.includes("approach") || q.includes("workflow") || q.includes("cli") || q.includes("terminal") || q.includes("colophon")) {
    return {
      text:
        lang === "hi"
          ? "/approach page par 4-stage philosophy aur 19-step engineering workflow diya hai, aur /colophon par design tokens + interactive CLI inspector milta hai."
          : "Check /approach/ for the 4-stage methodology and interactive 19-step lifecycle, or visit /colophon/ for architecture notes and the interactive CLI inspector.",
      links: [
        { label: "19-Step Approach", href: "/approach/" },
        { label: "Colophon & CLI", href: "/colophon/" },
      ],
    };
  }

  if (q.includes("playground") || q.includes("tool") || q.includes("theme") || q.includes("pomodoro") || q.includes("contrast")) {
    return {
      text:
        lang === "hi"
          ? "/playground par client-side Pomodoro Timer, Unit Converter, WCAG Contrast Checker, JSON Formatter, terminal CLI aur live Theme Studio sab ek saath milte hain."
          : "Visit /playground/ for browser-based tools (Pomodoro Timer, Unit Converter, WCAG Contrast Checker, JSON Formatter), the interactive terminal CLI, and live Theme Studio controls.",
      links: [
        { label: "Open Playground", href: "/playground/" },
        { label: "Open Games", href: "/games/" },
      ],
    };
  }

  if (q.includes("letter") || q.includes("now") || q.includes("uses") || q.includes("note")) {
    return {
      text:
        lang === "hi"
          ? "Aap /letter (personal manifesto), /now (current focus), /uses (daily setup), aur /notes (short learning notes) pages explore kar sakte hain."
          : "You can read Pritam's personal manifesto on /letter/, see current priorities on /now/, inspect daily tools on /uses/, and expand quick takeaways on /notes/.",
      links: [
        { label: "Letter", href: "/letter/" },
        { label: "Now", href: "/now/" },
        { label: "Notes", href: "/notes/" },
        { label: "Uses", href: "/uses/" },
      ],
    };
  }

  if (q.includes("game") || q.includes("arcade") || q.includes("play") || q.includes("pi rush")) {
    return {
      text:
        lang === "hi"
          ? "Portfolio me /games arcade hai jahan 4 interactive games hain: featured Pi Rush (60s math/memory/tap sprint), Reaction Timer, Memory Match, aur Orbit Dodge."
          : "The /games/ playground hosts four lazy-loaded browser games: Pi Rush (60s 3-round brain arcade), Reaction Timer, Memory Match, and Orbit Dodge (with local best scores).",
      links: [{ label: "Open Arcade", href: "/games/" }],
    };
  }

  if (
    q.includes("pritam") ||
    q.includes("who") ||
    q.includes("about") ||
    q.includes("student") ||
    q.includes("education") ||
    q.includes("resume") ||
    q.includes("cv")
  ) {
    return {
      text:
        lang === "hi"
          ? `${portfolio.identity.fullName} ek Forward Deployment Engineer hain. Woh aapke saath enquiries, bookings aur orders ka process samajhte hain, website banate hain aur launch se pehle use test karte hain. Printable résumé /resume par dekha ja sakta hai.`
          : `${portfolio.identity.aboutSupporting} Explore my projects or open my printable résumé.`,
      links: [
        { label: "About Page", href: "/about/" },
        { label: "Online Résumé", href: "/resume/" },
      ],
    };
  }

  return {
    text:
      lang === "hi"
        ? "Main Portfolio Guide hoon. Aap Pritam, LearningHub, tech stack, résumé, games ya contact ke baare me poochh sakte hain."
        : "I'm Portfolio Guide. Ask about Pritam, LearningHub, documented technologies, his résumé, or contact options.",
    links: [
      { label: "Explore Work", href: "/work/" },
      { label: "View Résumé", href: "/resume/" },
      { label: "Contact", href: "/contact/" },
    ],
  };
}

// A website request can be answered locally. Never put chat text into the URL.
export function projectEnquiry(
  query: string,
  preferred: AssistantLanguage,
): AssistantReply | null {
  const site =
    /\b(?:web\s*site|site|web app|online store|portfolio|landing page|e-?commerce)\b|वेबसाइट|पोर्टफोलियो|ऑनलाइन दुकान|वेब ऐप/i;
  const intent =
    /\b(?:need|want|hire|quote|cost|price|pricing|budget|estimate|order|chahiy[ae]|banwa\w*|banva\w*|kitn[aei]|kharcha|paisa)\b|build (?:me|a|my)|बनवा|बनानी|बनाना|चाहिए|खर्च|कीमत|कितन|बजट/i;
  if (!(site.test(query) && intent.test(query))) return null;
  const hi =
    preferred === "hi" ||
    /[\u0900-\u097f]|\b(?:banwa\w*|banva\w*|chahiy[ae]|kitn[aei]|kharcha)\b/i.test(
      query,
    );
  const kinds = [
    [/online (?:store|shop)|e-?commerce|दुकान|स्टोर/i, "store"],
    [/education|coaching|school|learning|कोचिंग|स्कूल|पढ़ाई/i, "education"],
    [/booking|appointment|बुकिंग/i, "booking"],
    [/portfolio|पोर्टफोलियो/i, "portfolio"],
    [/business|व्यवसाय/i, "business"],
    [/web app|वेब ऐप/i, "app"],
    [/landing page|लैंडिंग पेज/i, "landing"],
    [/blog|ब्लॉग/i, "blog"],
  ] as const;
  const type = kinds.find(([pattern]) => pattern.test(query))?.[1];
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (hi) params.set("lang", "hi");
  return {
    text: hi
      ? "वेबसाइट पर लोग क्या कर सकें और कब तक चाहिए? नीचे फ़ॉर्म में बताइए। बजट अभी तय नहीं है तो उसे खाली छोड़ सकते हैं। प्रीतम ज़रूरतें देखकर कीमत बताएँगे।"
      : "Tell Pritam what visitors should be able to do and when you need the site. You can leave the budget blank and ask for an estimate.",
    links: [
      {
        label: hi ? "वेबसाइट का विवरण भरें" : "Start a project brief",
        href: "/request/" + (params.toString() ? "?" + params.toString() : ""),
      },
    ],
  };
}
