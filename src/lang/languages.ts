export const LANGUAGES = [
  { code: "en", native: "English" },
  { code: "hi", native: "हिन्दी" },
  { code: "mr", native: "मराठी" },
  { code: "gu", native: "ગુજરાતી" },
  { code: "pa", native: "ਪੰਜਾਬੀ" },
  { code: "bn", native: "বাংলা" },
  { code: "ta", native: "தமிழ்" },
  { code: "te", native: "తెలుగు" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];
export const HELLOS = ["Hello", "नमस्ते", "வணக்கம்", "నమస్కారం", "নমস্কার", "સલામ", "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "नमस्कार"];