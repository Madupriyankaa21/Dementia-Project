// Utility to sanitize and format text according to selected language
// Ensures that when English is active, no non-Latin/Indic scripts appear in brackets.

export function formatTextForLanguage(text: string | undefined | null, language: string): string {
  if (!text) return '';
  if (language === 'en') {
    // Remove any parenthetical containing Indic / non-Latin characters
    // e.g., "Bhaben Baruah (ভাবেন বৰুৱা)" -> "Bhaben Baruah"
    // e.g., "Daughter (জীয়াৰী)" -> "Daughter"
    // e.g., "Enter Patient Portal (জ্যেষ্ঠ নাগৰিক)" -> "Enter Patient Portal"
    const cleaned = text
      .replace(/\s*\([^)]*[\u0900-\u0DFF\uABC0-\uABFF][^)]*\)/g, '')
      .replace(/\s*·\s*[\u0900-\u0DFF\uABC0-\uABFF]+/g, '')
      .replace(/\s*[\u0900-\u0DFF\uABC0-\uABFF]+\s*\|\s*/g, '')
      .trim();
    return cleaned;
  }
  return text;
}
