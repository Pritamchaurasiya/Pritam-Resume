"use client";

import { useProjectLanguage } from "./ProjectLanguage";
import { ReplyLink } from "./ReplyLink";
import Link from "@/components/IntentLink";
import { ArrowUpRight } from "lucide-react";

export function RequestLink() {
  const [hi] = useProjectLanguage();
  return (
    <div lang={hi ? "hi" : "en"} className="no-print flex flex-wrap items-center gap-3">
      <Link
        href={hi ? "/request/?lang=hi" : "/request/"}
        className="no-print inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--text)] px-5 text-sm font-semibold text-[var(--bg)] transition-transform hover:-translate-y-0.5"
      >
        {hi ? "वेबसाइट बनवाएँ" : "Request a website"} <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
      <ReplyLink hi={hi} />
    </div>
  );
}
