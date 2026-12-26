"use client";
import { useRef, useState } from "react";
import { useProjectLanguage } from "@/components/ProjectLanguage";
import { usePrepareIntake } from "@/components/contact/usePrepareIntake";
import { useSearchParams } from "next/navigation";
import { sitePlans } from "@/data/sitePlans";
import { websiteTypes } from "@/data/websiteTypes";
import Link from "@/components/IntentLink";
import {
  ArrowRight,
  Check,
  ArrowLeft,
  MessageCircle,
  PenLine,
} from "lucide-react";
import { notifyOwner } from "@/lib/notifyOwner";
import { Receipt } from "@/components/contact/Receipt";
import { getApiBaseUrl, isIntakeReceipt } from "@/lib/api";
import { portfolio } from "@/data/portfolio";
import {
  DesignPreview,
  LookPicker,
  getLook,
  type Look,
} from "@/components/DesignPreview";
import { examples } from "./examples";

const initial = {
  name: "",
  email: "",
  mobile: "",
  preferred_contact: "Email",
  business: "",
  site_type: "",
  pages: "Not sure",
  assets: "Need guidance",
  requirements: "",
  reference_url: "",
  budget_inr: "",
  deadline: "",
  trap: "",
};
type Key = keyof typeof initial;
const stages = [
  ["Contact", "संपर्क"],
  ["Website", "वेबसाइट"],
  ["Budget", "बजट"],
  ["Review", "जाँचें"],
];
const features = [
  "Contact form",
  "WhatsApp",
  "Online payments",
  "Shopping cart",
  "Bookings",
  "User login",
  "Admin panel",
  "Blog",
  "Hindi & English",
  "Search / SEO",
  "Domain & hosting",
  "Maintenance",
];
const sites = websiteTypes.map(([, name]) => name);
const hindiLabels: Record<string, string> = {
  ...Object.fromEntries(websiteTypes.map(([, name, hi]) => [name, hi])),
  "Contact form": "संपर्क फ़ॉर्म",
  "Online payments": "ऑनलाइन भुगतान",
  "Shopping cart": "शॉपिंग कार्ट",
  Bookings: "बुकिंग",
  "User login": "यूज़र लॉगिन",
  "Admin panel": "एडमिन पैनल",
  "Hindi & English": "हिन्दी और अंग्रेज़ी",
  "Search / SEO": "सर्च और SEO",
  "Domain & hosting": "डोमेन और होस्टिंग",
  Maintenance: "रखरखाव",
  "Not sure": "अभी तय नहीं",
  Ready: "तैयार है",
  "Need guidance": "सलाह चाहिए",
  "Partially ready": "कुछ तैयार है",
  "Need everything": "सभी चीज़ें बनवानी हैं",
  Phone: "फ़ोन",
  Email: "ईमेल",
};

export function PresetBrief() {
  const params = useSearchParams();
  const plan = sitePlans.find(({ id }) => id === params.get("plan"));
  const type = plan?.id ?? params.get("type");
  const preset = websiteTypes.find(([key]) => key === type)?.[1] ?? "";
  return (
    <WebsiteBrief
      key={params.toString()}
      whatsapp={params.get("via") === "whatsapp"}
      draft={Boolean(plan)}
      preset={preset}
      hindi={params.get("lang") === "hi"}
      initialLook={getLook(params.get("style"))}
    />
  );
}

export function WebsiteBrief({
  preset = "",
  whatsapp = false,
  draft = false,
  hindi = false,
  initialLook,
}: {
  preset?: string;
  whatsapp?: boolean;
  draft?: boolean;
  hindi?: boolean;
  initialLook?: Look;
}) {
  const [, setProjectHindi] = useProjectLanguage();
  const [hi, language] = useState(hindi);
  const t = (en: string, hindi: string) => (hi ? hindi : en);
  const localize = (value: string) =>
    hi ? (hindiLabels[value] ?? value) : value;
  const [quick, setQuick] = useState(whatsapp);
  const [data, update] = useState({
    ...initial,
    site_type: preset || (whatsapp ? "Other" : ""),
    preferred_contact: whatsapp ? "WhatsApp" : "Email",
    requirements:
      draft && sites.includes(preset as (typeof sites)[number])
        ? examples[preset as (typeof sites)[number]][hindi ? 1 : 0]
        : "",
  });
  const kind = sites.find((name) => name === data.site_type);
  const sample = kind ? examples[kind][hi ? 1 : 0] : undefined;
  const suggested = useRef(draft);
  const description = useRef<HTMLTextAreaElement>(null);
  const [look, setLook] = useState(initialLook);
  const lookLabel = look
    ? t("Design style · ", "डिज़ाइन · ") +
      look.name +
      " — " +
      (hi ? look.hindi : look.description)
    : "";
  const [picked, pick] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [error, report] = useState("");
  const prepareIntake = usePrepareIntake();
  const [busy, wait] = useState(false);
  const [slow, setSlow] = useState(false);
  const [reference, receipt] = useState("");
  const [consent, agree] = useState(false);
  const token = useRef("");
  const title = useRef<HTMLHeadingElement>(null);
  const lock = useRef(false);
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata",
  });
  function go(n: number) {
    report("");
    setStep(n);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      title.current?.scrollIntoView({ block: "start" });
    });
  }
  function invalidateRequest() {
    token.current = "";
    agree(false);
    report("");
  }
  function edit(k: Key, v: string, fromExample = false) {
    if (k === "requirements") suggested.current = fromExample;
    // Preserve free text. Only replace a planner suggestion that is still untouched.
    const original = kind && examples[kind];
    const untouched =
      suggested.current && original && original.includes(data.requirements);
    const next = sites.find((name) => name === v);
    update({
      ...data,
      [k]: v,
      ...(k === "site_type" && untouched && next
        ? { requirements: examples[next][hi ? 1 : 0] }
        : {}),
    });
    invalidateRequest();
  }
  function applyExample() {
    if (!sample || data.requirements) return;
    edit("requirements", sample, true);
    requestAnimationFrame(() => {
      description.current?.focus();
      description.current?.setSelectionRange(sample.length, sample.length);
    });
  }
  function chooseLook(value?: Look) {
    if (look === value) return;
    setLook(value);
    invalidateRequest();
  }
  const field = (k: Key) => ({
    name: k,
    value: data[k],
    onChange: (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => edit(k, e.target.value),
  });
  const select = (k: Key, label: string, items: string[]) => (
    <label>
      {label}
      <select {...field(k)}>
        {items.map((s) => (
          <option key={s} value={s}>
            {localize(s)}
          </option>
        ))}
      </select>
    </label>
  );
  const labels = stages.map((x) => x[hi ? 1 : 0]);
  const flexible = t("Flexible", "लचीली तारीख");
  const price = data.budget_inr
    ? "₹" + Number(data.budget_inr).toLocaleString("en-IN")
    : t("Request an estimate", "कीमत का सुझाव चाहिए");
  const review = [
    [
      data.name,
      data.business,
      data.email,
      data.mobile + " · " + localize(data.preferred_contact),
    ],
    [
      localize(data.site_type),
      t("Pages: ", "पेज: ") + localize(data.pages),
      picked.map(localize).join(", "),
      lookLabel,
      localize(data.assets),
      data.reference_url,
      data.requirements,
    ],
    [price, t("Launch: ", "लॉन्च: ") + (data.deadline || flexible)],
  ];
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    const phone = data.mobile
      .replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x966))
      .replace(/[ ()-]/g, "");
    if (step === 0) {
      if (data.name.trim().length < 2)
        return report(t("Enter your full name.", "पूरा नाम लिखें।"));
      if (!/^(?:[6-9][0-9]{9}|\+[1-9][0-9]{7,14})$/.test(phone)) {
        e.currentTarget
          .querySelector<HTMLInputElement>('[name="mobile"]')
          ?.focus();
        return report(
          t(
            "Enter a 10-digit Indian mobile or use + and your country code.",
            "10 अंकों का भारतीय मोबाइल नंबर या + के साथ देश का कोड लिखें।",
          ),
        );
      }
    }
    if (step === 1 || quick) {
      if (!data.site_type)
        return report(t("Choose a website type.", "वेबसाइट का प्रकार चुनें।"));
      if (data.requirements.trim().length < 20)
        return report(
          t(
            "Describe your project in at least 20 characters.",
            "कम से कम 20 अक्षरों में ज़रूरत समझाएँ।",
          ),
        );
      if (data.reference_url && !/^https?:\/\//i.test(data.reference_url))
        return report(
          t(
            "Use a link starting with https:// or http://",
            "लिंक https:// या http:// से शुरू करें।",
          ),
        );
    }
    if (!quick && step < 3) {
      go(step + 1);
      return;
    }
    if (!consent) return;
    lock.current = true;
    wait(true);
    report("");
    const controller = new AbortController();
    const delayed = setTimeout(() => setSlow(true), 4500);
    const timeout = setTimeout(() => controller.abort(), 90_000);
    try {
      const base = getApiBaseUrl();
      if (!base) throw Error();
      if (navigator.onLine === false) {
        return report(
          t(
            "You’re offline. Your details are still here. Reconnect and send again.",
            "इंटरनेट बंद है। आपकी जानकारी यहीं है। कनेक्शन आने पर फिर भेजें।",
          ),
        );
      }
      token.current ||= crypto.randomUUID();
      const submission = {
        ...data,
        // The API accepts up to 16 feature labels of 60 characters each.
        // Keep the submitted label stable across UI language changes and retries.
        features: look
          ? [...picked, `Design: ${look.name} (${look.description})`]
          : picked,
        mobile: phone,
        consent,
        submission_key: token.current,
        mail_transport: "browser",
        budget_inr: data.budget_inr ? Number(data.budget_inr) : null,
        deadline: data.deadline || null,
      };
      const res = await fetch(base + "/api/v1/website-requests/", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      });
      if (res.status === 429)
        return report(
          t(
            "Too many attempts. Please try later or email Pritam.",
            "बहुत बार प्रयास हुआ। बाद में कोशिश करें या ईमेल करें।",
          ),
        );
      if (res.status === 400) {
        const errors = await res.json();
        return report(
          t("Check these fields: ", "ये फ़ील्ड जाँचें: ") +
            Object.keys(errors).join(", ").replaceAll("_", " "),
        );
      }
      const result = await res.json();
      if (!res.ok || !isIntakeReceipt(res.status, result?.reference))
        throw Error();
      void notifyOwner(result.delivery_ticket, result.reference, submission);
      receipt(result.reference);
      go(4);
    } catch {
      report(
        t(
          "Could not confirm delivery. Retry with the same details or use email below.",
          "पुष्टि नहीं मिली। वही जानकारी दोबारा भेजें या नीचे ईमेल करें।",
        ),
      );
    } finally {
      clearTimeout(timeout);
      clearTimeout(delayed);
      setSlow(false);
      lock.current = false;
      wait(false);
    }
  }
  return (
    <div
      className="brief"
      data-reply={quick ? "whatsapp" : undefined}
      lang={hi ? "hi" : "en"}
    >
      <div className="editorial-container">
        <aside>
          <div className="brief-top">
            <span>
              {quick && <MessageCircle aria-hidden="true" size={18} />}
              {quick
                ? t("QUICK ENQUIRY", "संपर्क अनुरोध")
                : t("PROJECT BRIEF", "वेबसाइट का विवरण")}
            </span>
            <button
              type="button"
              onClick={() => {
                if (
                  suggested.current &&
                  sample &&
                  data.requirements === sample &&
                  kind &&
                  !busy &&
                  !reference
                ) {
                  edit("requirements", examples[kind][hi ? 0 : 1], true);
                }
                language(!hi);
                setProjectHindi(!hi);
              }}
            >
              {hi ? "English" : "हिन्दी"}
            </button>
          </div>
          <h1>
            {quick
              ? t("Request a WhatsApp reply", "WhatsApp पर जवाब माँगें")
              : t("Request a website", "वेबसाइट बनवाएँ")}
            <span>.</span>
          </h1>
          <p>
            {quick
              ? t(
                  "Send me your idea and WhatsApp number. I’ll read your brief and reply there.",
                  "बताइए आपको कैसी वेबसाइट चाहिए। मैं जानकारी पढ़कर आपके WhatsApp नंबर पर जवाब दूँगा।",
                )
              : t(
                  "Tell me what your visitors should be able to do. I’ll review the scope before quoting a price.",
                  "आपके ग्राहक वेबसाइट पर क्या कर सकें? आपकी ज़रूरत देखकर मैं कीमत और समय बताऊँगा।",
                )}
          </p>
          {quick && !reference && (
            <dl className="reply-preview">
              <div>
                <dt>{t("Website", "वेबसाइट")}</dt>
                <dd>{localize(data.site_type)}</dd>
              </div>
              <div>
                <dt>{t("Budget", "बजट")}</dt>
                <dd>{price}</dd>
              </div>
              <div>
                <dt>{t("Launch", "लॉन्च")}</dt>
                <dd>{data.deadline || flexible}</dd>
              </div>
            </dl>
          )}
          {!quick && data.site_type && !reference && (
            <div className="chosen-type">
              <Check size={15} aria-hidden="true" />
              {localize(data.site_type)}
            </div>
          )}
          {look && !reference && (
            <div className="chosen-design">{lookLabel}</div>
          )}
          {!quick && (
            <ol>
              {labels.map((label, i) => (
                <li
                  key={i}
                  aria-current={step === i ? "step" : undefined}
                  data-done={step > i}
                >
                  <b>{step > i ? <Check size={16} /> : i + 1}</b>
                  {label}
                </li>
              ))}
            </ol>
          )}
        </aside>
        <section>
          {!quick && (
            <div className="brief-step" aria-live="polite">
              <span>
                {step === 4
                  ? t("Complete", "पूरा हुआ")
                  : t(
                      "Step " + (step + 1) + " of 4",
                      "चरण " + (step + 1) + " / 4",
                    )}
              </span>
              <div aria-hidden="true">
                <i
                  style={{
                    transform: "scaleX(" + Math.min(1, (step + 1) / 4) + ")",
                  }}
                />
              </div>
            </div>
          )}
          <h2 ref={title} tabIndex={-1}>
            {quick && !reference
              ? t("Your project", "आपका प्रोजेक्ट")
              : [
                  t("How can I reach you?", "आपसे कैसे संपर्क करूँ?"),
                  t("What are we building?", "कैसी वेबसाइट चाहिए?"),
                  t("Budget & launch", "बजट और समय"),
                  t("Check your request", "अपनी जानकारी जाँचें"),
                  t("Request received", "अनुरोध मिल गया"),
                ][step]}
          </h2>
          {reference ? (
            <div className="received">
              <Receipt
                reference={reference}
                channel={data.preferred_contact}
                hindi={hi}
              />
              <Link href="/resume/">
                {t("Back to résumé", "रिज़्यूमे पर वापस जाएँ")}
              </Link>
            </div>
          ) : (
            <form
              onInputCapture={prepareIntake}
              onSubmit={submit}
              data-stage={quick ? "quick" : step}
            >
              <fieldset key={step} disabled={busy}>
                {step === 0 && (
                  <>
                    <label>
                      {t("Full name", "पूरा नाम")}
                      <input
                        required
                        autoComplete="name"
                        maxLength={100}
                        {...field("name")}
                      />
                    </label>
                    <label>
                      {t("Email address", "ईमेल आईडी")}
                      <input
                        required
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        {...field("email")}
                      />
                    </label>
                    <label>
                      {quick
                        ? t("WhatsApp number", "WhatsApp नंबर")
                        : t("Mobile number", "मोबाइल नंबर")}
                      <input
                        required
                        type="tel"
                        autoComplete="tel"
                        placeholder="+91 98765 43210"
                        maxLength={22}
                        {...field("mobile")}
                      />
                    </label>
                    {!quick && (
                      <>
                        {select(
                          "preferred_contact",
                          t("Preferred contact", "संपर्क का तरीका"),
                          ["Email", "Phone", "WhatsApp"],
                        )}
                        <label>
                          {t(
                            "Business or organisation (optional)",
                            "व्यवसाय या संस्था (वैकल्पिक)",
                          )}
                          <input
                            autoComplete="organization"
                            maxLength={120}
                            {...field("business")}
                          />
                        </label>
                      </>
                    )}
                    {quick &&
                      select(
                        "site_type",
                        t("Website type", "वेबसाइट का प्रकार"),
                        [...sites],
                      )}
                    <input
                      hidden
                      tabIndex={-1}
                      autoComplete="off"
                      {...field("trap")}
                    />
                  </>
                )}
                {step === 1 && (
                  <>
                    <fieldset>
                      <legend>{t("Website type", "वेबसाइट का प्रकार")}</legend>
                      <div className="picks">
                        {sites.map((s) => (
                          <button
                            key={s}
                            type="button"
                            aria-pressed={s === data.site_type}
                            onClick={() => edit("site_type", s)}
                          >
                            <Check size={14} aria-hidden="true" />
                            {localize(s)}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="brief-design">
                      <legend>
                        {t("Design style (optional)", "डिज़ाइन (वैकल्पिक)")}
                      </legend>
                      <LookPicker
                        selected={look}
                        onChoose={chooseLook}
                        hi={hi}
                      />
                      <div className="style-note">
                        <span aria-live="polite">
                          {look
                            ? hi
                              ? look.hindi
                              : look.description
                            : t(
                                "Pick a style to preview the sample shop.",
                                "नमूना देखने के लिए डिज़ाइन चुनें।",
                              )}
                        </span>
                        {look && (
                          <button type="button" onClick={() => chooseLook()}>
                            {t("Remove style", "डिज़ाइन हटाएँ")}
                          </button>
                        )}
                      </div>
                      {look && <DesignPreview look={look} hi={hi} eager />}
                    </fieldset>
                    {select("pages", t("Approximate pages", "कितने पेज चाहिए?"), [
                      "Not sure",
                      "1",
                      "2–5",
                      "6–10",
                      "11–20",
                      "21+",
                    ])}
                    <fieldset>
                      <legend>
                        {t(
                          "Features (select all that apply)",
                          "ज़रूरी सुविधाएँ चुनें",
                        )}
                      </legend>
                      <div className="picks">
                        {features.map((s) => (
                          <button
                            key={s}
                            type="button"
                            aria-pressed={picked.includes(s)}
                            onClick={() => {
                              invalidateRequest();
                              pick(
                                picked.includes(s)
                                  ? picked.filter((f) => f !== s)
                                  : [...picked, s],
                              );
                            }}
                          >
                            <Check size={14} aria-hidden="true" />
                            {localize(s)}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    {select(
                      "assets",
                      t("Logo, photos & text", "लोगो, फ़ोटो और सामग्री"),
                      [
                        "Need guidance",
                        "Ready",
                        "Partially ready",
                        "Need everything",
                      ],
                    )}
                    {sample && !data.requirements && (
                      <div className="brief-example">
                        <strong>{t("Example brief", "उदाहरण")}</strong>
                        <p>{sample}</p>
                        <button type="button" onClick={applyExample}>
                          {t(
                            "Use and edit this example",
                            "उदाहरण लेकर बदलाव करें",
                          )}
                          <ArrowRight aria-hidden="true" size={16} />
                        </button>
                      </div>
                    )}
                  </>
                )}
                {(quick || step === 1) && (
                  <>
                    <label>
                      {t("Project requirements", "पूरी ज़रूरत बताइए")}
                      <textarea
                        ref={description}
                        required
                        rows={quick ? 3 : 5}
                        minLength={20}
                        maxLength={2500}
                        placeholder={t(
                          "Who is the site for? List pages, design ideas, languages, integrations and what visitors should do.",
                          "जैसे मेरी कोचिंग के लिए कोर्स, फीस, ऑनलाइन एडमिशन और हिंदी व अंग्रेज़ी में जानकारी चाहिए।",
                        )}
                        {...field("requirements")}
                      />
                      <small>
                        {data.requirements.length}/2500 ·{" "}
                        {data.requirements.trim().length < 20
                          ? t("Minimum 20 characters.", "कम से कम 20 अक्षर लिखें।")
                          : t(
                              "You can edit this before sending.",
                              "भेजने से पहले बदलाव कर सकते हैं।",
                            )}
                      </small>
                    </label>
                    {quick && !data.requirements && sample && (
                      <button
                        className="reply-example"
                        type="button"
                        onClick={applyExample}
                      >
                        <PenLine size={16} aria-hidden="true" />
                        {t("Start with an example", "उदाहरण लेकर बदलाव करें")}
                      </button>
                    )}
                  </>
                )}
                {step === 1 && (
                  <>
                    <label>
                      {t(
                        "Existing site or reference (optional)",
                        "पुरानी वेबसाइट या उदाहरण (वैकल्पिक)",
                      )}
                      <input
                        type="url"
                        maxLength={500}
                        placeholder="https://example.com"
                        {...field("reference_url")}
                      />
                    </label>
                  </>
                )}
                {(step === 2 || quick) && (
                  <>
                    <label>
                      {t(
                        "Total budget in rupees (optional)",
                        "कुल बजट रुपये में (वैकल्पिक)",
                      )}
                      <input
                        type="number"
                        min="1"
                        max="999999999"
                        step="1"
                        inputMode="numeric"
                        placeholder="₹ INR"
                        {...field("budget_inr")}
                      />
                      <small>
                        {t(
                          "Leave blank if you need an estimate.",
                          "बजट तय नहीं है तो खाली छोड़ें।",
                        )}
                      </small>
                    </label>
                  </>
                )}
                {(step === 2 || quick) && (
                  <label>
                    {t(
                      "Preferred launch date (optional)",
                      "लॉन्च की तारीख (वैकल्पिक)",
                    )}
                    <input type="date" min={today} {...field("deadline")} />
                  </label>
                )}
                {step === 2 && (
                  <>
                    <p>
                      {t(
                        "This is a request for a quote. Price, delivery date and payment terms will be agreed separately.",
                        "यह कीमत पूछने का अनुरोध है। अंतिम कीमत, समय और भुगतान की शर्तें बातचीत के बाद तय होंगी।",
                      )}
                    </p>
                  </>
                )}
                {step === 3 && (
                  <>
                    {review.map((rows, i) => (
                      <div className="summary" key={i}>
                        <button type="button" onClick={() => go(i)}>
                          {t("Edit", "बदलें")} · {labels[i]}
                        </button>
                        {rows.filter(Boolean).map((v, j) => (
                          <div key={j}>{v}</div>
                        ))}
                      </div>
                    ))}
                  </>
                )}
                {(step === 3 || quick) && (
                  <>
                    <label className="consent">
                      <input
                        type="checkbox"
                        required
                        checked={consent}
                        onChange={(e) => agree(e.target.checked)}
                      />
                      {quick
                        ? t(
                            "Pritam may save these details privately and reply to this request on WhatsApp.",
                            "प्रीतम मेरी जानकारी निजी तौर पर सहेज सकते हैं और इस अनुरोध के लिए WhatsApp पर संपर्क कर सकते हैं।",
                          )
                        : t(
                            "I agree that Pritam may store these details privately and contact me about this project.",
                            "मैं सहमत हूँ कि प्रीतम इस जानकारी को निजी रूप से सुरक्षित रख सकते हैं और इस काम के लिए मुझसे संपर्क कर सकते हैं।",
                          )}
                    </label>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {t(
                        "FormSubmit emails me a copy of your details. Please leave out passwords and payment details.",
                        "FormSubmit आपकी जानकारी की एक कॉपी मुझे ईमेल करता है। पासवर्ड या भुगतान की जानकारी यहाँ न लिखें।",
                      )}
                    </p>
                  </>
                )}
              </fieldset>
              {error && <p role="alert">{error}</p>}
              {busy && (
                <p role="status">
                  {slow
                    ? t(
                        "Still waiting for confirmation. Your details are here. Keep this page open while I check delivery.",
                        "पुष्टि का इंतज़ार है। आपकी जानकारी इसी फ़ॉर्म में है। कृपया यह पेज खुला रखें।",
                      )
                    : t(
                        "Saving your request… Please keep this page open.",
                        "अनुरोध भेज रहे हैं… पेज खुला रखें।",
                      )}
                </p>
              )}
              <div className="brief-nav">
                {quick && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setQuick(false);
                      invalidateRequest();
                      go(0);
                    }}
                  >
                    {t("Add more details", "और जानकारी जोड़ें")}
                  </button>
                )}
                {step > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => go(step - 1)}
                  >
                    <ArrowLeft size={16} />
                    {t("Back", "पीछे")}
                  </button>
                )}
                <button type="submit" disabled={busy}>
                  {busy
                    ? t("Saving…", "सहेज रहे हैं…")
                    : step === 3 || quick
                      ? t("Send request", "भेजें")
                      : step === 2
                        ? t("Review", "जाँचें")
                        : t("Continue", "आगे")}
                  <ArrowRight size={17} />
                </button>
              </div>
            </form>
          )}
          <a className="brief-mail" href={"mailto:" + portfolio.contact.email}>
            {portfolio.contact.email}
          </a>
        </section>
      </div>
    </div>
  );
}
