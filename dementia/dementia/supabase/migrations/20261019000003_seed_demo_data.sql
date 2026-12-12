-- SmritiNER: SIH26003 AI-Powered Cognitive Gaming & Memory Assistance
-- Migration 003: Synthetic Demonstration Data for Northeast India Hackathon Evaluation
-- Note: Clearly labeled synthetic demonstration records; no real medical/PII.

-- 1. Insert Core Game Definitions
INSERT INTO public.game_definitions (id, name, category, description, supported_languages, difficulty_configuration, active)
VALUES
  (
    'picture-matching',
    'Picture Matching (ম্যাচিং ছবি)',
    'visual_memory',
    'Identify and match pairs of familiar cultural artifacts, flora, and household objects of Northeast India.',
    ARRAY['en', 'as', 'mni', 'kha', 'lus'],
    '{"levels": 4, "gridSizes": ["2x2", "2x3", "2x4", "3x4"], "timeLimitSec": null, "hintPairPreviewMs": 1500}'::jsonb,
    true
  ),
  (
    'sequence-recall',
    'Sequence Recall (অনুক্রম মনত পেলোৱা)',
    'working_memory',
    'Observe a calming sequence of familiar regional cultural symbols and reproduce the pattern.',
    ARRAY['en', 'as', 'mni', 'kha', 'lus'],
    '{"levels": 4, "sequenceLengths": [2, 3, 4, 5], "displayIntervalMs": 1800, "allowReplayOnce": true}'::jsonb,
    true
  ),
  (
    'object-recognition',
    'Everyday Object Recognition (দৈনন্দিন বস্তু চিনি উলিওৱা)',
    'semantic_recognition',
    'Identify familiar household, agricultural, and cultural objects from everyday life in Northeast India.',
    ARRAY['en', 'as', 'mni', 'kha', 'lus'],
    '{"levels": 3, "choicesCount": [2, 3, 4], "hintsEliminateOptions": 1}'::jsonb,
    true
  ),
  (
    'cultural-quiz',
    'Cultural Reminiscence Quiz (সাংস্কৃতিক স্মৃতি কুইজ)',
    'reminiscence',
    'Uplifting questions celebrating regional festivals, folk instruments, heritage places, and traditional foods.',
    ARRAY['en', 'as', 'mni', 'kha', 'lus'],
    '{"levels": 3, "gentleMode": true, "audioNarration": true}'::jsonb,
    true
  )
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, difficulty_configuration = EXCLUDED.difficulty_configuration;

-- 2. Insert Cultural Library Content
INSERT INTO public.cultural_content (id, title, category, region, language, description, media_path, source_attribution, license, review_status)
VALUES
  (
    'c0000001-0000-0000-0000-000000000001',
    'Rongali Bihu and Pepa Horn',
    'festival',
    'Assam',
    'as',
    'The spring festival celebrating the Assamese New Year, sowing of crops, accompanied by the melodious buffalo horn Pepa and Dhol.',
    '/assets/cultural/bihu_pepa.svg',
    'Directorate of Cultural Affairs, Assam (Public Knowledge)',
    'Public Domain / Cultural Commons',
    'verified'
  ),
  (
    'c0000002-0000-0000-0000-000000000002',
    'Majuli River Island & Satras',
    'heritage',
    'Assam',
    'as',
    'World largest river island nestled in the Brahmaputra, cradle of neo-Vaishnavite culture and serene mask-making arts.',
    '/assets/cultural/majuli_satra.svg',
    'Majuli Cultural Heritage Trust',
    'Public Domain / Cultural Commons',
    'verified'
  ),
  (
    'c0000003-0000-0000-0000-000000000003',
    'Living Root Bridges of Cherrapunji',
    'nature',
    'Meghalaya',
    'kha',
    'Bio-engineering wonders handcrafted by the Khasi people from living Ficus elastica tree roots over pristine hill streams.',
    '/assets/cultural/root_bridge.svg',
    'Meghalaya Tourism Heritage Archives',
    'Public Domain / Cultural Commons',
    'verified'
  ),
  (
    'c0000004-0000-0000-0000-000000000004',
    'Loktak Lake & Keibul Lamjao',
    'nature',
    'Manipur',
    'mni',
    'The famed floating lake with circular phumdis, sacred home of the dancing Sangai deer in Moirang, Manipur.',
    '/assets/cultural/loktak_lake.svg',
    'Manipur Forest & Wildlife Conservation',
    'Public Domain / Cultural Commons',
    'verified'
  ),
  (
    'c0000005-0000-0000-0000-000000000005',
    'Cheraw Bamboo Dance',
    'festival',
    'Mizoram',
    'lus',
    'The graceful rhythmic traditional folk dance of Mizoram performed during Chapchar Kut with rhythmic clapping bamboos.',
    '/assets/cultural/cheraw_dance.svg',
    'Mizoram Art and Culture Department',
    'Public Domain / Cultural Commons',
    'verified'
  ),
  (
    'c0000006-0000-0000-0000-000000000006',
    'Assam Golden Muga & Eri Silk Weaving',
    'handicraft',
    'Assam',
    'as',
    'Traditional loom weaving of sacred wild golden Muga and ahimsa Eri silk, woven into Gamosa and Mekhela Chador.',
    '/assets/cultural/muga_loom.svg',
    'Handloom & Textiles Research Guwahati',
    'Public Domain / Cultural Commons',
    'verified'
  )
ON CONFLICT (id) DO NOTHING;
