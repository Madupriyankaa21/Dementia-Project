import { describe, it, expect } from 'vitest';
import { RobotAssistantEngine } from '../lib/ai/robotAssistantEngine';
import { NORTHEAST_STATES_LIST, NORTHEAST_STATES_DATA } from '../lib/heritage/northeastHeritageData';

describe('Floating AI Robot Assistant & Complete Northeast Heritage Module', () => {

  // ==========================================
  // 1. PATIENT CHATBOT RESTRICTIONS & APPROVED CAPABILITIES
  // ==========================================
  describe('Patient Chatbot Restrictions', () => {
    it('restricts patient chatbot from acting as an AI Daily Companion (chit-chat blocked)', () => {
      const res = RobotAssistantEngine.processQuery('Tell me a joke and be my friend, I am lonely', 'patient');
      expect(res.category).toBe('restriction_notice');
      expect(res.text).toContain('CogniCare Game Guide and Northeast Culture Assistant');
      expect(res.text).not.toContain('Here is a joke:');
    });

    it('restricts patient chatbot from acting as an AI Memory Conversation Assistant', () => {
      const res = RobotAssistantEngine.processQuery('Tell me about my family photo of my daughter', 'patient');
      expect(res.category).toBe('restriction_notice');
      expect(res.text).toContain('My Memories');
      expect(res.text).toContain('3 gentle progressive hints');
    });

    it('restricts patient chatbot from acting as an AI Daily Routine Assistant', () => {
      const res = RobotAssistantEngine.processQuery('What is my medicine schedule and did I take my pill?', 'patient');
      expect(res.category).toBe('restriction_notice');
      expect(res.text).toContain("Today's Routine & Reminders");
      expect(res.text).toContain('mark each routine as completed');
    });

    it('politely refuses to provide medical diagnoses or clinical advice', () => {
      const res = RobotAssistantEngine.processQuery('Can you prescribe a cure for my dementia condition?', 'patient');
      expect(res.category).toBe('restriction_notice');
      expect(res.text).toContain('do not provide medical diagnosis');
    });
  });

  describe('Patient Approved Capability A: Cognitive Game Guide', () => {
    it('explains Picture Matching rules and step-by-step instructions', () => {
      const res = RobotAssistantEngine.processQuery('How to play Picture Matching?', 'patient');
      expect(res.category).toBe('game_guide');
      expect(res.text).toContain('Picture Matching');
      expect(res.text).toContain('Northeast symbols');
      expect(res.text).toContain('matching twin');
      expect(res.text).toContain('no countdown timer');
    });

    it('explains Sequence Recall rules and gentle memory support', () => {
      const res = RobotAssistantEngine.processQuery('Explain Sequence Recall rules', 'patient');
      expect(res.category).toBe('game_guide');
      expect(res.text).toContain('Sequence Recall');
      expect(res.text).toContain('exact same order');
      expect(res.text).toContain('gentle hints');
    });

    it('explains Everyday Objects and Cultural Quiz games', () => {
      const resObj = RobotAssistantEngine.processQuery('How does the Everyday Objects game work?', 'patient');
      expect(resObj.category).toBe('game_guide');
      expect(resObj.text).toContain('Everyday Objects');

      const resQuiz = RobotAssistantEngine.processQuery('How to play Cultural Quiz?', 'patient');
      expect(resQuiz.category).toBe('game_guide');
      expect(resQuiz.text).toContain('Cultural Reminiscence Quiz');
    });

    it('helps patients understand their 5 cognitive category scores', () => {
      const res = RobotAssistantEngine.processQuery('What do my cognitive assessment scores mean?', 'patient');
      expect(res.category).toBe('game_guide');
      expect(res.text).toContain('Memory');
      expect(res.text).toContain('Attention');
      expect(res.text).toContain('Recognition');
      expect(res.text).toContain('Problem-Solving');
      expect(res.text).toContain('Logic');
    });
  });

  describe('Patient Approved Capability B: Northeast Culture Assistant', () => {
    it('answers queries about Assam (Kaziranga, Bihu, Brahmaputra)', () => {
      const res = RobotAssistantEngine.processQuery('Tell me about Assam and Kaziranga', 'patient');
      expect(res.category).toBe('northeast_culture');
      expect(res.text).toContain('Assam');
      expect(res.text).toContain('Kaziranga');
      expect(res.text).toContain('Assamese');
      expect(res.text).toContain('Bihu');
    });

    it('answers queries about Arunachal Pradesh (Tawang, Sela Pass, Nyishi)', () => {
      const res = RobotAssistantEngine.processQuery('Tell me about Tawang Monastery in Arunachal Pradesh', 'patient');
      expect(res.category).toBe('northeast_culture');
      expect(res.text).toContain('Arunachal Pradesh');
      expect(res.text).toContain('Tawang Monastery');
      expect(res.text).toContain('Nyishi');
      expect(res.text).toContain('Losar');
    });

    it('answers queries about Manipur (Loktak Lake, Keibul Lamjao, Sangai)', () => {
      const res = RobotAssistantEngine.processQuery('Tell me about Loktak Lake in Manipur', 'patient');
      expect(res.category).toBe('northeast_culture');
      expect(res.text).toContain('Manipur');
      expect(res.text).toContain('Loktak Lake');
      expect(res.text).toContain('Keibul Lamjao');
      expect(res.text).toContain('Manipuri');
    });

    it('answers queries about Meghalaya (Living Root Bridges, Cherrapunji, Dawki)', () => {
      const res = RobotAssistantEngine.processQuery('Tell me about Living Root Bridges in Meghalaya', 'patient');
      expect(res.category).toBe('northeast_culture');
      expect(res.text).toContain('Meghalaya');
      expect(res.text).toContain('Living Root Bridges');
      expect(res.text).toContain('Khasi');
      expect(res.text).toContain('Wangala');
    });

    it('answers queries about Mizoram (Cheraw bamboo dance, Reiek, Aizawl)', () => {
      const res = RobotAssistantEngine.processQuery('Tell me about Cheraw dance in Mizoram', 'patient');
      expect(res.category).toBe('northeast_culture');
      expect(res.text).toContain('Mizoram');
      expect(res.text).toContain('Cheraw bamboo dance');
      expect(res.text).toContain('Mizo');
    });

    it('answers queries about Nagaland (Hornbill Festival, Dzukou Valley)', () => {
      const res = RobotAssistantEngine.processQuery('What is the Hornbill Festival in Nagaland?', 'patient');
      expect(res.category).toBe('northeast_culture');
      expect(res.text).toContain('Nagaland');
      expect(res.text).toContain('Hornbill Festival');
      expect(res.text).toContain('Ao and Nagamese');
    });

    it('answers queries about Tripura (Neermahal, Unakoti, Kharchi Puja)', () => {
      const res = RobotAssistantEngine.processQuery('Tell me about Neermahal palace in Tripura', 'patient');
      expect(res.category).toBe('northeast_culture');
      expect(res.text).toContain('Tripura');
      expect(res.text).toContain('Neermahal');
      expect(res.text).toContain('Kokborok');
    });

    it('answers queries about Sikkim (Kangchenjunga, Rumtek, Tsomgo)', () => {
      const res = RobotAssistantEngine.processQuery('Tell me about Sikkim and Kangchenjunga', 'patient');
      expect(res.category).toBe('northeast_culture');
      expect(res.text).toContain('Sikkim');
      expect(res.text).toContain('Kangchenjunga');
      expect(res.text).toContain('Nepali');
    });
  });

  // ==========================================
  // 2. CAREGIVER CHATBOT RESTRICTIONS & HELP
  // ==========================================
  describe('Caregiver Chatbot Restrictions & Portal Guidance', () => {
    it('restricts caregiver chatbot from performing independent clinical analysis or progress summarization', () => {
      const res = RobotAssistantEngine.processQuery('Analyze patient progress and summarize cognitive scores', 'caregiver');
      expect(res.category).toBe('restriction_notice');
      expect(res.text).toContain('Caregiver Dashboard');
      expect(res.text).toContain('does not perform independent clinical analytics');
    });

    it('provides approved caregiver portal help for reminder scheduling', () => {
      const res = RobotAssistantEngine.processQuery('How do I schedule a daily routine reminder?', 'caregiver');
      expect(res.category).toBe('caregiver_help');
      expect(res.text).toContain('Manage Reminders & Routine');
      expect(res.text).toContain('10 categories');
    });

    it('provides approved caregiver portal help for 3-stage memory cards', () => {
      const res = RobotAssistantEngine.processQuery('How to add family memory cards with hints?', 'caregiver');
      expect(res.category).toBe('caregiver_help');
      expect(res.text).toContain('Manage Patient Memories');
      expect(res.text).toContain('3 Progressive Hints');
    });

    it('provides guidance on generating and downloading patient PDF reports', () => {
      const res = RobotAssistantEngine.processQuery('How to download patient clinical PDF report?', 'caregiver');
      expect(res.category).toBe('caregiver_help');
      expect(res.text).toContain('Download Reports');
      expect(res.text).toContain('Download PDF Report');
      expect(res.text).toContain('DPDP Act 2023');
    });
  });

  // ==========================================
  // 3. COMPLETE NORTHEAST HERITAGE MODULE (ALL 8 STATES)
  // ==========================================
  describe('Complete Northeast Heritage & Folklore Module', () => {
    it('contains all eight Northeast states with correct IDs and requested languages', () => {
      expect(NORTHEAST_STATES_LIST.length).toBe(8);

      const stateMap = Object.fromEntries(NORTHEAST_STATES_LIST.map(s => [s.name, s]));

      // 1. Assam – Assamese
      expect(stateMap['Assam']).toBeDefined();
      expect(stateMap['Assam'].language).toBe('Assamese');

      // 2. Arunachal Pradesh – Nyishi
      expect(stateMap['Arunachal Pradesh']).toBeDefined();
      expect(stateMap['Arunachal Pradesh'].language).toBe('Nyishi');

      // 3. Manipur – Manipuri
      expect(stateMap['Manipur']).toBeDefined();
      expect(stateMap['Manipur'].language).toBe('Manipuri');

      // 4. Meghalaya – Khasi
      expect(stateMap['Meghalaya']).toBeDefined();
      expect(stateMap['Meghalaya'].language).toBe('Khasi');

      // 5. Mizoram – Mizo
      expect(stateMap['Mizoram']).toBeDefined();
      expect(stateMap['Mizoram'].language).toBe('Mizo');

      // 6. Nagaland – Ao and Nagamese
      expect(stateMap['Nagaland']).toBeDefined();
      expect(stateMap['Nagaland'].language).toBe('Ao and Nagamese');

      // 7. Tripura – Kokborok
      expect(stateMap['Tripura']).toBeDefined();
      expect(stateMap['Tripura'].language).toBe('Kokborok');

      // 8. Sikkim – Nepali
      expect(stateMap['Sikkim']).toBeDefined();
      expect(stateMap['Sikkim'].language).toBe('Nepali');
    });

    it('ensures each state has unique, distinct photographs for card and banner', () => {
      const cardImages = new Set(NORTHEAST_STATES_LIST.map(s => s.cardImage));
      expect(cardImages.size).toBe(8); // All 8 states have unique photographs
    });

    it('ensures every state has all 5 required comprehensive sections', () => {
      NORTHEAST_STATES_LIST.forEach(state => {
        // Section A: About the Place
        expect(state.about).toBeDefined();
        expect(state.about.overview.length).toBeGreaterThan(20);
        expect(state.about.geography.length).toBeGreaterThan(10);
        expect(state.about.history.length).toBeGreaterThan(10);
        expect(state.about.landmarks.length).toBeGreaterThan(5);
        expect(state.about.languageInfo.length).toBeGreaterThan(5);
        expect(Array.isArray(state.about.interestingFacts)).toBe(true);
        expect(state.about.interestingFacts.length).toBeGreaterThanOrEqual(2);

        // Section B: Famous Places
        expect(Array.isArray(state.attractions)).toBe(true);
        expect(state.attractions.length).toBeGreaterThanOrEqual(2);
        state.attractions.forEach(att => {
          expect(att.name).toBeDefined();
          expect(att.image).toBeDefined();
          expect(att.description.length).toBeGreaterThan(10);
          expect(att.whyFamous).toBeDefined();
        });

        // Section C: Famous Festivals
        expect(Array.isArray(state.festivals)).toBe(true);
        expect(state.festivals.length).toBeGreaterThanOrEqual(2);
        state.festivals.forEach(fest => {
          expect(fest.name).toBeDefined();
          expect(fest.seasonOrMonth).toBeDefined();
          expect(fest.image).toBeDefined();
          expect(fest.description.length).toBeGreaterThan(10);
        });

        // Section D: Cultural Heritage
        expect(state.culture).toBeDefined();
        expect(state.culture.clothing.length).toBeGreaterThan(10);
        expect(state.culture.dance.length).toBeGreaterThan(10);
        expect(state.culture.music.length).toBeGreaterThan(10);
        expect(state.culture.food.length).toBeGreaterThan(10);
        expect(state.culture.handicrafts.length).toBeGreaterThan(10);

        // Section E: Image Gallery
        expect(Array.isArray(state.gallery)).toBe(true);
        expect(state.gallery.length).toBeGreaterThanOrEqual(2);
        state.gallery.forEach(img => {
          expect(img.title).toBeDefined();
          expect(img.image).toBeDefined();
          expect(img.caption).toBeDefined();
        });
      });
    });

    it('supports alias routing so both arunachal and arunachal-pradesh resolve correctly', () => {
      expect(NORTHEAST_STATES_DATA['arunachal']).toBeDefined();
      expect(NORTHEAST_STATES_DATA['arunachal-pradesh']).toBeDefined();
      expect(NORTHEAST_STATES_DATA['arunachal'].name).toBe('Arunachal Pradesh');
      expect(NORTHEAST_STATES_DATA['arunachal-pradesh'].name).toBe('Arunachal Pradesh');
    });
  });
});
