import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function RequestLink() {
  return (
    <Link
      href="/request/"
      className="no-print inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--text)] px-5 text-sm font-semibold text-[var(--bg)] transition-transform hover:-translate-y-0.5"
    >
      Request a website <ArrowUpRight size={18} aria-hidden="true" />
    </Link>
  );
}
