import { describe, it, expect } from 'vitest';
import { formatTextForLanguage } from '../lib/i18n/formatters';

describe('formatTextForLanguage (English Mode Script Sanitization)', () => {
  it('should strip Indic/regional parenthetical text completely when language is en', () => {
    expect(formatTextForLanguage('Bhaben Baruah (ভাবেন বৰুৱা)', 'en')).toBe('Bhaben Baruah');
    expect(formatTextForLanguage('Daughter (জীয়াৰী)', 'en')).toBe('Daughter');
    expect(formatTextForLanguage('Grandson (নাতি)', 'en')).toBe('Grandson');
    expect(formatTextForLanguage('Enter Patient Portal (জ্যেষ্ঠ নাগৰিক)', 'en')).toBe('Enter Patient Portal');
    expect(formatTextForLanguage('Caregiver Dashboard (যত্নশীল কেন্দ্ৰ)', 'en')).toBe('Caregiver Dashboard');
    expect(formatTextForLanguage('Brahmaputra (ব্ৰহ্মপুত্ৰ নদ)', 'en')).toBe('Brahmaputra');
  });

  it('should preserve regional text when regional language is selected', () => {
    expect(formatTextForLanguage('Bhaben Baruah (ভাবেন বৰুৱা)', 'as')).toBe('Bhaben Baruah (ভাবেন বৰুৱা)');
    expect(formatTextForLanguage('Daughter (জীয়াৰী)', 'as')).toBe('Daughter (জীয়াৰী)');
  });

  it('should handle pure English strings without brackets unaffected', () => {
    expect(formatTextForLanguage('Anita Sharma', 'en')).toBe('Anita Sharma');
    expect(formatTextForLanguage('Picture Matching', 'en')).toBe('Picture Matching');
    expect(formatTextForLanguage(null, 'en')).toBe('');
    expect(formatTextForLanguage(undefined, 'en')).toBe('');
  });
});
