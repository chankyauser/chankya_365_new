// TODO: हे dropdown backend API मधून आणायचे असल्यास इथे बदला
export const GENDERS = [
  { value: "male", label: "पुरुष" },
  { value: "female", label: "स्त्री" },
  { value: "other", label: "इतर" },
];

export const CONSTITUENCIES = ["विधानसभा १", "विधानसभा २", "विधानसभा ३"];
export const WARDS = ["प्रभाग १", "प्रभाग २", "प्रभाग ३"];

export const SERVICES = [
  { key: "complaint", title: "तक्रार / मदतीची विनंती", sub: "आपली समस्या सांगा.", icon: "💬" },
  { key: "meeting", title: "भेटीची विनंती", sub: "भेटीसाठी वेळ मागा.", icon: "📅" },
  { key: "opinion", title: "आपले मत कळवा", sub: "सूचना किंवा अनुभव सांगा.", icon: "🤍" },
  { key: "my-applications", title: "माझे अर्ज", sub: "अर्जाची स्थिती पाहा.", icon: "📄" },
];
