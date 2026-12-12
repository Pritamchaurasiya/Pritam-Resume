"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { Knot } from "./Knot";

export function HeroSection() {
  const { scrollTo } = useSmoothScroll();
  return (
    <section id="hero" className="studio">
      <div className="editorial-container">
        <div className="bio">
          <Link href="/about/" className="byline">
            <Image src={portfolio.identity.portraitSrc} alt="" width={46} height={46} priority />
            Pritam Chaurasiya · Student developer
          </Link>
          <h1>I build tools<br/>for <em>learning.</em></h1>
          <p>From study planners to interactive games, I design interfaces and build the APIs behind them.</p>
          <div className="actions">
            <button onClick={() => {
              if (location.hash !== "#work") history.pushState(null, "", "#work");
              scrollTo("#work");
            }}>See the work <ArrowDownRight size={19}/></button>
            <Link href="/resume/">Résumé <ArrowUpRight size={18}/></Link>
          </div>
        </div>
        <Knot />
      </div>
    </section>
  );
}
