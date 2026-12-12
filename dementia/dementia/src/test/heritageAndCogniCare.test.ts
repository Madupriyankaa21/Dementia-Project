import { describe, it, expect } from 'vitest';
import { NORTHEAST_STATES_DATA, NORTHEAST_STATES_LIST } from '../lib/heritage/northeastHeritageData';
import { translations, SUPPORTED_LANGUAGES, SupportedLanguage } from '../lib/i18n';

describe('CogniCare Platform & Northeast Heritage Suite', () => {
  it('contains comprehensive data for all 8 Northeast states', () => {
    expect(NORTHEAST_STATES_LIST.length).toBe(8);

    const expectedStateIds = [
      'assam', 
      'meghalaya', 
      'manipur', 
      'mizoram', 
      'nagaland', 
      'arunachal', 
      'tripura', 
      'sikkim'
    ];

    expectedStateIds.forEach(id => {
      const state = NORTHEAST_STATES_DATA[id];
      expect(state).toBeDefined();
      expect(state.name).toBeTruthy();
      expect(state.nativeName).toBeTruthy();
      expect(state.language).toBeTruthy();
      expect(state.cardImage).toBeTruthy();
      expect(state.bannerImage).toBeTruthy();
      expect(state.shortDescription).toBeTruthy();
      expect(state.about.overview).toBeTruthy();
      expect(state.about.culturalImportance).toBeTruthy();
      expect(state.attractions.length).toBeGreaterThanOrEqual(2);
      expect(state.festivals.length).toBeGreaterThanOrEqual(2);
      expect(state.culture.clothing).toBeTruthy();
      expect(state.culture.dance).toBeTruthy();
      expect(state.culture.food).toBeTruthy();
      expect(state.gallery.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('provides translations for all 10 regional languages', () => {
    expect(SUPPORTED_LANGUAGES.length).toBe(10);

    const expectedLanguages: SupportedLanguage[] = [
      'en',
      'hi',
      'as',
      'mni',
      'kha',
      'lus',
      'nag',
      'kok',
      'ne',
      'nyi'
    ];

    expectedLanguages.forEach(lang => {
      const dict = translations[lang];
      expect(dict).toBeDefined();
      expect(dict.appName).toBe('CogniCare');
      expect(dict.hero.title).toBe('CogniCare');
      expect(dict.hero.enterPatientPortal).toBeTruthy();
      expect(dict.hero.caregiverLogin).toBeTruthy();
      expect(dict.featureCards.card1Title).toBeTruthy();
      expect(dict.featureCards.card2Title).toBeTruthy();
      expect(dict.featureCards.card3Title).toBeTruthy();
      expect(dict.featureCards.card4Title).toBeTruthy();
      expect(dict.featureCards.card5Title).toBeTruthy();
      expect(dict.featureCards.card6Title).toBeTruthy();
      expect(dict.howItWorks.step1Title).toBeTruthy();
      expect(dict.howItWorks.step2Title).toBeTruthy();
      expect(dict.howItWorks.step3Title).toBeTruthy();
      expect(dict.privacySection.bannerTitle).toBeTruthy();
      expect(dict.heritage.sectionTitle).toBeTruthy();
    });
  });
});
