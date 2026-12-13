// Only the public slug goes into the URL. The API keeps its existing English values.
export const websiteTypes = [
  ["business", "Business", "व्यावसायिक वेबसाइट"],
  ["store", "Online store", "ऑनलाइन स्टोर"],
  ["portfolio", "Portfolio", "पोर्टफोलियो"],
  ["education", "Education", "शिक्षा"],
  ["booking", "Booking", "बुकिंग"],
  ["blog", "Blog", "ब्लॉग"],
  ["landing", "Landing page", "लैंडिंग पेज"],
  ["app", "Web app", "वेब ऐप"],
  ["redesign", "Redesign", "मौजूदा साइट का नया डिज़ाइन"],
  ["other", "Other", "अन्य"],
] as const;
