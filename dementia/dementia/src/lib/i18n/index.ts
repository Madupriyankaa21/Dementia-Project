import { en } from './en';
import { hi } from './hi';
import { as } from './as';
import { mni } from './mni';
import { kha } from './kha';
import { lus } from './lus';
import { nag } from './nag';
import { kok } from './kok';
import { ne } from './ne';
import { nyi } from './nyi';

export type SupportedLanguage = 'en' | 'hi' | 'as' | 'mni' | 'kha' | 'lus' | 'nag' | 'kok' | 'ne' | 'nyi';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = ['en', 'hi', 'as', 'mni', 'kha', 'lus', 'nag', 'kok', 'ne', 'nyi'];

export const translations: Record<SupportedLanguage, typeof en> = {
  en,
  hi,
  as,
  mni,
  kha,
  lus,
  nag,
  kok,
  ne,
  nyi,
};

export const languageNames: Record<SupportedLanguage, { label: string; nativeName: string; region: string }> = {
  en: { label: 'English', nativeName: 'English', region: 'General / Pan-India' },
  hi: { label: 'Hindi', nativeName: 'हिन्दी', region: 'General / Pan-India' },
  as: { label: 'Assamese', nativeName: 'অসমীয়া', region: 'Assam' },
  mni: { label: 'Manipuri', nativeName: 'মৈতৈলোন্ (Meitei)', region: 'Manipur' },
  kha: { label: 'Khasi', nativeName: 'Ka Ktien Khasi', region: 'Meghalaya' },
  lus: { label: 'Mizo', nativeName: 'Mizo ṭawng', region: 'Mizoram' },
  nag: { label: 'Nagamese', nativeName: 'Nagamese', region: 'Nagaland' },
  kok: { label: 'Kokborok', nativeName: 'Kokborok (ককবরক)', region: 'Tripura' },
  ne: { label: 'Nepali', nativeName: 'नेपाली', region: 'Sikkim' },
  nyi: { label: 'Nyishi', nativeName: 'Nyishi (Arunachal)', region: 'Arunachal Pradesh' },
};

export function getTranslation(lang: string = 'en'): typeof en {
  const clean = (lang || 'en').toLowerCase().trim();
  if (clean in translations) {
    return translations[clean as SupportedLanguage];
  }
  return en;
}
