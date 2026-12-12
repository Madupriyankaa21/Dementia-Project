import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  Lightbulb, 
  CheckCircle, 
  HelpCircle, 
  Sparkles,
  ArrowRight,
  Clock,
  RotateCcw,
  Heart,
  VolumeX,
  Languages
} from 'lucide-react';
import { AccessibleButton } from '../common/AccessibleButton';
import { GameSummaryModal } from './GameSummaryModal';
import { GameSummary } from '../../types/games';
import { repo } from '../../lib/db/repository';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';

interface ObjectQuestion {
  id: string;
  targetObject: string;
  image: string;
  questionType: 'identify' | 'purpose';
  prompt: string;
  regionalPrompt: string;
  tamilPrompt: string;
  hint: string;
  regionalHint: string;
  tamilHint: string;
  gentleCorrection: string;
  regionalCorrection: string;
  tamilCorrection: string;
  positiveFeedback: string;
  options: {
    id: string;
    label: string;
    regionalLabel: string;
    tamilLabel: string;
    isCorrect: boolean;
    icon: string;
  }[];
}

const OBJECT_QUESTIONS_DATA: ObjectQuestion[] = [
  {
    id: 'obj-clock',
    targetObject: 'Clock',
    image: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?auto=format&fit=crop&w=600&q=80',
    questionType: 'identify',
    prompt: 'What is this familiar object?',
    regionalPrompt: 'এই চিনাকি বস্তুটো কি হয়?',
    tamilPrompt: 'இந்தப் பழக்கமான பொருள் என்ன?',
    hint: 'It has numbers from 1 to 12 and ticking hands that tell us the time of the day.',
    regionalHint: 'ইয়াত ১ ৰ পৰা ১২ লৈকে সংখ্যা থাকে আৰু সময় দেখুৱায়।',
    tamilHint: 'இதில் எண்கள் மற்றும் முட்கள் உள்ளன, இது நேரத்தைக் காட்டுகிறது.',
    gentleCorrection: "That's okay! This is a Clock. A clock has numbers and hands to tell us what time it is.",
    regionalCorrection: 'একো কথা নাই! এইটো এটা ঘড়ী, ই আমাক সঠিক সময় দেখুৱায়।',
    tamilCorrection: 'பரவாயில்லை! இது ஒரு கடிகாரம், இது நமக்கு நேரத்தைக் காட்டுகிறது.',
    positiveFeedback: 'Wonderful! You correctly identified the Clock. It tells us the time of day.',
    options: [
      { id: 'clk-a', label: 'Clock', regionalLabel: 'ঘড়ী (Clock)', tamilLabel: 'கடிகாரம் (Clock)', isCorrect: true, icon: '⏰' },
      { id: 'clk-b', label: 'Telephone', regionalLabel: 'টেলিফোন (Telephone)', tamilLabel: 'தொலைபேசி (Telephone)', isCorrect: false, icon: '☎️' },
      { id: 'clk-c', label: 'Television', regionalLabel: 'টেলিভিছন (Television)', tamilLabel: 'தொலைக்காட்சி (TV)', isCorrect: false, icon: '📺' },
      { id: 'clk-d', label: 'Cup', regionalLabel: 'কাপ (Cup)', tamilLabel: 'கோப்பை (Cup)', isCorrect: false, icon: '☕' },
    ],
  },
  {
    id: 'obj-toothbrush',
    targetObject: 'Toothbrush',
    image: 'https://images.unsplash.com/photo-1559591937-e1032b4b455c?auto=format&fit=crop&w=600&q=80',
    questionType: 'purpose',
    prompt: 'Which object is used for brushing teeth in the morning?',
    regionalPrompt: 'পুৱা সাৰ পাই দাঁত ঘঁহিবলৈ আমি কি ব্যৱহাৰ কৰোঁ?',
    tamilPrompt: 'காலையில் பல் துலக்க எந்தப் பொருள் பயன்படுகிறது?',
    hint: 'It has soft bristles on one end and we put toothpaste on it.',
    regionalHint: 'ইয়াত কোমল ব্ৰাছৰ চুলি থাকে আৰু টুথপেষ্ট লগোৱা হয়।',
    tamilHint: 'இதில் மென்மையான முட்கள் உள்ளன, பற்பசை வைத்து பல் துலக்குவோம்.',
    gentleCorrection: "That's okay! We use a Toothbrush to keep our teeth clean and healthy every morning.",
    regionalCorrection: 'একো কথা নাই! দাঁত চাফা ৰাখিবলৈ আমি টুথব্ৰাছ ব্যৱহাৰ কৰোঁ।',
    tamilCorrection: 'பரவாயில்லை! பற்களைச் சுத்தமாக வைத்துக்கொள்ள நாம் பல் துலக்கும் பிரஷைப் பயன்படுத்துகிறோம்.',
    positiveFeedback: 'Great job! A Toothbrush is used every morning to brush teeth and keep our smile bright.',
    options: [
      { id: 'tb-a', label: 'Comb', regionalLabel: 'ফণি (Comb)', tamilLabel: 'சீப்பு (Comb)', isCorrect: false, icon: '🪮' },
      { id: 'tb-b', label: 'Toothbrush', regionalLabel: 'টুথব্ৰাছ (Toothbrush)', tamilLabel: 'பல் துலக்கும் பிரஷ் (Toothbrush)', isCorrect: true, icon: '🪥' },
      { id: 'tb-c', label: 'Spoon', regionalLabel: 'চামুচ (Spoon)', tamilLabel: 'கரண்டி (Spoon)', isCorrect: false, icon: '🥄' },
      { id: 'tb-d', label: 'Shoes', regionalLabel: 'জোতা (Shoes)', tamilLabel: 'காலணிகள் (Shoes)', isCorrect: false, icon: '👞' },
    ],
  },
  {
    id: 'obj-spoon',
    targetObject: 'Spoon',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
    questionType: 'purpose',
    prompt: 'Which object do we use to eat warm rice, dal, and soup?',
    regionalPrompt: 'ভাত বা চুৰুহা খাবলৈ আমি কি ব্যৱহাৰ কৰোঁ?',
    tamilPrompt: 'சூடான சாதம், பருப்பு மற்றும் சூப் சாப்பிட எதைப் பயன்படுத்துகிறோம்?',
    hint: 'It is a small, curved metal utensil held in the hand during meals.',
    regionalHint: 'আহাৰ খোৱাৰ সময়ত হাতত লৈ খোৱা ধাতুৰ বাতিযুক্ত বস্তু।',
    tamilHint: 'உணவு உண்ணும் போது கையில் பிடிக்கும் சிறிய வளைந்த கரண்டி.',
    gentleCorrection: "That's okay! We use a Spoon to enjoy our warm food and soups comfortably.",
    regionalCorrection: 'একো কথা নাই! আহাৰ আৰু চুৰুহা খাবলৈ আমি চামুচ ব্যৱহাৰ কৰোঁ।',
    tamilCorrection: 'பரவாயில்லை! சூடான உணவை எளிதாகச் சாப்பிட கரண்டியைப் பயன்படுத்துகிறோம்.',
    positiveFeedback: 'Well done! A Spoon helps us enjoy our warm daily meals and soups.',
    options: [
      { id: 'sp-a', label: 'Spoon', regionalLabel: 'চামুচ (Spoon)', tamilLabel: 'கரண்டி (Spoon)', isCorrect: true, icon: '🥄' },
      { id: 'sp-b', label: 'Telephone', regionalLabel: 'টেলিফোন (Telephone)', tamilLabel: 'தொலைபேசி (Phone)', isCorrect: false, icon: '📞' },
      { id: 'sp-c', label: 'Chair', regionalLabel: 'চকী (Chair)', tamilLabel: 'நாற்காலி (Chair)', isCorrect: false, icon: '🪑' },
      { id: 'sp-d', label: 'Clock', regionalLabel: 'ঘড়ী (Clock)', tamilLabel: 'கடிகாரம் (Clock)', isCorrect: false, icon: '⏰' },
    ],
  },
  {
    id: 'obj-chair',
    targetObject: 'Chair',
    image: 'https://images.unsplash.com/photo-1580481077197-09d1e44f836f?auto=format&fit=crop&w=600&q=80',
    questionType: 'identify',
    prompt: 'Which object do we sit on to rest comfortably in our home?',
    regionalPrompt: 'ঘৰত জিৰণি ল’বলৈ আমি কিহত বহোঁ?',
    tamilPrompt: 'வீட்டில் சௌகரியமாக ஓய்வெடுக்க நாம் எதில் அமர்கிறோம்?',
    hint: 'It has four legs, a backrest, and provides a peaceful place to sit.',
    regionalHint: 'চাৰিটা ঠেং আৰু পিঠি দিবলৈ থকা বহা আসন।',
    tamilHint: 'நான்கு கால்கள் கொண்ட, நாம் அமர உதவும் இருக்கை.',
    gentleCorrection: "That's okay! This is a Chair, where we sit down and rest our feet comfortably.",
    regionalCorrection: 'একো কথা নাই! এইটো এটা চকী, ইয়াত বহি আমি জিৰণি লওঁ।',
    tamilCorrection: 'பரவாயில்லை! இது ஒரு நாற்காலி, இதில் நாம் அமர்ந்து ஓய்வெடுக்கலாம்.',
    positiveFeedback: 'Excellent! A Chair provides a safe, comfortable seat to rest and read.',
    options: [
      { id: 'ch-a', label: 'Television', regionalLabel: 'টেলিভিছন (TV)', tamilLabel: 'தொலைக்காட்சி (TV)', isCorrect: false, icon: '📺' },
      { id: 'ch-b', label: 'Cup', regionalLabel: 'কাপ (Cup)', tamilLabel: 'கோப்பை (Cup)', isCorrect: false, icon: '☕' },
      { id: 'ch-c', label: 'Chair', regionalLabel: 'চকী (Chair)', tamilLabel: 'நாற்காலி (Chair)', isCorrect: true, icon: '🪑' },
      { id: 'ch-d', label: 'Comb', regionalLabel: 'ফণি (Comb)', tamilLabel: 'சீப்பு (Comb)', isCorrect: false, icon: '🪮' },
    ],
  },
  {
    id: 'obj-cup',
    targetObject: 'Cup',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
    questionType: 'purpose',
    prompt: 'Which object is used for drinking warm tea, milk, or fresh water?',
    regionalPrompt: 'গৰম চাহ, গাখীৰ বা পানী খাবলৈ আমি কি ব্যৱহাৰ কৰোঁ?',
    tamilPrompt: 'சூடான தேநீர், பால் அல்லது தண்ணீர் குடிக்க எதைப் பயன்படுத்துகிறோம்?',
    hint: 'It has a small handle to hold while sipping our favourite warm drink.',
    regionalHint: 'চাহ খাবলৈ এটা ধৰিব পৰা হেণ্ডেল থকা মাটি বা কাঁচৰ পাত্ৰ।',
    tamilHint: 'தேநீர் அல்லது பால் குடிக்க நாம் கையில் பிடிக்கும் கைப்பிடி உள்ள பாத்திரம்.',
    gentleCorrection: "That's okay! We drink warm tea and water from a lovely Cup or mug.",
    regionalCorrection: 'একো কথা নাই! চাহ আৰু গাখীৰ খাবলৈ আমি কাপ ব্যৱহাৰ কৰোঁ।',
    tamilCorrection: 'பரவாயில்லை! தேநீர் குடிக்க நாம் கோப்பையைப் பயன்படுத்துகிறோம்.',
    positiveFeedback: 'Splendid! A Cup holds warm tea and fresh water to keep us hydrated.',
    options: [
      { id: 'cp-a', label: 'Shoes', regionalLabel: 'জোতা (Shoes)', tamilLabel: 'காலணிகள் (Shoes)', isCorrect: false, icon: '👞' },
      { id: 'cp-b', label: 'Toothbrush', regionalLabel: 'টুথব্ৰাছ (Toothbrush)', tamilLabel: 'பல் துலக்கும் பிரஷ்', isCorrect: false, icon: '🪥' },
      { id: 'cp-c', label: 'Cup', regionalLabel: 'কাপ (Cup)', tamilLabel: 'கோப்பை (Cup)', isCorrect: true, icon: '☕' },
      { id: 'cp-d', label: 'Clock', regionalLabel: 'ঘড়ী (Clock)', tamilLabel: 'கடிகாரம் (Clock)', isCorrect: false, icon: '⏰' },
    ],
  },
  {
    id: 'obj-telephone',
    targetObject: 'Telephone',
    image: 'https://images.unsplash.com/photo-1520923642038-b4259acecbd7?auto=format&fit=crop&w=600&q=80',
    questionType: 'purpose',
    prompt: 'Which object connects us to hear the voice of family members who live far away?',
    regionalPrompt: 'দূৰত থকা পৰিয়ালৰ মানুহৰ লগত কথা পাতিবলৈ কি ব্যৱহাৰ কৰা হয়?',
    tamilPrompt: 'தூரத்தில் இருக்கும் உறவினர்களுடன் பேச எந்தப் பொருள் பயன்படுகிறது?',
    hint: 'It rings when someone calls and we speak into it to say hello.',
    regionalHint: 'ফোন বাজিলে আমি কাণত লৈ ‘হেল্ল’ কওঁ।',
    tamilHint: 'அழைப்பு வரும்போது நாம் காதில் வைத்து பேசும் சாதனம்.',
    gentleCorrection: "That's okay! We use a Telephone to call and speak with our loved ones anytime.",
    regionalCorrection: 'একো কথা নাই! আত্মীয়-স্বজনৰ লগত কথা পাতিবলৈ আমি টেলিফোন ব্যৱহাৰ কৰোঁ।',
    tamilCorrection: 'பரவாயில்லை! உறவினர்களிடம் பேச நாம் தொலைபேசியைப் பயன்படுத்துகிறோம்.',
    positiveFeedback: 'Wonderful! The Telephone lets us hear our children and grandchildren speaking with love.',
    options: [
      { id: 'ph-a', label: 'Telephone', regionalLabel: 'টেলিফোন (Telephone)', tamilLabel: 'தொலைபேசி (Telephone)', isCorrect: true, icon: '☎️' },
      { id: 'ph-b', label: 'Spoon', regionalLabel: 'চামুচ (Spoon)', tamilLabel: 'கரண்டி (Spoon)', isCorrect: false, icon: '🥄' },
      { id: 'ph-c', label: 'Chair', regionalLabel: 'চকী (Chair)', tamilLabel: 'நாற்காலி (Chair)', isCorrect: false, icon: '🪑' },
      { id: 'ph-d', label: 'Comb', regionalLabel: 'ফণি (Comb)', tamilLabel: 'சீப்பு (Comb)', isCorrect: false, icon: '🪮' },
    ],
  },
  {
    id: 'obj-shoes',
    targetObject: 'Shoes',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
    questionType: 'purpose',
    prompt: 'Which object do we wear on our feet before stepping out for a walk in the garden?',
    regionalPrompt: 'বাহিৰত বা ফুলনিত খোজ কাঢ়িবলৈ আমি ভৰিত কি পিন্ধোঁ?',
    tamilPrompt: 'தோட்டத்தில் நடைப்பயிற்சி செய்ய செல்லும்போது காலில் எதை அணிகிறோம்?',
    hint: 'They protect our feet and provide comfort while walking on pathways.',
    regionalHint: 'ভৰি দুখন সুৰক্ষিত ৰাখিবলৈ ভৰিত পিন্ধা জোৰা।',
    tamilHint: 'நடைப்பயிற்சி செய்யும்போது கால்களைப் பாதுகாக்க காலணிகளை அணிகிறோம்.',
    gentleCorrection: "That's okay! We wear comfortable Shoes on our feet to protect them while walking.",
    regionalCorrection: 'একো কথা নাই! ভৰি সুৰক্ষিত ৰাখিবলৈ আমি জোতা পিন্ধোঁ।',
    tamilCorrection: 'பரவாயில்லை! கால்களைப் பாதுகாக்க நாம் காலணிகளை அணிகிறோம்.',
    positiveFeedback: 'Spot on! Comfortable Shoes protect our feet and support safe, gentle walking.',
    options: [
      { id: 'sh-a', label: 'Clock', regionalLabel: 'ঘড়ী (Clock)', tamilLabel: 'கடிகாரம் (Clock)', isCorrect: false, icon: '⏰' },
      { id: 'sh-b', label: 'Shoes', regionalLabel: 'জোতা (Shoes)', tamilLabel: 'காலணிகள் (Shoes)', isCorrect: true, icon: '👞' },
      { id: 'sh-c', label: 'Cup', regionalLabel: 'কাপ (Cup)', tamilLabel: 'கோப்பை (Cup)', isCorrect: false, icon: '☕' },
      { id: 'sh-d', label: 'Television', regionalLabel: 'টেলিভিছন (TV)', tamilLabel: 'தொலைக்காட்சி (TV)', isCorrect: false, icon: '📺' },
    ],
  },
  {
    id: 'obj-comb',
    targetObject: 'Comb',
    image: 'https://images.unsplash.com/photo-1590159763121-7c9ff3149e0a?auto=format&fit=crop&w=600&q=80',
    questionType: 'purpose',
    prompt: 'Which object is used in front of the mirror to neatly groom and brush our hair?',
    regionalPrompt: 'আইনাৰ সন্মুখত চুলি ফণিয়াবলৈ আমি কি ব্যৱহাৰ কৰোঁ?',
    tamilPrompt: 'கண்ணாடி முன் நின்று தலைமுடியைச் சீவ எதைப் பயன்படுத்துகிறோம்?',
    hint: 'It has fine teeth that slide smoothly through hair to make it neat and tidy.',
    regionalHint: 'চুলি সুন্দৰকৈ আঁচুৰিবলৈ ব্যৱহাৰ কৰা দাঁত থকা সঁজুলি।',
    tamilHint: 'தலைமுடியைச் சீவ உதவும் பற்கள் கொண்ட சீப்பு.',
    gentleCorrection: "That's okay! A Comb has smooth teeth that groom our hair neatly and softly.",
    regionalCorrection: 'একো কথা নাই! চুলি শৃংখলিতকৈ ফণিয়াবলৈ আমি ফণি ব্যৱহাৰ কৰোঁ।',
    tamilCorrection: 'பரவாயில்லை! தலைமுடியைச் சீவி நேர்த்தியாக வைக்க சீப்பைப் பயன்படுத்துகிறோம்.',
    positiveFeedback: 'Great! A Comb neatly grooms our hair so we always look and feel fresh.',
    options: [
      { id: 'cb-a', label: 'Spoon', regionalLabel: 'চামুচ (Spoon)', tamilLabel: 'கரண்டி (Spoon)', isCorrect: false, icon: '🥄' },
      { id: 'cb-b', label: 'Toothbrush', regionalLabel: 'টুথব্ৰাছ (Toothbrush)', tamilLabel: 'பல் துலக்கும் பிரஷ்', isCorrect: false, icon: '🪥' },
      { id: 'cb-c', label: 'Comb', regionalLabel: 'ফণি (Comb)', tamilLabel: 'சீப்பு (Comb)', isCorrect: true, icon: '🪮' },
      { id: 'cb-d', label: 'Telephone', regionalLabel: 'টেলিফোন (Telephone)', tamilLabel: 'தொலைபேசி (Phone)', isCorrect: false, icon: '☎️' },
    ],
  },
  {
    id: 'obj-television',
    targetObject: 'Television',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=600&q=80',
    questionType: 'purpose',
    prompt: 'Which screen in the living room lets us watch news, cultural programs, and movies?',
    regionalPrompt: 'বাতৰি, গান আৰু অনুষ্ঠান চাবলৈ বহাকোঠাত কি চোৱা হয়?',
    tamilPrompt: 'செய்திகள், கலாச்சார நிகழ்ச்சிகள் மற்றும் திரைப்படங்களைப் பார்க்க நாம் எதைப் பார்க்கிறோம்?',
    hint: 'It has a large glowing screen with remote control showing moving pictures and sound.',
    regionalHint: 'ছবি আৰু শব্দৰে বাতৰি তথা অনুষ্ঠান দেখুওৱা ডাঙৰ পৰ্দা।',
    tamilHint: 'காட்சிகள் மற்றும் ஒலியுடன் நிகழ்ச்சிகளை ஒளிபரப்பும் திரை.',
    gentleCorrection: "That's okay! The Television shows us our favourite cultural shows and daily news.",
    regionalCorrection: 'একো কথা নাই! অনুষ্ঠান আৰু বাতৰি চাবলৈ আমি টেলিভিছন ব্যৱহাৰ কৰোঁ।',
    tamilCorrection: 'பரவாயில்லை! நிகழ்ச்சிகள் பார்க்க நாம் தொலைக்காட்சியைப் பயன்படுத்துகிறோம்.',
    positiveFeedback: 'Excellent! The Television brings uplifting music, cultural dances, and news into our home.',
    options: [
      { id: 'tv-a', label: 'Chair', regionalLabel: 'চকী (Chair)', tamilLabel: 'நாற்காலி (Chair)', isCorrect: false, icon: '🪑' },
      { id: 'tv-b', label: 'Television', regionalLabel: 'টেলিভিছন (Television)', tamilLabel: 'தொலைக்காட்சி (TV)', isCorrect: true, icon: '📺' },
      { id: 'tv-c', label: 'Shoes', regionalLabel: 'জোতা (Shoes)', tamilLabel: 'காலணிகள் (Shoes)', isCorrect: false, icon: '👞' },
      { id: 'tv-d', label: 'Cup', regionalLabel: 'কাপ (Cup)', tamilLabel: 'கோப்பை (Cup)', isCorrect: false, icon: '☕' },
    ],
  },
];

interface EverydayObjectIdentificationGameProps {
  patientUserId: string;
  onExit: () => void;
}

export const EverydayObjectIdentificationGame: React.FC<EverydayObjectIdentificationGameProps> = ({
  patientUserId,
  onExit,
}) => {
  const { speak, highContrast, language } = useAccessibility();

  // Voice Language Support (English / Tamil / Regional)
  const [voiceLang, setVoiceLang] = useState<'en' | 'ta' | 'regional'>(language === 'as' ? 'regional' : 'en');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [feedbackType, setFeedbackType] = useState<'correct' | 'gentle' | null>(null);

  // Performance Telemetry
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [incorrectCount, setIncorrectCount] = useState<number>(0);
  const [totalAttempts, setTotalAttempts] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [sessionSummary, setSessionSummary] = useState<GameSummary | null>(null);

  const startTimeRef = useRef<number>(Date.now());
  const currentQ = OBJECT_QUESTIONS_DATA[currentIdx];

  // Helper to get text based on chosen voice language
  const getPromptText = (q: ObjectQuestion) => {
    if (voiceLang === 'ta') return q.tamilPrompt;
    if (voiceLang === 'regional' && q.regionalPrompt) return q.regionalPrompt;
    return q.prompt;
  };

  const getHintText = (q: ObjectQuestion) => {
    if (voiceLang === 'ta') return q.tamilHint;
    if (voiceLang === 'regional' && q.regionalHint) return q.regionalHint;
    return q.hint;
  };

  const getOptionLabel = (opt: ObjectQuestion['options'][0]) => {
    if (voiceLang === 'ta') return opt.tamilLabel;
    if (voiceLang === 'regional' && opt.regionalLabel) return opt.regionalLabel;
    return opt.label;
  };

  // Voice Speech with language target
  const speakInstruction = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // Slow, calm pace for elderly comprehension
      utterance.pitch = 1.0;
      if (voiceLang === 'ta') {
        utterance.lang = 'ta-IN';
      } else if (voiceLang === 'regional') {
        utterance.lang = 'as-IN';
      } else {
        utterance.lang = 'en-US';
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      speak(text);
    }
  };

  // Read prompt on question load
  useEffect(() => {
    setSelectedOptionId(null);
    setIsAnswered(false);
    setFeedbackMessage('');
    setFeedbackType(null);
    setEliminatedIds([]);

    const textToRead = getPromptText(currentQ);
    speakInstruction(textToRead);
  }, [currentIdx, voiceLang]);

  // Handle Answer Selection
  const handleSelectOption = (option: ObjectQuestion['options'][0]) => {
    if (isAnswered) return;

    soundEffects.playTap();
    setSelectedOptionId(option.id);
    setIsAnswered(true);
    setTotalAttempts(prev => prev + 1);

    if (option.isCorrect) {
      soundEffects.playSuccess();
      setCorrectCount(prev => prev + 1);
      setFeedbackType('correct');
      const msg = voiceLang === 'ta' 
        ? 'அற்புதம்! உங்கள் பதில் சரியானது.' 
        : currentQ.positiveFeedback;
      setFeedbackMessage(msg);
      speakInstruction(msg);
    } else {
      setIncorrectCount(prev => prev + 1);
      setFeedbackType('gentle');
      const msg = voiceLang === 'ta'
        ? currentQ.tamilCorrection
        : voiceLang === 'regional'
          ? currentQ.regionalCorrection
          : currentQ.gentleCorrection;
      setFeedbackMessage(msg);
      speakInstruction(msg);
    }
  };

  // Provide gentle hint
  const handleUseHint = () => {
    if (isAnswered) return;
    setHintsUsed(prev => prev + 1);
    soundEffects.playTap();

    // Eliminate one incorrect option
    const incorrect = currentQ.options.filter(o => !o.isCorrect && !eliminatedIds.includes(o.id));
    if (incorrect.length > 0) {
      setEliminatedIds(prev => [...prev, incorrect[0].id]);
      const hintMsg = getHintText(currentQ);
      speakInstruction(`Hint: ${hintMsg}`);
    }
  };

  // Next Question or Complete
  const handleNextQuestion = async () => {
    if (currentIdx + 1 < OBJECT_QUESTIONS_DATA.length) {
      setCurrentIdx(prev => prev + 1);
    } else {
      // Game Completed - Record in Database
      const durationSec = Math.round((Date.now() - startTimeRef.current) / 1000);
      const totalQ = OBJECT_QUESTIONS_DATA.length;
      const accuracy = Math.round((correctCount / totalQ) * 100);

      // Save to repository & database
      await repo.recordGameSession({
        patient_user_id: patientUserId,
        game_id: 'object-identification',
        started_at: new Date(startTimeRef.current).toISOString(),
        ended_at: new Date().toISOString(),
        status: 'completed',
        difficulty_start: 1,
        difficulty_end: 1,
        questions_attempted: totalQ,
        correct_answers: correctCount,
        hints_used: hintsUsed,
        completion_rate: 100,
        average_response_time_ms: Math.round((durationSec * 1000) / totalQ),
        sync_status: 'synced',
      });

      setSessionSummary({
        sessionId: `obj-sess-${Date.now()}`,
        gameId: 'object-identification',
        gameName: 'Everyday Object Identification',
        startedAt: new Date(startTimeRef.current).toISOString(),
        endedAt: new Date().toISOString(),
        difficultyLevel: 1,
        totalQuestions: totalQ,
        correctAnswers: correctCount,
        accuracy,
        hintsUsed,
        durationSeconds: durationSec,
        adaptationReason: 'Identified familiar everyday household objects with great visual recognition.',
        newDifficultyLevel: 1,
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      
      {/* Top Header Card */}
      <div className={`p-6 sm:p-8 rounded-4xl border shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 text-white dark:border-slate-800'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/30 text-teal-200 border border-teal-400/30">
              Cognitive Game · Daily Living
            </span>
            <span className="text-xs text-teal-200 font-medium">
              Question {currentIdx + 1} of {OBJECT_QUESTIONS_DATA.length}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-serif">
            Everyday Object Identification
          </h1>
          <p className="text-xs sm:text-sm text-teal-100/90 font-light max-w-xl">
            Recognize familiar household objects with large clear pictures and gentle audio guidance.
          </p>
        </div>

        {/* Audio & Language Controls */}
        <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto justify-end">
          <div className="flex rounded-xl bg-white/10 p-1 border border-white/20 text-xs font-bold">
            <button
              onClick={() => setVoiceLang('en')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                voiceLang === 'en' ? 'bg-white text-teal-900 shadow-sm' : 'text-teal-100 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setVoiceLang('ta')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                voiceLang === 'ta' ? 'bg-white text-teal-900 shadow-sm' : 'text-teal-100 hover:text-white'
              }`}
            >
              தமிழ் (Tamil)
            </button>
            <button
              onClick={() => setVoiceLang('regional')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                voiceLang === 'regional' ? 'bg-white text-teal-900 shadow-sm' : 'text-teal-100 hover:text-white'
              }`}
            >
              অসমীয়া
            </button>
          </div>

          <button
            onClick={() => speakInstruction(getPromptText(currentQ))}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 shadow-sm transition-colors cursor-pointer"
            title="Read Question Aloud"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
        <div 
          className="bg-teal-600 h-full transition-all duration-300 rounded-full"
          style={{ width: `${((currentIdx) / OBJECT_QUESTIONS_DATA.length) * 100}%` }}
        />
      </div>

      {/* Main Question & Image Container */}
      <div className="p-6 sm:p-8 rounded-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-soft space-y-6">
        
        {/* Large Prompt Text */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Look closely and select the right answer:
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-serif mt-1">
              {getPromptText(currentQ)}
            </h2>
          </div>

          <button
            onClick={handleUseHint}
            disabled={isAnswered || eliminatedIds.length >= currentQ.options.length - 2}
            className="px-3.5 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shrink-0"
            title="Get a gentle clue"
          >
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <span className="hidden sm:inline">Need a Hint?</span>
          </button>
        </div>

        {/* Large Clear Picture */}
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 shadow-inner flex items-center justify-center">
          <img 
            src={currentQ.image} 
            alt={currentQ.targetObject} 
            className="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
          />
          <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-bold">
            Familiar Object
          </div>
        </div>

        {/* 3 or 4 Answer Options (Large Elderly-Friendly Buttons) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {currentQ.options.map(opt => {
            const isEliminated = eliminatedIds.includes(opt.id);
            const isSelected = selectedOptionId === opt.id;
            let btnStyle = 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-teal-500 text-slate-800 dark:text-slate-100';

            if (isAnswered) {
              if (opt.isCorrect) {
                btnStyle = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500/40';
              } else if (isSelected && !opt.isCorrect) {
                btnStyle = 'bg-rose-50 dark:bg-rose-950/60 border-rose-400 text-rose-900 dark:text-rose-100';
              } else {
                btnStyle = 'opacity-40 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400';
              }
            } else if (isEliminated) {
              btnStyle = 'opacity-25 bg-slate-100 dark:bg-slate-800 border-dashed border-slate-300 text-slate-400 line-through';
            }

            return (
              <button
                key={opt.id}
                onClick={() => !isEliminated && handleSelectOption(opt)}
                disabled={isAnswered || isEliminated}
                className={`p-5 rounded-3xl border-2 transition-all flex items-center gap-4 text-left font-extrabold cursor-pointer min-h-[72px] shadow-sm ${btnStyle}`}
              >
                <span className="text-3xl shrink-0 select-none">{opt.icon}</span>
                <span className="text-base sm:text-lg flex-1">{getOptionLabel(opt)}</span>
                {isAnswered && opt.isCorrect && (
                  <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Display */}
        {isAnswered && (
          <div className={`p-5 rounded-3xl border animate-in fade-in space-y-2 ${
            feedbackType === 'correct'
              ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 text-emerald-950 dark:text-emerald-100'
              : 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-300 text-amber-950 dark:text-amber-100'
          }`}>
            <div className="flex items-center gap-2 font-bold text-sm">
              {feedbackType === 'correct' ? (
                <>
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  <span>Correct Answer!</span>
                </>
              ) : (
                <>
                  <Heart className="w-5 h-5 text-amber-600" />
                  <span>Gentle Learning Note:</span>
                </>
              )}
            </div>
            <p className="text-sm sm:text-base leading-relaxed font-medium">
              {feedbackMessage}
            </p>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <AccessibleButton
            variant="outline"
            size="md"
            onClick={onExit}
          >
            Exit Game
          </AccessibleButton>

          {isAnswered && (
            <AccessibleButton
              variant="primary"
              size="lg"
              onClick={handleNextQuestion}
              icon={<ArrowRight className="w-5 h-5" />}
              className="bg-teal-700 hover:bg-teal-800 text-white"
            >
              {currentIdx + 1 < OBJECT_QUESTIONS_DATA.length ? 'Next Object' : 'Complete Game'}
            </AccessibleButton>
          )}
        </div>

      </div>

      {/* Game Summary Modal */}
      {sessionSummary && (
        <GameSummaryModal
          summary={sessionSummary}
          onPlayAgain={() => {
            setSessionSummary(null);
            setCurrentIdx(0);
            setCorrectCount(0);
            setIncorrectCount(0);
            setTotalAttempts(0);
            setHintsUsed(0);
            startTimeRef.current = Date.now();
          }}
          onExit={onExit}
        />
      )}

    </div>
  );
};

