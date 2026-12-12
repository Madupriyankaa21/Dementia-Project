// CogniCare - Floating AI Robot Assistant Intelligence Engine
// Strict Role Isolation: Patient vs Caregiver Capabilities

export type AssistantRole = 'patient' | 'caregiver' | 'visitor';

export interface AssistantResponse {
  text: string;
  category: 'game_guide' | 'northeast_culture' | 'caregiver_help' | 'restriction_notice' | 'general_help';
  suggestedPrompts?: string[];
  spokenText?: string;
}

export class RobotAssistantEngine {
  /**
   * Generates response based on user role and query.
   * Strictly enforces patient and caregiver restrictions.
   */
  public static processQuery(
    rawQuery: string,
    role: AssistantRole,
    language: string = 'en'
  ): AssistantResponse {
    const query = (rawQuery || '').toLowerCase().trim();

    // -------------------------------------------------------------
    // CAREGIVER CHATBOT PERMISSION & RESTRICTION RULES
    // -------------------------------------------------------------
    if (role === 'caregiver') {
      // Restriction: DO NOT independently analyze patient progress reports, summarize performance, or provide patient analytics
      if (
        query.includes('analyze') ||
        query.includes('summarize patient') ||
        query.includes('progress report') ||
        query.includes('score summary') ||
        query.includes('patient performance') ||
        query.includes('patient analytics') ||
        query.includes('is patient improving') ||
        query.includes('deteriorating') ||
        query.includes('clinical evaluation')
      ) {
        return {
          category: 'restriction_notice',
          text: `🔒 Notice: As an authorized clinical caregiver, please view patient analytics, assessment scores, longitudinal trends, and game accuracy directly in your functional Caregiver Dashboard and Patient Progress tab. The AI assistant does not perform independent clinical analytics, summarize private records, or expose unauthorized patient telemetry.`,
          suggestedPrompts: [
            'How to schedule a daily routine reminder?',
            'How to add family memory cards with 3 hints?',
            'How to download patient clinical PDF reports?',
            'DPDP Act 2023 data compliance info'
          ]
        };
      }

      // Approved Caregiver Capability: Navigation & Portal Help
      if (query.includes('reminder') || query.includes('schedule') || query.includes('routine')) {
        return {
          category: 'caregiver_help',
          text: `📋 Scheduling Routine Reminders:\n\n1. Navigate to the "Manage Reminders & Routine" tab in your Caregiver Portal.\n2. Click "Add Reminder".\n3. Choose from 10 categories (Medication, Breakfast, Lunch, Dinner, Water, Walking, Hygiene, Doctor, Sleep, Other).\n4. Select Repeat Frequency: Once, Every Day, Selected Days, or Custom.\n5. Provide title, time, and optional patient instructions.\n6. Live patient adherence updates automatically as the patient completes routines!`,
          suggestedPrompts: [
            'How to add family memory cards with 3 hints?',
            'How to download patient clinical PDF reports?'
          ]
        };
      }

      if (query.includes('memory') || query.includes('hint') || query.includes('photo')) {
        return {
          category: 'caregiver_help',
          text: `📸 Curating Family Memory Cards:\n\n1. Select the "Manage Patient Memories" tab.\n2. Click "Add Memory Card".\n3. Provide the Person’s Name, Relationship, and Personal Story.\n4. Enter the 3 Progressive Hints:\n   • Hint 1: General closeness clue\n   • Hint 2: Family context or routine\n   • Hint 3: Direct identity clue\n5. Upload or link a photograph.\n6. The patient can then engage with this memory card interactively in their My Memories module!`,
          suggestedPrompts: [
            'How to schedule a daily routine reminder?',
            'How to download patient clinical PDF reports?'
          ]
        };
      }

      if (query.includes('pdf') || query.includes('download') || query.includes('report')) {
        return {
          category: 'caregiver_help',
          text: `📄 Downloading Clinical PDF Reports:\n\n1. Click "Download Reports" in your Caregiver Portal.\n2. Choose "Download PDF Report".\n3. The generated document contains patient identification, longitudinal cognitive scores across 5 categories, session completion accuracy, and DPDP Act 2023 compliance stamps suitable for clinical review.`,
          suggestedPrompts: [
            'How to schedule a daily routine reminder?',
            'DPDP Act 2023 data compliance info'
          ]
        };
      }

      if (query.includes('privacy') || query.includes('dpdp') || query.includes('consent') || query.includes('data')) {
        return {
          category: 'caregiver_help',
          text: `🛡️ DPDP Act 2023 Compliance & Data Protection:\n\nCogniCare strictly implements patient isolation and data minimization. Caregivers only have access to their designated authorized patient. All data is encrypted locally and in SQLite, and cognitive gameplay remains exclusive to the patient.`,
          suggestedPrompts: [
            'How to schedule a daily routine reminder?',
            'How to add family memory cards with 3 hints?'
          ]
        };
      }

      // Default Caregiver Help
      return {
        category: 'caregiver_help',
        text: `👋 Hello Doctor / Caregiver! I am your CogniCare Portal Assistant. I can assist you with application navigation, scheduling reminders, adding 3-hint memory cards, or generating clinical PDF reports. What would you like help with?`,
        suggestedPrompts: [
          'How to schedule a daily routine reminder?',
          'How to add family memory cards with 3 hints?',
          'How to download patient clinical PDF reports?',
          'DPDP Act 2023 data compliance info'
        ]
      };
    }

    // -------------------------------------------------------------
    // PATIENT CHATBOT PERMISSION & RESTRICTION RULES
    // -------------------------------------------------------------

    // Restriction 1: NO AI Daily Companion Chatbot
    if (
      query.includes('tell me a joke') ||
      query.includes('i am lonely') ||
      query.includes('be my friend') ||
      query.includes('chat with me') ||
      query.includes('talk to me about life') ||
      query.includes('how are you today') ||
      query.includes('who are you')
    ) {
      if (query.includes('who are you')) {
        return {
          category: 'game_guide',
          text: `🤖 Hello! I am your friendly CogniCare Assistant! I am here as your Cognitive Game Guide and Northeast Culture Assistant. I can explain the rules of our 4 cognitive memory games, or share beautiful stories, festivals, and places from the eight Northeast states!`,
          suggestedPrompts: [
            'How to play Picture Matching?',
            'Tell me about Assam & Bihu',
            'Explore Northeast Heritage'
          ]
        };
      }

      return {
        category: 'restriction_notice',
        text: `🌸 Hello! I am your CogniCare Game Guide and Northeast Culture Assistant. While I am not a casual companion chatbot, I would love to guide you through any of our 4 fun cognitive games, or share delightful cultural traditions and festivals from our eight Northeast states! Which would you like to explore?`,
        suggestedPrompts: [
          'How to play Picture Matching?',
          'Explain Sequence Recall rules',
          'Tell me about Bihu in Assam',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Restriction 2: NO AI Memory Conversation Assistant
    if (
      query.includes('my family photo') ||
      query.includes('my memories') ||
      query.includes('who is in my photo') ||
      query.includes('family memory') ||
      query.includes('my daughter') ||
      query.includes('my son') ||
      query.includes('my grandson')
    ) {
      return {
        category: 'restriction_notice',
        text: `❤️ For your personal family photographs and memories, please tap the "My Memories" card on your dashboard! Your caregiver has created special family memory cards with 3 gentle progressive hints and warm audio stories just for you.`,
        suggestedPrompts: [
          'How to play Picture Matching?',
          'Tell me about Northeast festivals',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Restriction 3: NO AI Daily Routine Assistant
    if (
      query.includes('my medicine') ||
      query.includes('pill') ||
      query.includes('my routine') ||
      query.includes('my reminder') ||
      query.includes('doctor appointment') ||
      query.includes('did i take') ||
      query.includes('set a reminder')
    ) {
      return {
        category: 'restriction_notice',
        text: `⏰ For your daily schedule, medications, meals, and reminders, please view the "Today's Routine & Reminders" section directly on your dashboard. You can mark each routine as completed with a single tap!`,
        suggestedPrompts: [
          'How to play Picture Matching?',
          'Tell me about Hornbill Festival in Nagaland',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Medical advice guard
    if (
      query.includes('cure') ||
      query.includes('prescribe') ||
      query.includes('prescription') ||
      query.includes('medical') ||
      query.includes('diagnosis') ||
      query.includes('treatment') ||
      query.includes('blood pressure reading') ||
      query.includes('doctor advice')
    ) {
      return {
        category: 'restriction_notice',
        text: `🩺 Gentle Note: I am your friendly cognitive game guide and cultural assistant. I do not provide medical diagnosis or treatment advice. Please consult your family doctor or caregiver for any clinical or health inquiries!`,
        suggestedPrompts: [
          'How to play Picture Matching?',
          'Tell me about Northeast Heritage'
        ]
      };
    }

    // -------------------------------------------------------------
    // APPROVED CAPABILITY A: COGNITIVE GAME GUIDE
    // -------------------------------------------------------------
    if (
      query.includes('picture matching') ||
      query.includes('match') ||
      query.includes('card') ||
      query.includes('game 1')
    ) {
      return {
        category: 'game_guide',
        text: `🎴 How to Play Picture Matching:\n\n1. You will see gentle cards placed face down with familiar Northeast symbols (like the Jaapi hat, one-horned rhino, or tea leaf).\n2. Tap any card to flip it over.\n3. Tap a second card to find its matching twin.\n4. If they match, they stay open with a cheerful chime!\n5. If they differ, they gently turn back over so you can remember their positions.\n\nTake your time with complete calm — there is no rush and no countdown timer!`,
        suggestedPrompts: [
          'Explain Sequence Recall rules',
          'Explain Everyday Objects game',
          'What do my cognitive scores mean?'
        ]
      };
    }

    if (
      query.includes('sequence recall') ||
      query.includes('sequence') ||
      query.includes('remember order') ||
      query.includes('game 2')
    ) {
      return {
        category: 'game_guide',
        text: `✨ How to Play Sequence Recall:\n\n1. Watch the screen as traditional items (like a golden bell, hornbill feather, or tea bowl) gently glow one by one in a specific sequence.\n2. When the demonstration finishes, tap the items in the exact same order.\n3. If you ever feel unsure, gentle hints are available to help you.\n\nThis activity exercises working memory and attention in a soothing, supportive manner!`,
        suggestedPrompts: [
          'How to play Picture Matching?',
          'Explain Cultural Quiz game',
          'What do my cognitive scores mean?'
        ]
      };
    }

    if (
      query.includes('everyday object') ||
      query.includes('object recognition') ||
      query.includes('household') ||
      query.includes('game 3')
    ) {
      return {
        category: 'game_guide',
        text: `👒 How to Play Everyday Objects:\n\n1. Look at the clear photograph of a familiar traditional utensil, handloom tool, or household item.\n2. Select the matching name from the friendly choices.\n3. You can tap the speaker button to hear the item's name read aloud.\n\nThis gentle activity strengthens object recognition and word association!`,
        suggestedPrompts: [
          'How to play Picture Matching?',
          'Explain Sequence Recall rules',
          'Explain Cultural Quiz game'
        ]
      };
    }

    if (
      query.includes('cultural quiz') ||
      query.includes('quiz') ||
      query.includes('reminiscence') ||
      query.includes('game 4')
    ) {
      return {
        category: 'game_guide',
        text: `🎺 How to Play Cultural Reminiscence Quiz:\n\n1. Enjoy warm, stress-free questions celebrating Bihu, hornbill songs, traditional food, and scenic Northeast places.\n2. Choose the answer that feels right to you.\n3. Every attempt is celebrated — there are no negative scores, only joyful reminiscence!`,
        suggestedPrompts: [
          'How to play Picture Matching?',
          'What do my cognitive scores mean?',
          'Tell me about Assam & Bihu'
        ]
      };
    }

    if (
      query.includes('score') ||
      query.includes('result') ||
      query.includes('percentage') ||
      query.includes('assessment')
    ) {
      return {
        category: 'game_guide',
        text: `🧠 Understanding Your Cognitive Scores:\n\nYour friendly assessment measures five gentle areas:\n• Memory: How well you recall familiar pictures and sequences.\n• Attention: Staying focused on matching pairs.\n• Recognition: Identifying daily objects and tools.\n• Problem-Solving: Choosing the right sequence of actions.\n• Logic: Making sensible connections.\n\nEvery game you play keeps your mind active and healthy!`,
        suggestedPrompts: [
          'How to play Picture Matching?',
          'Explain Sequence Recall rules',
          'Explore Northeast Heritage'
        ]
      };
    }

    // -------------------------------------------------------------
    // APPROVED CAPABILITY B: NORTHEAST CULTURE ASSISTANT (ALL 8 STATES)
    // -------------------------------------------------------------

    // Assam
    if (query.includes('assam') || query.includes('bihu') || query.includes('kaziranga') || query.includes('majuli') || query.includes('kamakhya')) {
      return {
        category: 'northeast_culture',
        text: `🌾 Assam — Land of the Brahmaputra:\n\n• Language: Assamese (অসমীয়া).\n• Famous Places: Kaziranga National Park (home to the one-horned rhino), Kamakhya Temple on Nilachal hill, Majuli (world's largest river island), and the royal Ahom Rang Ghar.\n• Festivals: Rongali Bihu in spring with dhol drums and pepa flutes, Ambubachi Mela, and Bhogali Bihu.\n• Culture: Golden Muga silk, Phulam Gamosa, Satriya classical dance, and delicious Khar and Masor Tenga!\n\nTap "Explore" on Assam in your dashboard to view its dedicated photo gallery!`,
        suggestedPrompts: [
          'Tell me about Arunachal Pradesh & Tawang',
          'Tell me about Meghalaya & Living Root Bridges',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Arunachal Pradesh
    if (query.includes('arunachal') || query.includes('tawang') || query.includes('sela') || query.includes('ziro') || query.includes('nyishi') || query.includes('losar')) {
      return {
        category: 'northeast_culture',
        text: `🏔️ Arunachal Pradesh — Land of Dawn-Lit Mountains:\n\n• Language: Nyishi.\n• Famous Places: Tawang Monastery (founded in 1680, 2nd largest in the world), frozen Sela Pass (13,700 ft), and the pine plateaus of Ziro Valley.\n• Festivals: Nyokum Yullo (harvest & nature harmony), Losar (Monpa Tibetan New Year with masked Cham dances), and Solung.\n• Culture: Nyishi woven cane Bopia helmets with hornbill crests, thangka paintings, and rich Donyi-Polo traditions!`,
        suggestedPrompts: [
          'Tell me about Manipur & Loktak Lake',
          'Tell me about Sikkim & Kangchenjunga',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Manipur
    if (query.includes('manipur') || query.includes('loktak') || query.includes('kangla') || query.includes('yaoshang') || query.includes('sangai')) {
      return {
        category: 'northeast_culture',
        text: `🌊 Manipur — The Jewel of India:\n\n• Language: Manipuri (Meiteilon).\n• Famous Places: Loktak Lake with circular floating Phumdis, Keibul Lamjao (world's only floating national park, home of dancing Sangai deer), and Kangla Fort.\n• Festivals: Yaoshang (5-day spring festival with Thabal Chongba moonlight dance), Lai Haraoba, and Ningol Chakouba.\n• Culture: Classical Manipuri Raas Leela dance, handwoven Phanek skirts, martial Thang-Ta, and Kangshoi stew!`,
        suggestedPrompts: [
          'Tell me about Meghalaya & Living Root Bridges',
          'Tell me about Nagaland & Hornbill Festival',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Meghalaya
    if (query.includes('meghalaya') || query.includes('cherrapunji') || query.includes('root bridge') || query.includes('dawki') || query.includes('wangala') || query.includes('khasi')) {
      return {
        category: 'northeast_culture',
        text: `☁️ Meghalaya — The Abode of Clouds:\n\n• Language: Khasi.\n• Famous Places: Living Root Bridges of Cherrapunji (guided rubber tree roots that grow stronger over centuries), Nohkalikai Falls, and the crystal-clear glass waters of Dawki.\n• Festivals: Wangala (100 nagra drums harvest thanksgiving to the Sun God) and the Nongkrem royal dance.\n• Culture: Elegant Jainsem silk attire, Duitara lute music, Jadoh spiced rice, and matrilineal family traditions!`,
        suggestedPrompts: [
          'Tell me about Mizoram & Cheraw dance',
          'Tell me about Tripura & Neermahal',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Mizoram
    if (query.includes('mizoram') || query.includes('cheraw') || query.includes('chapchar') || query.includes('aizawl') || query.includes('reiek') || query.includes('mizo')) {
      return {
        category: 'northeast_culture',
        text: `🎋 Mizoram — Land of the Blue Mountain:\n\n• Language: Mizo.\n• Famous Places: Reiek Tlang Mountain Peak, Phawngpui (sacred Blue Mountain), Vantawng Falls, and the mountain ridge city of Aizawl.\n• Festivals: Chapchar Kut (joyous spring festival after clearing hill fields) and Mim Kut.\n• Culture: The famous Cheraw bamboo dance with rhythmic clapping bamboo poles, colorful Puanchei handloom, and the selfless community spirit of Tlawmngaihna!`,
        suggestedPrompts: [
          'Tell me about Nagaland & Hornbill Festival',
          'Tell me about Sikkim & Kangchenjunga',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Nagaland
    if (query.includes('nagaland') || query.includes('hornbill') || query.includes('dzukou') || query.includes('kohima') || query.includes('ao') || query.includes('nagamese')) {
      return {
        category: 'northeast_culture',
        text: `🎺 Nagaland — The Land of Festivals:\n\n• Language: Ao and Nagamese.\n• Famous Places: Emerald Dzukou Valley (famous for seasonal blooming lilies), Kisama Heritage Village, and the historic Kohima War Memorial.\n• Festivals: Hornbill Festival (celebrated Dec 1–10 uniting all 16 Naga tribes), Moatsu festival of the Ao tribe, and Sekrenyi.\n• Culture: Distinctive tribal warrior shawls (Tsungkotepsu), deep hollow log drum beats, Morung wooden carvings, and Axone delicacies!`,
        suggestedPrompts: [
          'Tell me about Tripura & Neermahal',
          'Tell me about Assam & Bihu',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Tripura
    if (query.includes('tripura') || query.includes('neermahal') || query.includes('unakoti') || query.includes('ujjayanta') || query.includes('kharchi') || query.includes('kokborok')) {
      return {
        category: 'northeast_culture',
        text: `🏰 Tripura — Land of Fourteen Gods:\n\n• Language: Kokborok.\n• Famous Places: Neermahal (stunning water palace floating in Rudrasagar Lake), ancient 8th-century rock carvings at Unakoti, and royal Ujjayanta Palace.\n• Festivals: Kharchi Puja (worshipping the 14 protective gods) and Garia Puja spring harvest dance.\n• Culture: Rignai handwoven textiles, Hojagiri pitcher balance dance, and master cane & bamboo crafts!`,
        suggestedPrompts: [
          'Tell me about Sikkim & Kangchenjunga',
          'Tell me about Assam & Bihu',
          'Explore Northeast Heritage'
        ]
      };
    }

    // Sikkim
    if (query.includes('sikkim') || query.includes('kangchenjunga') || query.includes('rumtek') || query.includes('tsomgo') || query.includes('nathula') || query.includes('nepali')) {
      return {
        category: 'northeast_culture',
        text: `🏔️ Sikkim — Under the Sacred Kangchenjunga:\n\n• Language: Nepali.\n• Famous Places: Sacred Tsomgo Glacial Lake (12,300 ft), Rumtek Dharma Chakra Monastery, and Nathu La pass on the ancient Silk Route.\n• Festivals: Pang Lhabsol (venerating Mount Kangchenjunga with warrior dances), Losar, and Saga Dawa.\n• Culture: Traditional Bakhu robe, monastic Cham dances, steamed Momos, warm Thukpa, and 100% organic living!`,
        suggestedPrompts: [
          'Tell me about Assam & Bihu',
          'Tell me about Arunachal Pradesh & Tawang',
          'Explore Northeast Heritage'
        ]
      };
    }

    // General Heritage Module Guidance
    if (query.includes('heritage') || query.includes('culture') || query.includes('northeast') || query.includes('states') || query.includes('festival')) {
      return {
        category: 'northeast_culture',
        text: `🧭 Explore Northeast Heritage & Folklore:\n\nCogniCare celebrates all eight Northeast states:\n1. Assam (Assamese)\n2. Arunachal Pradesh (Nyishi)\n3. Manipur (Manipuri)\n4. Meghalaya (Khasi)\n5. Mizoram (Mizo)\n6. Nagaland (Ao and Nagamese)\n7. Tripura (Kokborok)\n8. Sikkim (Nepali)\n\nEvery state has its own dedicated page on your dashboard with About the Place, Famous Places, Festivals, Cultural Heritage, and an Image Gallery!`,
        suggestedPrompts: [
          'Tell me about Assam & Bihu',
          'Tell me about Arunachal Pradesh & Tawang',
          'Tell me about Manipur & Loktak Lake',
          'Tell me about Meghalaya & Living Root Bridges'
        ]
      };
    }

    // Default Friendly Fallback for Patient
    return {
      category: 'general_help',
      text: `🌸 Hello! I am your CogniCare Assistant robot. I can help you with:\n\n1. 🎮 Cognitive Game Rules & Instructions (Picture Matching, Sequence Recall, Everyday Objects, Cultural Quiz).\n2. 🏔️ Stories, famous places, and festivals of all 8 Northeast states!\n\nWhat would you like to explore today?`,
      suggestedPrompts: [
        'How to play Picture Matching?',
        'Tell me about Assam & Bihu',
        'Tell me about Hornbill Festival in Nagaland',
        'Explore Northeast Heritage'
      ]
    };
  }
}
