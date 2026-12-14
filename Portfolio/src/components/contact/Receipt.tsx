"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Download } from "lucide-react";
import { portfolio } from "@/data/portfolio";
import styles from "./Receipt.module.css";

// A server reference is public to the submitter. Do not include the brief,
// address, phone number or delivery ticket in a download or mailto URL.
export function Receipt({
  reference,
  channel,
  hindi = false,
}: {
  reference: string;
  channel?: string;
  hindi?: boolean;
}) {
  const [copy, setCopy] = useState<"ready" | "copied" | "manual">("ready");
  const t = (en: string, hi: string) => (hindi ? hi : en);
  const title = channel
    ? t("Website request", "वेबसाइट का अनुरोध")
    : t("Contact message", "संपर्क संदेश");
  const response =
    channel === "WhatsApp"
      ? t(
          "I’ll review your project and reply on WhatsApp.",
          "आपका प्रोजेक्ट देखने के बाद मैं WhatsApp पर जवाब दूँगा।",
        )
      : channel === "Phone"
        ? t(
            "I’ll review your project and call the number you shared.",
            "आपका प्रोजेक्ट देखने के बाद मैं आपके दिए नंबर पर कॉल करूँगा।",
          )
        : t(
            "I’ll read your message and reply by email.",
            "आपका संदेश पढ़ने के बाद मैं ईमेल से जवाब दूँगा।",
          );
  const followUp =
    "mailto:" +
    portfolio.contact.email +
    "?subject=" +
    encodeURIComponent(title + " · " + reference);
  const file = [
    portfolio.identity.fullName,
    title,
    reference,
    response,
    portfolio.contact.email,
  ].join("\n");
  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopy("copied");
    } catch {
      setCopy("manual");
    }
  }
  return (
    <div className={styles.receipt}>
      <div className={styles.heading}>
        <span className={styles.seal} aria-hidden="true">
          <Check size={24} strokeWidth={2.5} />
        </span>
        <div>
          <strong>
            {channel
              ? t("Saved in my inbox", "अनुरोध सहेज लिया गया")
              : t("Message received", "संदेश मिल गया")}
          </strong>
          <p>{response}</p>
        </div>
      </div>
      <div className={styles.stub}>
        <span>{t("Reference for follow-up", "आगे संपर्क करने के लिए नंबर")}</span>
        <code dir="ltr">{reference}</code>
        <div className={styles.tools}>
          <button type="button" onClick={copyReference}>
            {copy === "copied" ? <Check size={16} /> : <Copy size={16} />}
            {copy === "copied"
              ? t("Copied", "कॉपी हो गया")
              : t("Copy reference", "नंबर कॉपी करें")}
          </button>
          <a
            download={"Pritam-" + reference.slice(0, 8) + ".txt"}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(file)}
          >
            <Download size={16} />
            {t("Save receipt", "रसीद सेव करें")}
          </a>
        </div>
        <span aria-live="polite">
          {copy === "manual"
            ? t(
                "Select the reference above to copy it.",
                "ऊपर का नंबर चुनकर कॉपी करें।",
              )
            : ""}
        </span>
      </div>
      <a className={styles.follow} href={followUp}>
        {t("Add a detail by email", "ईमेल पर और जानकारी दें")}
        <ArrowUpRight size={16} />
      </a>
    </div>
  );
}
