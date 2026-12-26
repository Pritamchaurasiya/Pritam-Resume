"use client";

import Image from "next/image";
import { AudioLines, Check } from "lucide-react";
import styles from "./DesignPreview.module.css";

export const looks = [
  {
    id: "paper",
    name: "Paper",
    description: "Warm ivory, classic serif",
    hindi: "क्रीम रंग और क्लासिक अक्षर",
  },
  {
    id: "pulse",
    name: "Pulse",
    description: "Bold type, electric lilac",
    hindi: "बैंगनी रंग और बड़े अक्षर",
  },
  {
    id: "noir",
    name: "Noir",
    description: "Deep black, copper light",
    hindi: "गहरी काली पृष्ठभूमि और ताँबे की चमक",
  },
] as const;

export type Look = (typeof looks)[number];
export function getLook(value: string | null) {
  return looks.find((look) => look.id === value);
}

export function LookPicker({
  selected,
  hi,
  onChoose,
}: {
  selected?: Look;
  hi: boolean;
  onChoose: (value: Look) => void;
}) {
  return (
    <div
      role="group"
      className={styles.picker}
      aria-label={hi ? "डिज़ाइन चुनें" : "Design style"}
    >
      {looks.map((look) => (
        <button
          type="button"
          key={look.id}
          data-look={look.id}
          onClick={() => onChoose(look)}
          aria-pressed={selected?.id === look.id}
          aria-label={look.name}
          title={hi ? look.hindi : look.description}
        >
          <span className={styles.chips} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span lang="en">{look.name}</span>
          {selected?.id === look.id && (
            <Check size={15} strokeWidth={2.6} aria-hidden="true" />
          )}
        </button>
      ))}
    </div>
  );
}

// A single illustration stays mounted as the typography, set and framing change.
// The example is a non-interactive design study, separate from the order controls.
export function DesignPreview({
  look,
  phone = false,
  hi,
  eager = false,
}: {
  look: Look;
  phone?: boolean;
  hi: boolean;
  eager?: boolean;
}) {
  return (
    <div
      className={styles.sample}
      data-look={look.id}
      data-phone={phone}
      role="img"
      aria-label={
        hi
          ? `नारंगी हेडफ़ोन की नमूना वेबसाइट, ${look.name} डिज़ाइन। ${look.hindi}`
          : `Sample website for orange headphones in the ${look.name} style. ${look.description}.`
      }
    >
      <div className={styles.poster} aria-hidden="true" lang="en">
        <div className={styles.halo} />
        <div className={styles.imprint}>
          <AudioLines strokeWidth={2.5} />
          forma
        </div>
        <div className={styles.edition}>AUDIO SERIES　 /　 01</div>
        <div key={look.id} className={styles.headline}>
          <span>Sound</span>
          <em>in colour.</em>
        </div>
        <picture>
          {process.env.NODE_ENV === "production" && (
            <source
              type="image/webp"
              srcSet="/images/studio-headphones-220.webp 220w, /images/studio-headphones-340.webp 340w, /images/studio-headphones-460.webp 460w, /images/studio-headphones-560.webp 560w, /images/studio-headphones.webp 750w"
              sizes="(max-width:800px) 42vw, (max-width:1150px) 26vw, 315px"
            />
          )}
          <Image
            src="/images/studio-headphones.webp"
            width={750}
            height={750}
            alt=""
            loading={eager ? "eager" : "lazy"}
            draggable={false}
            className={styles.product}
          />
        </picture>
        <div className={styles.tag}>
          <i />
          Tangerine
        </div>
        <div className={styles.serial}>S–01　 /　 WIRELESS</div>
      </div>
    </div>
  );
}
