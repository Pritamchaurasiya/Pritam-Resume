import type { websiteTypes } from "./websiteTypes";

// Only the public identifier travels between the planner and the brief.
interface SitePlan {
  id: Extract<
    (typeof websiteTypes)[number][0],
    "business" | "booking" | "store" | "education"
  >;
  goal: [string, string];
  title: [string, string];
  steps: [string, string][];
}

export const sitePlans: SitePlan[] = [
  {
    id: "business",
    goal: ["Ask for a quote", "कीमत पूछें"],
    title: [
      "A service site that brings in enquiries",
      "सेवाओं की जानकारी और पूछताछ",
    ],
    steps: [
      [
        "Show services, prices and previous work",
        "सेवाएँ, दाम और पुराने काम दिखाएँ",
      ],
      ["Let customers describe their project", "ग्राहक अपनी ज़रूरतें बताएँ"],
      ["Collect enquiries for follow-up", "बाद में संपर्क के लिए पूछताछ सहेजें"],
    ],
  },
  {
    id: "booking",
    goal: ["Book a visit", "बुकिंग करें"],
    title: ["A booking page for your business", "आपके व्यवसाय का बुकिंग पेज"],
    steps: [
      ["List services and fees", "सेवाओं और फीस की सूची दिखाएँ"],
      ["Show the next available slots", "बुकिंग के लिए खाली समय दिखाएँ"],
      ["Confirm or reschedule a visit", "बुकिंग पक्की करें या समय बदलें"],
    ],
  },
  {
    id: "store",
    goal: ["Buy a product", "सामान खरीदें"],
    title: ["An online store for your products", "आपके उत्पादों की ऑनलाइन दुकान"],
    steps: [
      [
        "Organise photos and prices by category",
        "श्रेणी के अनुसार फ़ोटो और दाम दिखाएँ",
      ],
      ["Add items to a shopping cart", "सामान कार्ट में डालें"],
      ["Place and track an order", "ऑर्डर करें और स्थिति देखें"],
    ],
  },
  {
    id: "education",
    goal: ["Take a course", "कोर्स करें"],
    title: ["A learning site for your students", "आपके विद्यार्थियों के लिए वेबसाइट"],
    steps: [
      ["Browse lessons by subject", "विषय के अनुसार पाठ चुनें"],
      ["Practise with short quizzes", "छोटे क्विज़ से अभ्यास करें"],
      ["Review answers and track progress", "जवाब और प्रगति देखें"],
    ],
  },
];
