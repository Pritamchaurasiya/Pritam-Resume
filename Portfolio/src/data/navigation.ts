import type { NavItem } from "@/types/portfolio";

export const primaryNav: NavItem[] = [
  { label: "Request a website", href: "/request/", description: "Share a brief and request a quote" },
  { label: "Work", href: "/work/", description: "Featured projects & verified architecture" },
  { label: "Letter", href: "/letter/", description: "A personal letter, not a pitch" },
  { label: "Now", href: "/now/", description: "What I am focused on right now" },
  { label: "Notes", href: "/notes/", description: "Short engineering & product notes" },
  { label: "Blog", href: "/blog/", description: "Articles on development & learning" },
  { label: "Playground", href: "/playground/", description: "Tools, terminal CLI & Theme Studio" },
  { label: "Uses", href: "/uses/", description: "Daily setup & development tools" },
  { label: "About", href: "/about/", description: "Background, education & interests" },
  { label: "Approach", href: "/approach/", description: "How ideas become reliable products" },
  { label: "Résumé", href: "/resume/", description: "Printable online CV (A4 ready)" },
  { label: "Contact", href: "/contact/", description: "Email, inquiry composer & FAQ" },
];

export const footerExploreNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work/" },
  { label: "Letter", href: "/letter/" },
  { label: "Now", href: "/now/" },
  { label: "Blog", href: "/blog/" },
  { label: "Notes", href: "/notes/" },
  { label: "About", href: "/about/" },
  { label: "Approach", href: "/approach/" },
];

export const footerMoreNav: NavItem[] = [
  { label: "Request a website", href: "/request/" },
  { label: "Playground", href: "/playground/" },
  { label: "Uses", href: "/uses/" },
  { label: "Games", href: "/games/" },
  { label: "Résumé", href: "/resume/" },
  { label: "QR & Share", href: "/qr/" },
  { label: "Colophon", href: "/colophon/" },
  { label: "Contact", href: "/contact/" },
];
