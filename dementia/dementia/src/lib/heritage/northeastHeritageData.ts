export interface HeritageAttraction {
  name: string;
  image: string;
  description: string;
  whyFamous?: string;
}

export interface HeritageFestival {
  name: string;
  seasonOrMonth: string;
  image: string;
  description: string;
  culturalSignificance?: string;
  activities?: string;
}

export interface StateHeritageInfo {
  id: string;
  name: string;
  nativeName: string;
  language: string;
  bannerImage: string;
  cardImage: string;
  shortDescription: string;
  about: {
    overview: string;
    geography: string;
    history: string;
    landmarks: string;
    culturalImportance: string;
    languageInfo: string;
    interestingFacts: string[];
  };
  attractions: HeritageAttraction[];
  festivals: HeritageFestival[];
  culture: {
    clothing: string;
    dance: string;
    music: string;
    food: string;
    handicrafts: string;
    celebrations?: string;
    customs?: string;
  };
  gallery: {
    title: string;
    image: string;
    caption: string;
  }[];
}

export const NORTHEAST_STATES_DATA: Record<string, StateHeritageInfo> = {
  assam: {
    id: 'assam',
    name: 'Assam',
    nativeName: 'অসম',
    language: 'Assamese',
    cardImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=1200&q=80',
    shortDescription: 'The land of the mighty Brahmaputra river, green tea gardens, and the revered one-horned rhinoceros.',
    about: {
      overview: 'Assam is the welcoming gateway to Northeast India, blessed by the expansive Brahmaputra river, rolling emerald tea estates, ancient sacred shrines, and diverse peaceful communities.',
      geography: 'Spans the lush Brahmaputra and Barak river valleys surrounded by the Himalayan foothills, the Karbi hills, and the green Barail mountain ranges.',
      history: 'Ruled for six glorious centuries by the valiant Ahom dynasty who built great monuments like Rang Ghar and successfully defended the realm against multiple invasions.',
      landmarks: 'Kaziranga National Park, Kamakhya Temple atop Nilachal hill, Majuli (the world’s largest inhabited river island), and the royal Ahom amphitheatre Rang Ghar in Sivasagar.',
      culturalImportance: 'Assamese society celebrates harmony through the universal spirit of Bihu, the Vaishnavite Neo-Bhakti monastic tradition founded by Srimanta Sankardev, and the bell-metal craft of Sarthebari.',
      languageInfo: 'Assamese (অসমীয়া) is an ancient Indo-Aryan language with its own rich literary history, script, and soothing folk proverbs.',
      interestingFacts: [
        'Kaziranga National Park is home to two-thirds of the entire world population of great one-horned rhinoceroses.',
        'Majuli is recognized as the world’s largest inhabited river island on the sacred Brahmaputra.',
        'Assam produces the world-renowned Golden Muga Silk, which naturally shines brighter with every wash.'
      ]
    },
    attractions: [
      {
        name: 'Kaziranga National Park',
        image: 'https://images.unsplash.com/photo-1575550959106-5a7defe28b56?auto=format&fit=crop&w=600&q=80',
        description: 'World Heritage Sanctuary home to two-thirds of the world’s great Indian one-horned rhinoceroses and wild water buffaloes.',
        whyFamous: 'Famous worldwide as the ultimate success story of wildlife conservation protecting the prehistoric one-horned rhino.'
      },
      {
        name: 'Kamakhya Temple',
        image: 'https://images.unsplash.com/photo-1621847468516-1ed5d0df56fe?auto=format&fit=crop&w=600&q=80',
        description: 'Historic Shakti shrine perched on Nilachal Hill in Guwahati, renowned for the annual Ambubachi Mela and exquisite stone architecture.',
        whyFamous: 'One of the oldest and most revered of the 51 Shakti Peethas in India, celebrating divine feminine creation.'
      },
      {
        name: 'Majuli River Island',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
        description: 'Serene riverine island on the Brahmaputra, the vibrant cradle of Satriya dance, mask-making, and monastic Vaishnavite heritage.',
        whyFamous: 'World-famous spiritual center of Srimanta Sankardev’s 500-year-old living monastic Satras.'
      },
      {
        name: 'Sivasagar Rang Ghar',
        image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80',
        description: 'Historic two-storeyed royal amphitheatre built by Ahom King Pramatta Singha in 1746 for folk sports and Rongali Bihu celebrations.',
        whyFamous: 'Often regarded as Asia’s first amphitheatre and the proud architectural emblem of the Ahom kingdom.'
      },
      {
        name: 'Brahmaputra Riverfront',
        image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80',
        description: 'One of the world’s great sacred rivers, providing life, soothing breezes, and sunset ferry journeys across Assam.',
        whyFamous: 'The lifeblood of Assamese civilization, celebrated in legendary songs of Dr. Bhupen Hazarika.'
      }
    ],
    festivals: [
      {
        name: 'Rongali Bihu (Bohag Bihu)',
        seasonOrMonth: 'Mid-April (Spring)',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
        description: 'Joyous spring festival marking the Assamese New Year with dhol beats, buffalo horn pepa flutes, red Phulam Gamosa, and community feasts.',
        culturalSignificance: 'Marks the onset of the agricultural cycle, springtime fertility, and renewal of affection among friends and family.',
        activities: 'Husori folk dancing from house to house, gifting handwoven Gamosas to elders, preparing Pitha and Laru.'
      },
      {
        name: 'Ambubachi Mela',
        seasonOrMonth: 'June (Monsoon)',
        image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=600&q=80',
        description: 'Sacred monsoon celebration at Kamakhya Temple celebrating the fertility of Mother Earth with devotional singing and holy blessings.',
        culturalSignificance: 'Reveres Mother Earth during her annual monsoon rejuvenation period.',
        activities: 'Pilgrims gather from all corners of India for devotional kirtans and receive sacred cloth prasad.'
      },
      {
        name: 'Bhogali Bihu (Magh Bihu)',
        seasonOrMonth: 'Mid-January (Winter)',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Warm harvest festival celebrated after granaries are filled, marked by tall thatch Meji bonfires at dawn and community feasting.',
        culturalSignificance: 'Giving thanks for the winter crop harvest and praying for prosperity and community warmth.',
        activities: 'Building Bhelaghar thatch cottages, lighting dawn Meji fires with prayers, and sharing Jolpan with curd and jaggery.'
      }
    ],
    culture: {
      clothing: 'Assamese women wear the elegant two-piece Mekhela Chador handwoven from golden Muga silk, while men wear the sacred Phulam Gamosa towel with pride.',
      dance: 'The energetic Rongali Bihu dance characterized by swift hand movements and hip sways, alongside the sacred classical Satriya dance.',
      music: 'Rhythmic beats of the wooden Dhol drum, resonant buffalo-horn Pepa trumpet, bamboo Gogona mouth harp, and spiritual Borgeet hymns.',
      food: 'Soothing alkaline Khar, light tangy Masor Tenga fish curry, aromatic Joha rice, sweet coconut Laru, and baked Til Pitha rolls.',
      handicrafts: 'Fine bell-metal craft from Sarthebari, woven Jaapi sun hats, and brass Xorai offering trays.',
      celebrations: 'Community Bihu fields where elders sit comfortably enjoying traditional tunes and family gatherings.',
      customs: 'Touching elders’ feet and presenting a lovingly woven Gamosa as the highest token of respect and affection.'
    },
    gallery: [
      { title: 'Kaziranga Rhino at Sunrise', image: 'https://images.unsplash.com/photo-1575550959106-5a7defe28b56?auto=format&fit=crop&w=600&q=80', caption: 'The gentle one-horned rhino grazing peacefully in the tall grassland.' },
      { title: 'Brahmaputra Sunset', image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80', caption: 'The golden crimson glow over the sacred river Brahmaputra.' },
      { title: 'Emerald Tea Gardens', image: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=600&q=80', caption: 'Lush green tea rows stretching across upper Assam rolling plains.' },
      { title: 'Historic Rang Ghar', image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80', caption: 'The Ahom royal amphitheatre that hosted ancient folk celebrations.' }
    ]
  },

  'arunachal-pradesh': {
    id: 'arunachal-pradesh',
    name: 'Arunachal Pradesh',
    nativeName: 'অৰুণাচল প্ৰদেশ',
    language: 'Nyishi',
    cardImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    shortDescription: 'The Land of Dawn-Lit Mountains: Tawang Monastery, snowbound Himalayan passes, and colorful Nyokum festivals.',
    about: {
      overview: 'Arunachal Pradesh is India’s easternmost state where the first sunrise gently touches the subcontinent. It is an untouched paradise of snow peaks, deep valleys, and 26 major vibrant indigenous tribes.',
      geography: 'Spans snow-clad Eastern Himalayan mountain ridges, pine canyons, and subtropical river basins where the mighty Siang flows south.',
      history: 'Ancient homeland of proud tribal societies practicing nature worship alongside centuries-old Buddhist monastic learning in Tawang and West Kameng.',
      landmarks: '400-year-old Tawang Monastery (second largest in the world), frozen Sela Lake at 13,700 ft, Ziro Valley pine plateaus, and pristine Namdapha forests.',
      culturalImportance: 'Rich tapestry of indigenous Nyishi, Adi, and Apatani sun-and-moon (Donyi-Polo) spiritual traditions alongside Mahayana Buddhist heritage.',
      languageInfo: 'Nyishi is the language of the largest tribal community in the state, rich in nature metaphors and oral epics.',
      interestingFacts: [
        'Dong Valley in Arunachal Pradesh receives the very first morning sunlight in India at 4:30 AM.',
        'Tawang Monastery, perched at 10,000 feet, was founded in 1680 and holds thousands of rare ancient scriptures.',
        'The state has over 500 species of rare, colorful orchids blooming across its mountain slopes.'
      ]
    },
    attractions: [
      {
        name: 'Tawang Monastery (Galden Namgey Lhatse)',
        image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80',
        description: 'Founded in 1680, this majestic hillside monastery is the second largest in the world, holding thousands of ancient Buddhist scriptures.',
        whyFamous: 'The largest Buddhist monastery in India and spiritual center for Himalayan Mahayana Buddhism.'
      },
      {
        name: 'Sela Pass & Sela Lake (13,700 ft)',
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
        description: 'Dramatic snowbound mountain pass with the sacred frozen Sela Lake surrounded by fluttering Buddhist prayer flags.',
        whyFamous: 'The iconic high-altitude mountain gateway connecting Tawang to the rest of India.'
      },
      {
        name: 'Ziro Valley Pine Plateau',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
        description: 'World Heritage cultural landscape of the Apatani tribe known for sustainable wet paddy-cum-fish cultivation and pine-fringed villages.',
        whyFamous: 'Celebrated for its harmonious indigenous farming systems and annual outdoor music celebrations.'
      }
    ],
    festivals: [
      {
        name: 'Nyokum Yullo (Nyishi Festival)',
        seasonOrMonth: 'February 26–28',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Great agrarian festival of the Nyishi tribe celebrating harvest bounty, peace, and harmony between nature and humanity.',
        culturalSignificance: 'Invokes the blessings of nature deities for abundant crops and health for all living beings.',
        activities: 'Community prayer chanting by high priests (Nyibu), sacrifice of local grains, and ceremonial circle dances.'
      },
      {
        name: 'Losar Festival (Monpa New Year)',
        seasonOrMonth: 'February / March',
        image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=600&q=80',
        description: 'Joyous 15-day celebration in Tawang and West Kameng with sacred cham mask dances, prayer flags, and sweet family treats.',
        culturalSignificance: 'Marks the Tibetan New Year, warding off negative energies and welcoming wisdom and happiness.',
        activities: 'Masked monastery Cham dances, butter lamps lighting, hoisting colorful prayer flags, and community feasts.'
      },
      {
        name: 'Solung Festival (Adi Tribe)',
        seasonOrMonth: 'September 1',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
        description: 'Ten-day socio-religious harvest festival of the Adi community praying for plentiful harvests and prosperity.',
        culturalSignificance: 'Celebrates the origin of crops and livestock with deep cultural reverence.',
        activities: 'Ponung folk dances performed by women, storytelling of ancestral migrations, and sharing rice brew.'
      }
    ],
    culture: {
      clothing: 'Nyishi men wear woven cane helmets (Bopia) traditionally decorated with hornbill crest motifs, accompanied by handspun cotton coats.',
      dance: 'The sacred Cham masked dance of Buddhist monks and vibrant circle folk dances (Rikham Pada and Ponung).',
      music: 'Chants honoring Donyi-Polo, traditional hollow bamboo zithers, and brass temple gongs.',
      food: 'Pika Pila (bamboo shoot pickle with pork), Lukter (dry chili meat), and warm comforting millet bread.',
      handicrafts: 'Fine cane and bamboo weaving, Tibetan thangka scrolls, and hand-knotted wool rugs from Monpa artisans.',
      celebrations: 'Village community squares where folk epics are sung under the open mountain sky.',
      customs: 'Reverence for elder wisdom and deep spiritual ties with trees, rivers, and high mountain passes.'
    },
    gallery: [
      { title: 'Tawang Monastery in Snow', image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80', caption: 'The ancient monastery overlooking snow-capped mountain ridges.' },
      { title: 'Ziro Valley Pine Landscape', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80', caption: 'Pristine Apatani village landscape nestled in gentle pines.' },
      { title: 'Frozen Sela Lake', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', caption: 'Crystal turquoise ice on the high-altitude pass.' }
    ]
  },

  manipur: {
    id: 'manipur',
    name: 'Manipur',
    nativeName: 'মণিপুর',
    language: 'Manipuri',
    cardImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
    shortDescription: 'The Jewel of India: Floating islands of Loktak Lake, classical Raas Leela, and ancient martial arts.',
    about: {
      overview: 'Manipur, famously described by Pandit Nehru as the Jewel of India, is a lush oval valley surrounded by blue mountains, celebrated for world-class classical dance, rich folklore, and living traditions.',
      geography: 'A serene central oval valley surrounded by nine mountain ranges with the unique Loktak freshwater ecosystem.',
      history: 'An ancient kingdom with over two thousand years of documented history, legendary for Sagol Kangjei (the original polo) and sovereign Meitei kings.',
      landmarks: 'Loktak Lake with circular floating Phumdis, Keibul Lamjao (world’s only floating national park), and the ancient Kangla Fort.',
      culturalImportance: 'Renowned for exquisite classical Manipuri Raas Leela dance, and the historic matriarchal market Ima Keithel run entirely by thousands of mothers.',
      languageInfo: 'Manipuri (also known as Meiteilon) is an official Eighth Schedule language with its ancient Meitei Mayek script.',
      interestingFacts: [
        'Modern polo originated in Manipur as Sagol Kangjei and was played on small, sturdy Manipuri ponies.',
        'Keibul Lamjao National Park on Loktak Lake is the world’s only floating wildlife sanctuary.',
        'Ima Keithel in Imphal is a 500-year-old market operated solely by over 5,000 married women traders.'
      ]
    },
    attractions: [
      {
        name: 'Loktak Lake & Floating Phumdis',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
        description: 'Largest natural freshwater lake in Northeast India, famous for circular floating biomass islands and gentle wooden canoes.',
        whyFamous: 'Famous for its picturesque floating islands (phumdis) that drift gently across pristine waters.'
      },
      {
        name: 'Keibul Lamjao National Park',
        image: 'https://images.unsplash.com/photo-1575550959106-5a7defe28b56?auto=format&fit=crop&w=600&q=80',
        description: 'World’s only floating wildlife sanctuary, the last remaining natural home of the gentle dancing deer Sangai.',
        whyFamous: 'The sole natural habitat of the endangered brow-antlered Sangai deer.'
      },
      {
        name: 'Kangla Fort',
        image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80',
        description: 'Historic seat of Manipuri royalty on the banks of the Imphal River, holding sacred shrines and the Kangla Sha dragon monuments.',
        whyFamous: 'The historic royal center of Manipur holding deep emotional and archaeological significance.'
      }
    ],
    festivals: [
      {
        name: 'Yaoshang (Spring Festival of Joy)',
        seasonOrMonth: 'March (Spring)',
        image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=600&q=80',
        description: 'Grand 5-day spring celebration with community sports, color play, and the joyful evening moonlit circle dance Thabal Chongba.',
        culturalSignificance: 'Manipur’s premier spring festival celebrating community unity and youthful energy.',
        activities: 'Burning of thatch huts at sunset, children collecting gifts, and moonlight Thabal Chongba dancing.'
      },
      {
        name: 'Lai Haraoba',
        seasonOrMonth: 'May',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
        description: 'Ancient ceremonial ritual festival honoring the sylvan ancestral deities (Umang Lai) with sacred Maibi chants and graceful gestures.',
        culturalSignificance: 'Celebrates the creation of the universe and preserves the original pre-Hindu folklore of the Meitei.',
        activities: 'Maibi priestesses leading graceful ritual processions, musical chants on the Pena lute, and community prayers.'
      },
      {
        name: 'Ningol Chakouba',
        seasonOrMonth: 'November',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Emotional family homecoming festival where brothers invite their married sisters and maternal relatives for a royal feast and blessings.',
        culturalSignificance: 'Celebrates the sacred bond of love between brothers, sisters, and married daughters.',
        activities: 'Brothers preparing lavish traditional fish and rice feasts and presenting handloom gifts to sisters.'
      }
    ],
    culture: {
      clothing: 'Manipuri women wear the traditional Phanek wraparound skirt and sheer Innaphi scarf handwoven with delicate floral motifs.',
      dance: 'The internationally acclaimed classical Raas Leela depicting Radha and Krishna, and martial Thang-Ta sword-and-spear movements.',
      music: 'Pung (barrel drum) rhythms, the Pena bowed lute made of coconut shell and horsehair, and devotional Nat Sankirtana.',
      food: 'Kangshoi (light vegetable broth), Eromba (mashed vegetables seasoned with herbs), and black aromatic Chak-hao rice pudding.',
      handicrafts: 'Longpi black polished earthenware, Kauna water reed mats, and fine silk weaving.',
      celebrations: 'Evening courtyard dances where all generations participate under the full moon.',
      customs: 'Offering folded hands and gentle bowing, with highest honor bestowed upon mothers and grandmothers.'
    },
    gallery: [
      { title: 'Loktak Lake Sunset', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80', caption: 'Circular floating phumdis illuminated at dusk on Loktak Lake.' },
      { title: 'Manipuri Raas Leela', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80', caption: 'Classical Manipuri dancers in ornate mirrored Kumil skirts.' },
      { title: 'Kangla Dragon Emblem', image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80', caption: 'The sacred Kangla Sha dragon standing guard at the royal citadel.' }
    ]
  },

  meghalaya: {
    id: 'meghalaya',
    name: 'Meghalaya',
    nativeName: 'মেঘালয় (Abode of Clouds)',
    language: 'Khasi',
    cardImage: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
    shortDescription: 'The Abode of the Clouds: Majestic waterfalls, living root bridges, and pine-clad hills of Shillong.',
    about: {
      overview: 'Meghalaya is celebrated worldwide for its mist-wrapped plateau, cascading falls, sacred pine groves, and ancient matrilineal cultures where respect for family and nature is paramount.',
      geography: 'A high scenic plateau dividing the Assam valley from Bangladesh plains, encompassing the Khasi, Jaintia, and Garo hills.',
      history: 'Centuries of peaceful indigenous governance by tribal chiefs (Syiem) who preserved community sacred forests and built living root architectures.',
      landmarks: 'Living Root Bridges of Cherrapunji (Sohra), crystal-clear Umngot River at Dawki, Nohkalikai Falls, and the cleanest village Mawlynnong.',
      culturalImportance: 'Rich matrilineal heritage where family lineage and ancestral property pass through women, protected by sacred forest groves that hold centuries of herbal wisdom.',
      languageInfo: 'Khasi is an Austroasiatic language with a lyrical musical cadence, spoken across the Khasi and Jaintia Hills.',
      interestingFacts: [
        'Mawsynram in Meghalaya holds the Guinness World Record as the wettest place on Earth with 11,872 mm annual rain.',
        'Living Root Bridges are alive and grow stronger over centuries instead of deteriorating.',
        'Meghalaya has over 1,500 explored limestone and sandstone caves, including the longest in India.'
      ]
    },
    attractions: [
      {
        name: 'Double Decker Living Root Bridge',
        image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80',
        description: 'Ingenious living bio-engineering created by Khasi tribes by guiding rubber tree aerial roots across rushing jungle streams over decades.',
        whyFamous: 'A world-famous marvel of indigenous bio-engineering that grows stronger and sturdier with time.'
      },
      {
        name: 'Nohkalikai Falls (Sohra)',
        image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=600&q=80',
        description: 'One of India’s highest plunge waterfalls, cascading dramatically into a striking turquoise pool amidst misty cliffs.',
        whyFamous: 'India’s tallest plunge waterfall cascading 1,115 feet into an emerald-green pool.'
      },
      {
        name: 'Umngot River (Dawki)',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
        description: 'Glass-clear emerald river where wooden boats appear to float on pure air over smooth river pebbles.',
        whyFamous: 'Renowned as one of the cleanest and clearest natural freshwater rivers on Earth.'
      }
    ],
    festivals: [
      {
        name: 'Wangala Festival (100 Drums)',
        seasonOrMonth: 'November (Harvest)',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Grand Garo harvest thanksgiving festival honoring the Sun God Saljong, with synchronised beats of one hundred long wooden drums.',
        culturalSignificance: 'Thanksgiving to the Sun God for a prosperous harvest and fertility of the earth.',
        activities: 'Synchronized beats of 100 long nagra drums, feather headdress dances, and village feasting.'
      },
      {
        name: 'Nongkrem Dance Festival',
        seasonOrMonth: 'November',
        image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=600&q=80',
        description: 'Solemn 5-day religious thanksgiving ceremony in Smit celebrating peace and prosperity with royal silver crowns and gold attire.',
        culturalSignificance: 'Praying for bountiful harvest and good health for the entire Khasi kingdom.',
        activities: 'Khasi maidens dancing gracefully in gold ornaments, priests performing ancestral rituals, and drum accompaniment.'
      }
    ],
    culture: {
      clothing: 'Khasi women wear the elegant Jainsem and Dhara of natural muga silk with gold beads, while men wear turbans and silver chains.',
      dance: 'The rhythmic Shad Suk Mynsiem (Dance of Joyful Hearts) and the harvest Wangala celebration.',
      music: 'Acoustic guitar melodies, the Duitara string lute, and bamboo transverse flutes.',
      food: 'Jadoh (fragrant rice cooked with rich herbs), Dohkhlieh, and warm fermented bamboo shoot delicacies.',
      handicrafts: 'Intricate woven cane stools (Muda), split bamboo rain shields (Knup), and natural black clay pottery from Larnai.',
      celebrations: 'Family gatherings around warm kitchen hearths listening to soothing rainfall stories.',
      customs: 'Inheritance passing through the youngest daughter (Khadduh) who cares for parents in their senior years.'
    },
    gallery: [
      { title: 'Living Root Bridge', image: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80', caption: 'Handcrafted living rubber tree bridges of Cherrapunji.' },
      { title: 'Pine Hills of Shillong', image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80', caption: 'Cool, rolling hills that earned Shillong the name Scotland of the East.' },
      { title: 'Dawki Glass Water', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', caption: 'Boats floating like glass upon the Umngot river.' }
    ]
  },

  mizoram: {
    id: 'mizoram',
    name: 'Mizoram',
    nativeName: 'Mizoram',
    language: 'Mizo',
    cardImage: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    shortDescription: 'The Land of the Blue Mountain: Cheraw bamboo dance, warm community spirit Tlawmngaihna, and pine ridges.',
    about: {
      overview: 'Mizoram is a peaceful sanctuary of rolling evergreen hills, mist-covered mountain ridges, and a tight-knit society founded on mutual compassion (Tlawmngaihna) and music.',
      geography: 'Longitudinal mountain ridges with deep gorges, bordered by Myanmar and Bangladesh.',
      history: 'Centuries of democratic clan unity where bravery and selfless service to the community were the highest virtues.',
      landmarks: 'Phawngpui Blue Mountain, Reiek Mountain Peak, Vantawng Falls, and the winding mountain capital Aizawl.',
      culturalImportance: 'The high Mizo code of Tlawmngaihna demands selflessness, hospitality, and standing by neighbors in joy and grief.',
      languageInfo: 'Mizo (Mizo ṭawng) is a Tibeto-Burman language written in the Latin alphabet, noted for its rich poetry and hymns.',
      interestingFacts: [
        'Mizoram has one of India’s highest literacy rates at over 91%.',
        'The Cheraw bamboo dance is performed with incredible precision using 4 to 8 long bamboo poles.',
        'Traffic in Aizawl is famous across India for complete horn-free discipline and mutual courtesy.'
      ]
    },
    attractions: [
      {
        name: 'Reiek Tlang Mountain Peak',
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
        description: 'Spectacular cliff peak overlooking green valleys and hills, hosting the annual Anthurium festival.',
        whyFamous: 'Provides breathtaking panoramic 360-degree views across mist-covered hills.'
      },
      {
        name: 'Phawngpui (Blue Mountain)',
        image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80',
        description: 'Highest peak in Mizoram revered as the sacred abode of protective spirits, covered with rare orchids and rhododendrons.',
        whyFamous: 'The highest natural peak in Mizoram with legendary sacred folklore.'
      },
      {
        name: 'Vantawng Falls',
        image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=600&q=80',
        description: 'Highest and most spectacular two-tiered waterfall in Mizoram surrounded by lush bamboo groves near Thenzawl.',
        whyFamous: 'The highest waterfall in Mizoram cascading 750 feet down sheer cliffs.'
      }
    ],
    festivals: [
      {
        name: 'Chapchar Kut',
        seasonOrMonth: 'March (Spring)',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
        description: 'Joyful spring festival celebrated after clearing hill fields, filled with colorful Cheraw bamboo dances and community singing.',
        culturalSignificance: 'Celebrates spring renewal, reconciliation, and joyous fellowship among all villages.',
        activities: 'Cheraw bamboo dancing in traditional Puanchei attire, playing of traditional gongs, and community feasts.'
      },
      {
        name: 'Mim Kut & Pawl Kut',
        seasonOrMonth: 'Autumn Harvest',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Harvest thanksgiving festivals offering the first harvest produce to honor ancestors and celebrate family togetherness.',
        culturalSignificance: 'Remembering departed ancestors and rejoicing in agricultural abundance.',
        activities: 'Offering fresh corn and bread, family reunions, and choir hymns.'
      }
    ],
    culture: {
      clothing: 'The Puanchei and Kawrchei woven with black, white, and red stripes, worn with pride during community ceremonies.',
      dance: 'The internationally famous Cheraw bamboo dance with rapid, rhythmic clapping of horizontal bamboo poles.',
      music: 'Rich multi-part vocal hymns, the traditional Khuang barrel drum, and peaceful acoustic guitar chords.',
      food: 'Bai (steamed vegetables with mustard leaves and bamboo shoots), fresh smoked pork, and local sticky rice.',
      handicrafts: 'Fine cane baskets (Paikawng) and intricate woven loin-loom shawls.',
      celebrations: 'Community church and village halls filled with multi-part choir harmonies.',
      customs: 'Tlawmngaihna — selflessly serving others before oneself, especially helping elder members.'
    },
    gallery: [
      { title: 'Aizawl Ridge City', image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80', caption: 'The glowing capital Aizawl resting gracefully along steep mountain ridges.' },
      { title: 'Cheraw Bamboo Dance', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80', caption: 'Girls in colorful Puanchei dancing with poise over rhythmic bamboo poles.' }
    ]
  },

  nagaland: {
    id: 'nagaland',
    name: 'Nagaland',
    nativeName: 'Nagaland',
    language: 'Ao and Nagamese',
    cardImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    shortDescription: 'The Land of Festivals: Hornbill Festival, emerald Dzukou Valley, and rich warrior artisan traditions.',
    about: {
      overview: 'Nagaland is a vibrant mountainous state comprised of 16 distinct indigenous tribes, each preserving exquisite weaving, woodcarving, and oral lore with deep pride.',
      geography: 'Steep rugged mountain ranges running parallel from north to south, with Mount Saramati marking the highest peak on the Myanmar border.',
      history: 'Centuries of brave autonomous village republics governed by tribal councils, with ceremonial Morungs serving as youth learning institutions.',
      landmarks: 'Kisama Heritage Village, emerald Dzukou Valley carpeted with rare seasonal lilies, and the historic Kohima War Memorial.',
      culturalImportance: 'Celebrated for tribal solidarity, master craftsmanship in red-and-black shawls, and the winter Hornbill Festival unifying all sixteen tribes.',
      languageInfo: 'Nagamese serves as the universal lingua franca, alongside prominent indigenous languages like Ao, Angami, and Lotha.',
      interestingFacts: [
        'Every single Naga tribe has its own distinct handwoven shawl pattern indicating social status and clan.',
        'The Hornbill Festival in December is celebrated as the Festival of Festivals across the globe.',
        'Khonoma village was declared India’s first green eco-village after community bans on logging and hunting.'
      ]
    },
    attractions: [
      {
        name: 'Dzukou Valley',
        image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&q=80',
        description: 'Breathtaking undulating valley sitting at 2,450 meters, famous for crystal streams and seasonal blooming Dzukou lilies.',
        whyFamous: 'Famous for its emerald green rolling hills and unique white and pink Dzukou lilies.'
      },
      {
        name: 'Kisama Heritage Village',
        image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80',
        description: 'Traditional architectural village showcasing ceremonial Morung halls of every Naga tribe, hosting the Hornbill Festival.',
        whyFamous: 'The permanent cultural amphitheatre for the world-renowned Hornbill Festival.'
      },
      {
        name: 'Kohima War Memorial',
        image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
        description: 'Historic hillside memorial commemorating the decisive 1944 Battle of Kohima, etched with the famous epitaph: For your tomorrow, we gave our today.',
        whyFamous: 'World War II historic memorial honoring the courage of Allied and Indian soldiers.'
      }
    ],
    festivals: [
      {
        name: 'Hornbill Festival (Festival of Festivals)',
        seasonOrMonth: 'December 1–10 (Winter)',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Vibrant cultural extravaganza bringing all sixteen Naga tribes together with war dances, log drums, folk songs, and food.',
        culturalSignificance: 'Celebrates the cultural heritage of all 16 tribes in one grand unified gathering.',
        activities: 'Ceremonial archer contests, traditional tribal dances, indigenous food competitions, and evening rock music.'
      },
      {
        name: 'Moatsu Festival (Ao Tribe)',
        seasonOrMonth: 'May',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
        description: 'Joyful harvest festival of the Ao tribe in Mokokchung celebrating crop completion with folk dancing and feasts around bonfires.',
        culturalSignificance: 'Seeking divine blessings for fertile crops and social harmony.',
        activities: 'Community bonfire dancing, storytelling by elders, and preparing traditional rice dishes.'
      }
    ],
    culture: {
      clothing: 'Distinctive tribal shawls (Tsungkotepsu of the Ao, Loramhoushu of the Angami) featuring red, black, and white bands with animal motifs.',
      dance: 'Energetic community war dances and synchronized circle stomping with bone and bead ornaments.',
      music: 'Deep resonating hollow log drum rhythms, traditional bamboo mouth harps, and multipart vocal choral chants.',
      food: 'Axone (fermented soya bean cakes), smoked meats cooked with fiery Raja Mircha chili, and wild herbs.',
      handicrafts: 'Hardwood carving of Morung pillars, handwoven tribal shawls, and spun cane baskets.',
      celebrations: 'Winter fires in village courtyards where warrior ballads and folktales are recited.',
      customs: 'Strong respect for elder clan heads (Gaonburas) and preservation of ancestral village boundaries.'
    },
    gallery: [
      { title: 'Kisama Morung Architecture', image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80', caption: 'Intricate wood-carved tribal gateways in Kisama.' },
      { title: 'Dzukou Valley Lilies', image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&q=80', caption: 'Rolling green cushions and streams across high-altitude Dzukou.' }
    ]
  },

  tripura: {
    id: 'tripura',
    name: 'Tripura',
    nativeName: 'ত্রিপুরা',
    language: 'Kokborok',
    cardImage: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    shortDescription: 'The Land of Fourteen Gods: Royal Ujjayanta and Neermahal palaces, Unakoti rock carvings, and Garia folk dances.',
    about: {
      overview: 'Tripura is an ancient royal kingdom famed for its floating water palaces, massive eighth-century rock relief carvings at Unakoti, and vibrant Kokborok indigenous traditions.',
      geography: 'Scenic river plains interspersed with five major north-south hill ranges, surrounded on three sides by Bangladesh.',
      history: 'Ruled continuously for over five hundred years by the illustrious Manikya kings who patronized literature, architecture, and arts.',
      landmarks: 'Neermahal water palace in the middle of Rudrasagar Lake, Ujjayanta Palace in Agartala, and the colossal rock sculptures of Unakoti.',
      culturalImportance: 'Celebrated for the ancient royal worship of the Fourteen Gods (Kharchi Puja), the energetic spring Garia dance, and exquisite bamboo handicrafts.',
      languageInfo: 'Kokborok is the native Sino-Tibetan language of the Tripuri community, spoken with immense cultural pride.',
      interestingFacts: [
        'Neermahal is the only floating palace in the entire Northeast and one of just two water palaces in India.',
        'Unakoti means one less than a crore (99,99,999) rock-carved deities in Shaivite folklore.',
        'Tripura is famous for producing the finest cane and bamboo handicrafts in India.'
      ]
    },
    attractions: [
      {
        name: 'Neermahal Water Palace',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
        description: 'Stunning royal summer palace built in 1930 in the center of Rudrasagar Lake, blending Hindu and Mughal architectural domes.',
        whyFamous: 'The iconic water palace reflecting gracefully on the waters of Rudrasagar Lake.'
      },
      {
        name: 'Unakoti Heritage Rock Carvings',
        image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80',
        description: 'Ancient Shaivite pilgrimage site featuring gigantic stone sculptures carved into a forested hill cliff dating back to the 7th–9th centuries.',
        whyFamous: 'Colossal ancient rock reliefs depicting Lord Shiva and deities in a forested gorge.'
      },
      {
        name: 'Ujjayanta Palace (Agartala)',
        image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80',
        description: 'Imposing neoclassical royal palace set within Mughal-style gardens and fountains, now housing the state museum.',
        whyFamous: 'The grand royal palace named by Nobel laureate Rabindranath Tagore.'
      }
    ],
    festivals: [
      {
        name: 'Kharchi Puja (Worship of Fourteen Deities)',
        seasonOrMonth: 'July',
        image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=600&q=80',
        description: 'Grand royal 7-day festival in Old Agartala honoring the 14 protective gods of Tripura with ancient royal ceremonies.',
        culturalSignificance: 'Annual cleansing and prayer for peace, health, and prosperity for the state.',
        activities: 'Worship of the 14 divine heads by the royal priest (Chantai), animal offerings, and huge melas.'
      },
      {
        name: 'Garia Puja',
        seasonOrMonth: 'April (Spring)',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
        description: 'Harvest celebration worshipping Lord Garia for livestock prosperity and abundant agriculture with the acrobatic Garia dance.',
        culturalSignificance: 'Ensuring agricultural abundance, peace, and fertility.',
        activities: 'Ceremonial bamboo poles erected as deities, community singing, and joyous village dancing.'
      }
    ],
    culture: {
      clothing: 'Rignai (lower wrap) and Risa (chest wrap) handwoven with colorful geometric diamond and floral tribal patterns.',
      dance: 'The energetic Garia dance, Lebang Boomani harvest dance, and delicate Hojagiri balance dance performed on brass pitchers.',
      music: 'Kham (drum), Sarinda (string instrument), Sumui (bamboo flute), and royal court devotional melodies.',
      food: 'Mui Borok (authentic oil-free cuisine flavored with fermented Berma fish), Chakhwi, and fresh bamboo shoot curry.',
      handicrafts: 'World-renowned Tripura cane and bamboo furniture, delicate lampshades, and woven bamboo mats.',
      celebrations: 'Temple courtyards filled with devotional songs and vibrant market stalls.',
      customs: 'Deep hospitality and respect for joint family elders.'
    },
    gallery: [
      { title: 'Neermahal on Rudrasagar', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', caption: 'The summer water palace reflecting on serene lake waters.' },
      { title: 'Unakoti Stone Relief', image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80', caption: 'Majestic rock-carved Shiva head surrounded by jungle streams.' }
    ]
  },

  sikkim: {
    id: 'sikkim',
    name: 'Sikkim',
    nativeName: 'सिक्किम',
    language: 'Nepali',
    cardImage: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    shortDescription: 'The Kingdom under Kangchenjunga: Sacred Rumtek monastery, glacial Tsomgo lake, and rhododendron valleys.',
    about: {
      overview: 'Sikkim is a Himalayan jewel crowned by Mount Kangchenjunga (the world’s third-highest peak), known as India’s first fully organic state and a haven of peace, Buddhist wisdom, and alpine blossoms.',
      geography: 'Spectacular alpine terrain ascending from temperate valleys to towering glaciated Himalayan peaks.',
      history: 'Centuries of peaceful Buddhist monarchy under the Chogyal kings who established ancient monasteries and protected sacred mountain passes.',
      landmarks: 'Sacred Tsomgo Lake at 12,300 ft, Rumtek Monastery, Nathu La pass on the ancient Silk Route, and Yumthang Valley of Flowers.',
      culturalImportance: 'Peaceful synthesis of Buddhist monasteries, Lepcha nature lore, and Nepali folk traditions celebrating Kangchenjunga as guardian deity.',
      languageInfo: 'Nepali is the primary spoken language of daily life across Sikkim, written in Devanagari script.',
      interestingFacts: [
        'Sikkim is India’s first 100% certified organic state in the world.',
        'Mount Kangchenjunga at 8,586 meters is worshipped as the sacred guardian protector deity of Sikkim.',
        'Over 600 species of colorful mountain butterflies and hundreds of alpine rhododendrons thrive here.'
      ]
    },
    attractions: [
      {
        name: 'Tsomgo Glacial Lake (12,310 ft)',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
        description: 'Sacred high-altitude oval glacial lake that freezes over in winter, surrounded by alpine rhododendrons and grazing yaks.',
        whyFamous: 'A revered high-altitude lake whose changing waters are used by lamas to predict the year’s fortunes.'
      },
      {
        name: 'Rumtek Dharma Chakra Monastery',
        image: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=600&q=80',
        description: 'Grand seat of the Karma Kagyu Buddhist lineage outside Gangtok, displaying priceless golden stupas, thangkas, and murals.',
        whyFamous: 'The principal seat of the Black Hat Karmapa and the largest monastery in Sikkim.'
      },
      {
        name: 'Nathu La Pass (14,140 ft)',
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
        description: 'Historical mountain pass on the ancient Silk Route linking India and Tibet, surrounded by snow peaks and fluttering prayer flags.',
        whyFamous: 'The dramatic snow-capped border pass on the historic Indo-China trade highway.'
      }
    ],
    festivals: [
      {
        name: 'Pang Lhabsol',
        seasonOrMonth: 'August / September',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Unique Sikkimese festival honoring Mount Kangchenjunga as guardian protector of Sikkim with the fiery warrior dance (Dzongkhor).',
        culturalSignificance: 'Celebrates brotherhood between the Bhutia and Lepcha tribes and venerates the guardian mountain peak.',
        activities: 'Dynamic monastic warrior dances with heavy broadswords, masked deities, and horn music.'
      },
      {
        name: 'Losar (Tibetan New Year)',
        seasonOrMonth: 'February',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
        description: 'Vibrant celebration across monasteries and homes with family feasting, Guthuk soup, and prayers for universal peace.',
        culturalSignificance: 'Welcoming the new lunar year and casting away past misfortunes.',
        activities: 'Prayers at dawn, exchanging Khadas (silk scarves), and family meals of warm dumplings.'
      }
    ],
    culture: {
      clothing: 'The traditional Bakhu (ankle-length robe worn by Bhutia and Lepcha) with Honju silk blouses, and Nepali Daura Suruwal.',
      dance: 'The masked monastic Cham dances, Maruni folk dance with madal beats, and the joyful Singhi Chham (Snow Lion dance).',
      music: 'Buddhist monastery horns (Gyaling and Dungchen), madal folk drums, and clear mountain acoustic tunes.',
      food: 'Steamed Momos, warm Thukpa noodle soup, fermented Sel Roti rice rings, and Gundruk (fermented leafy greens).',
      handicrafts: 'Fine Choktse carved folding tables, woven wool carpets, and hand-painted Tibetan Thangka scrolls.',
      celebrations: 'Monastery courtyards filled with gentle butter lamps and sound of prayer wheels.',
      customs: 'Offering a white silk Khada scarf to guests and elders as a blessing of purity and long life.'
    },
    gallery: [
      { title: 'Kangchenjunga at Dawn', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', caption: 'The sacred snowy summit of Kangchenjunga catching the dawn sun.' },
      { title: 'Tsomgo Lake & Prayer Flags', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80', caption: 'Colorful prayer flags fluttering beside high-altitude glacial waters.' }
    ]
  }
};

// Aliases for safe routing
NORTHEAST_STATES_DATA['arunachal'] = NORTHEAST_STATES_DATA['arunachal-pradesh'];

export const NORTHEAST_STATES_LIST: StateHeritageInfo[] = [
  NORTHEAST_STATES_DATA['assam'],
  NORTHEAST_STATES_DATA['arunachal-pradesh'],
  NORTHEAST_STATES_DATA['manipur'],
  NORTHEAST_STATES_DATA['meghalaya'],
  NORTHEAST_STATES_DATA['mizoram'],
  NORTHEAST_STATES_DATA['nagaland'],
  NORTHEAST_STATES_DATA['tripura'],
  NORTHEAST_STATES_DATA['sikkim']
];
