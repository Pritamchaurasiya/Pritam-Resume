"use client";

import Link from "@/components/IntentLink";
import { useProjectLanguage } from "./ProjectLanguage";
import { ReplyLink } from "./ReplyLink";
import { useState } from "react";
import {
  ArrowUpRight,
  PanelsTopLeft,
  ShoppingBag,
  GraduationCap,
  CodeXml,
  Monitor,
  Columns2,
  ChevronsLeftRight,
  Smartphone,
} from "lucide-react";
import { Reveal } from "./motion/Reveal";
import { websiteTypes } from "@/data/websiteTypes";
import { DesignPreview, LookPicker, looks, type Look } from "./DesignPreview";
import s from "./StartProject.module.css";

const offers = [
  ["business", PanelsTopLeft],
  ["store", ShoppingBag],
  ["education", GraduationCap],
  ["app", CodeXml],
] as const;

function ComparePreview({
  left,
  right,
  phone,
  hi,
}: {
  left: Look;
  right: Look;
  phone: boolean;
  hi: boolean;
}) {
  const [split, setSplit] = useState(50);
  return (
    <div className={s.comparison}>
      <DesignPreview look={right} hi={hi} phone={phone} />
      <div
        className={s.overlay}
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      >
        <DesignPreview look={left} hi={hi} phone={phone} />
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={split}
        aria-label={hi ? "दोनों डिज़ाइन की तुलना करें" : "Compare designs"}
        aria-valuetext={`${left.name} ${split}%, ${right.name} ${100 - split}%`}
        onChange={(event) => setSplit(event.currentTarget.valueAsNumber)}
      />
      <div
        className={s.divider}
        style={{ left: split + "%" }}
        aria-hidden="true"
      >
        <ChevronsLeftRight size={20} />
      </div>
    </div>
  );
}

export function StartProject() {
  const [look, setLook] = useState<Look>(looks[0]);
  const [previous, setPrevious] = useState<Look>(looks[1]);
  const [compare, setCompare] = useState(false);
  function choose(value: Look) {
    if (look === value) return;
    setPrevious(look);
    setLook(value);
  }
  // Face both products into the split instead of hiding both at the midpoint.
  const [left, right] =
    looks.indexOf(look) > looks.indexOf(previous)
      ? [look, previous]
      : [previous, look];
  const [phone, setPhone] = useState(false);
  const [hi, setHi] = useProjectLanguage();
  const lang = hi ? "lang=hi&" : "";
  return (
    <section
      id="design"
      className={s.section}
      lang={hi ? "hi" : "en"}
      aria-labelledby="start-title"
    >
      <div className="editorial-container">
        <Reveal className={s.workspace}>
          <div className={s.intro}>
            <div className={s.kicker}>
              <span>{hi ? "डिज़ाइन स्टूडियो" : "Design studio"}</span>
              <button
                type="button"
                lang={hi ? "en" : "hi"}
                onClick={() => setHi(!hi)}
              >
                {hi ? "English" : "हिन्दी"}
              </button>
            </div>
            <h2 tabIndex={-1} id="start-title">
              {hi ? (
                <>
                  अपना <em>डिज़ाइन चुनें।</em>
                </>
              ) : (
                <>
                  Find your <em>style.</em>
                </>
              )}
            </h2>
            <p>
              {hi
                ? "एक ही दुकान के तीन डिज़ाइन देखें। जो पसंद आए उसे अपनी वेबसाइट के अनुरोध में जोड़ें।"
                : "Try three looks for the same sample shop. Choose a favourite to include in your website request."}
            </p>
          </div>
          <div className={s.choice}>
            <LookPicker selected={look} onChoose={choose} hi={hi} />
            <p aria-live="polite" aria-atomic="true">
              {hi ? look.hindi : look.description}
            </p>
          </div>
          <div className={s.display}>
            <div className={s.toolbar}>
              <span aria-live="polite" aria-atomic="true">
                {compare ? (
                  <>
                    {look === left ? <b>{left.name}</b> : left.name} <i>/</i>{" "}
                    {look === right ? <b>{right.name}</b> : right.name}
                  </>
                ) : (
                  <>
                    {hi ? "नमूना" : "Preview"} <i>/</i>{" "}
                    <b lang="en">{look.name}</b>
                  </>
                )}
              </span>
              <button
                className={s.compare}
                type="button"
                aria-pressed={compare}
                onClick={() => setCompare(!compare)}
              >
                <Columns2 size={16} aria-hidden="true" />
                {hi ? "तुलना" : "Compare"}
              </button>
              <div
                role="group"
                aria-label={hi ? "स्क्रीन का आकार" : "Preview size"}
              >
                <button
                  type="button"
                  aria-label={hi ? "डेस्कटॉप" : "Desktop preview"}
                  aria-pressed={!phone}
                  onClick={() => setPhone(false)}
                >
                  <Monitor size={18} />
                </button>
                <button
                  type="button"
                  aria-label={hi ? "मोबाइल" : "Phone preview"}
                  aria-pressed={phone}
                  onClick={() => setPhone(true)}
                >
                  <Smartphone size={18} />
                </button>
              </div>
            </div>
            <div className={s.stage}>
              <div
                className={s.frame}
                data-format={phone ? "phone" : "desktop"}
              >
                {compare ? (
                  <ComparePreview
                    left={left}
                    right={right}
                    phone={phone}
                    hi={hi}
                  />
                ) : (
                  <DesignPreview look={look} hi={hi} phone={phone} />
                )}
              </div>
            </div>
          </div>
          <div className={s.launch}>
            <Link
              className={s.primary}
              href={`/request/?${lang}style=${look.id}`}
            >
              {hi
                ? `${look.name} डिज़ाइन के साथ आगे बढ़ें`
                : `Use the ${look.name} style`}{" "}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <ReplyLink hi={hi} styleId={look.id} />
            <Link href={hi ? "/request/?lang=hi" : "/request/"}>
              {hi ? "बिना डिज़ाइन चुने आगे बढ़ें" : "Skip style selection"}
            </Link>
          </div>
        </Reveal>
        <div className={s.quick}>
          <p>{hi ? "या वेबसाइट का प्रकार चुनें" : "Or start with a website type"}</p>
          <div className={`site-options ${s.types}`}>
            {offers.map(([slug, Icon]) => {
              const site = websiteTypes.find(([id]) => slug === id)!;
              return (
                <Link
                  key={slug}
                  href={`/request/?${lang}type=${slug}`}
                >
                  <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {hi
                      ? site[2]
                      : slug === "business"
                        ? "Business website"
                        : site[1]}
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
