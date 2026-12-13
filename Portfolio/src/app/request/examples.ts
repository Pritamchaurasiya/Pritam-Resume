import type { websiteTypes } from "@/data/websiteTypes";

// These are suggestions. They never enter the request unless a visitor chooses one.
export const examples: Record<
  (typeof websiteTypes)[number][1],
  readonly [string, string]
> = {
  Business: [
    "I need a website for my business. Show services, prices and photos of past work. Visitors should be able to request a quote or message me on WhatsApp.",
    "मेरे व्यवसाय की वेबसाइट पर सेवाएँ, कीमतें और पिछले काम की तस्वीरें दिखें। ग्राहक अनुमानित कीमत पूछ सकें या WhatsApp पर बात कर सकें।",
  ],
  "Online store": [
    "I want to sell products online. Customers should be able to browse by category, see prices and photos, add items to a cart and track orders.",
    "मुझे ऑनलाइन दुकान चाहिए जहाँ ग्राहक अलग-अलग श्रेणी के सामान की फ़ोटो और दाम देखें, कार्ट में सामान डालें और ऑर्डर की स्थिति जान सकें।",
  ],
  Portfolio: [
    "I'd like a portfolio with an introduction, selected projects, my résumé and a way for clients to send project enquiries.",
    "मुझे एक पोर्टफोलियो चाहिए जिसमें मेरा परिचय, चुनिंदा प्रोजेक्ट, रिज़्यूमे और नए काम के लिए संपर्क फ़ॉर्म हो।",
  ],
  Education: [
    "I need a learning site where students can browse lessons by subject, take short quizzes, see explanations and track their progress.",
    "मुझे पढ़ाई की वेबसाइट चाहिए। विद्यार्थी विषय के हिसाब से पाठ पढ़ सकें, क्विज़ दें, उत्तर समझें और अपनी प्रगति देखें।",
  ],
  Booking: [
    "I need a booking page showing available times, service details and fees. Customers should be able to book, reschedule and receive confirmation.",
    "मुझे बुकिंग पेज चाहिए जिस पर खाली समय, सेवाएँ और शुल्क दिखें। ग्राहक बुकिंग कर सकें, समय बदल सकें और पुष्टि पा सकें।",
  ],
  Blog: [
    "I want to publish articles with images and categories. Readers should be able to search posts and share a link to each article.",
    "मैं फ़ोटो के साथ लेख प्रकाशित करना चाहता हूँ। पाठक विषय के अनुसार लेख खोज सकें और उनका लिंक साझा कर सकें।",
  ],
  "Landing page": [
    "I need a single page introducing my service. Explain the benefits and pricing, answer common questions and let people request a call.",
    "मुझे अपनी सेवा के लिए एक पेज चाहिए। उसमें फ़ायदे, कीमत और आम सवालों के जवाब हों। लोग कॉल के लिए अनुरोध भी भेज सकें।",
  ],
  "Web app": [
    "I need an interactive web app where users can sign in, complete tasks and view their results. I need a dashboard to manage content.",
    "मुझे ऐसा वेब ऐप चाहिए जहाँ लोग लॉग इन करके काम पूरा करें और अपने नतीजे देखें। सामग्री सँभालने के लिए मुझे एक डैशबोर्ड भी चाहिए।",
  ],
  Redesign: [
    "Please update my existing website so it loads quickly on phones. Simplify the menu, improve readability and make the contact form easier to find.",
    "मेरी वेबसाइट मोबाइल पर जल्दी खुले। मेन्यू सरल हो, टेक्स्ट साफ़ पढ़ा जाए और संपर्क फ़ॉर्म आसानी से मिले।",
  ],
  Other: [
    "I want to build a community directory where people can search local services and contact providers. I need help choosing the pages and features.",
    "मुझे स्थानीय सेवाओं की डायरेक्टरी चाहिए जहाँ लोग सेवाएँ खोज सकें और सीधे संपर्क करें। पेज और सुविधाएँ तय करने के लिए मुझे सुझाव चाहिए।",
  ],
};
