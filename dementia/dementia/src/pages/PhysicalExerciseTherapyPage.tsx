import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Square, 
  Volume2, 
  VolumeX, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  Heart, 
  User, 
  Sparkles, 
  Activity, 
  Clock, 
  ChevronRight,
  Info,
  Layers,
  Award
} from 'lucide-react';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';
import { AnimatedExerciseAvatar, AvatarAction } from '../components/exercise/AnimatedExerciseAvatar';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { repo } from '../lib/db/repository';
import { ExerciseCategory, ExerciseDifficulty, ExercisePosture } from '../types/database';
import { soundEffects } from '../lib/audio/soundEffects';

interface ExerciseStepItem {
  id: string;
  action: AvatarAction;
  instructionEn: string;
  instructionTa: string;
  instructionAs: string;
  durationSeconds: number;
  repetitions: number;
  isRest?: boolean;
}

interface ActivityRoutine {
  id: string;
  title: string;
  regionalTitle: string;
  tamilTitle: string;
  category: ExerciseCategory;
  categoryLabel: string;
  difficulty: ExerciseDifficulty;
  posture: ExercisePosture;
  description: string;
  safetyTip: string;
  icon: string;
  steps: ExerciseStepItem[];
}

const EXERCISE_ROUTINES: ActivityRoutine[] = [
  // 1. Walking Exercise
  {
    id: 'walking-routine',
    title: 'Gentle Walking & Marching Exercise',
    regionalTitle: 'মৃদু খোজ কঢ়া আৰু মাৰ্চিং ব্যায়াম',
    tamilTitle: 'மெதுவான நடை மற்றும் உடற்பயிற்சி',
    category: 'walking',
    categoryLabel: 'Walking Exercise',
    difficulty: 'Beginner',
    posture: 'seated', // Seated marching default for safety
    description: 'Slow, safe steps to improve leg circulation and maintain heart wellness without strain.',
    safetyTip: 'Walk slowly and safely. A seated marching alternative is always provided.',
    icon: '🚶',
    steps: [
      {
        id: 'walk-1',
        action: 'seated-march',
        instructionEn: 'March your feet gently up and down while seated comfortably in your chair.',
        instructionTa: 'நாற்காலியில் அமர்ந்து கால்களை மெதுவாக ஒன்றன் பின் ஒன்றாக அசைக்கவும்.',
        instructionAs: 'চকীত বহি ভৰি দুখন মৃদুভাৱে এটাৰ পিছত এটাকৈ ওপৰলৈ তোলক।',
        durationSeconds: 30,
        repetitions: 8,
      },
      {
        id: 'walk-rest',
        action: 'rest-breathing',
        instructionEn: 'Pause and rest. Take a slow, gentle breath and relax your legs.',
        instructionTa: 'ஓய்வெடுக்கவும். மெதுவாக மூச்சை உள்ளிழுத்து கால்களைத் தளர்த்தவும்.',
        instructionAs: 'জিৰণি লওক। লাহেকৈ দীঘল উশাহ লওক।',
        durationSeconds: 15,
        repetitions: 1,
        isRest: true,
      },
      {
        id: 'walk-2',
        action: 'walking',
        instructionEn: 'If comfortable and with someone nearby, step in place slowly with upright posture.',
        instructionTa: 'வசதியாக இருந்தால், நிமிர்ந்து நின்று மெதுவாக நடைப்பயிற்சி செய்யுங்கள்.',
        instructionAs: 'সুচল বোধ কৰিলে, থিয় হৈ লাহে লাহে খোজ কাঢ়ক।',
        durationSeconds: 30,
        repetitions: 8,
      },
    ],
  },

  // 2. Seated Exercises
  {
    id: 'seated-routine',
    title: 'Comfortable Seated Exercises',
    regionalTitle: 'চকীত বহি কৰা আৰামদায়ক ব্যায়াম',
    tamilTitle: 'நாற்காலியில் அமர்ந்து செய்யும் பயிற்சிகள்',
    category: 'seated-exercises',
    categoryLabel: 'Seated Exercises',
    difficulty: 'Beginner',
    posture: 'seated',
    description: 'Safe upper and lower body movements performed entirely while seated in a sturdy chair.',
    safetyTip: 'Keep your back supported against the chair. Never force any joint movements.',
    icon: '🪑',
    steps: [
      {
        id: 'seat-1',
        action: 'raise-right-hand',
        instructionEn: 'Slowly raise your right hand towards the sky, wave gently, and lower it down.',
        instructionTa: 'உங்கள் வலது கையை மெதுவாக மேலே உயர்த்தி, பின் கீழே இறக்கவும்.',
        instructionAs: 'লাহেকৈ সোঁহাতখন ওপৰলৈ তোলক, তাৰ পিছত তললৈ নমাই দিয়ক।',
        durationSeconds: 20,
        repetitions: 4,
      },
      {
        id: 'seat-2',
        action: 'raise-left-hand',
        instructionEn: 'Now slowly raise your left hand towards the sky, wave gently, and lower it down.',
        instructionTa: 'இப்போது இடது கையை மெதுவாக மேலே உயர்த்தி, பின் கீழே இறக்கவும்.',
        instructionAs: 'এতিয়া বাঁওহাতখন লাহেকৈ ওপৰলৈ তোলক আৰু নমাই দিয়ক।',
        durationSeconds: 20,
        repetitions: 4,
      },
      {
        id: 'seat-3',
        action: 'raise-both-hands',
        instructionEn: 'Slowly raise both hands together overhead, hold for a moment, and relax down.',
        instructionTa: 'இரண்டு கைகளையும் ஒன்றாக மேலே உயர்த்தி, மெதுவாக கீழே கொண்டு வாருங்கள்.',
        instructionAs: 'দুয়োখন হাত একেলগে ওপৰলৈ তোলক আৰু লাহেকৈ নমাই দিয়ক।',
        durationSeconds: 20,
        repetitions: 4,
      },
      {
        id: 'seat-rest',
        action: 'rest-breathing',
        instructionEn: 'Take a gentle resting pause. Breathe in deeply through your nose and out through your mouth.',
        instructionTa: 'சிறிது நேரம் ஓய்வெடுக்கவும். மெதுவாக ஆழமாக மூச்சை இழுத்து விடவும்.',
        instructionAs: 'অলপ জিৰণি লওক। লাহেকৈ দীঘল উশাহ লওক আৰু এৰি দিয়ক।',
        durationSeconds: 15,
        repetitions: 1,
        isRest: true,
      },
      {
        id: 'seat-4',
        action: 'extend-right-leg',
        instructionEn: 'Gently straighten and extend your right leg forward, hold softly, and lower your foot.',
        instructionTa: 'வலது காலை மெதுவாக நேராக நீட்டி, பின் கீழே வைக்கவும்.',
        instructionAs: 'সোঁভৰিখন লাহেকৈ সমুখলৈ পোনাই তোলক আৰু তলত থওক।',
        durationSeconds: 20,
        repetitions: 4,
      },
      {
        id: 'seat-5',
        action: 'extend-left-leg',
        instructionEn: 'Now gently straighten and extend your left leg forward, hold softly, and lower your foot.',
        instructionTa: 'இடது காலை மெதுவாக நேராக நீட்டி, பின் கீழே வைக்கவும்.',
        instructionAs: 'বাঁওভৰিখন লাহেকৈ সমুখলৈ পোনাই তোলক আৰু তলত থওক।',
        durationSeconds: 20,
        repetitions: 4,
      },
      {
        id: 'seat-6',
        action: 'seated-march',
        instructionEn: 'Finish with gentle marching in place while seated comfortably.',
        instructionTa: 'நாற்காலியில் அமர்ந்தபடியே கால்களை மெதுவாக நடைபோடுவது போல் அசைக்கவும்.',
        instructionAs: 'চকীত বহি ভৰি দুখন লাহে লাহে ওপৰ-তল কৰক।',
        durationSeconds: 25,
        repetitions: 6,
      },
    ],
  },

  // 3. Gentle Stretching
  {
    id: 'stretching-routine',
    title: 'Gentle Stretching & Flexibility',
    regionalTitle: 'মৃদু প্ৰসাৰণ আৰু নমনীয়তা ব্যায়াম',
    tamilTitle: 'மெதுவான நீட்சி மற்றும் நெகிழ்வுத்தன்மை பயிற்சிகள்',
    category: 'stretching',
    categoryLabel: 'Gentle Stretching',
    difficulty: 'Intermediate',
    posture: 'seated',
    description: 'Slow stretches for the arms, shoulders, wrists, and neck to relieve stiffness.',
    safetyTip: 'Perform neck movements only within a small, comfortable range. Never twist.',
    icon: '✨',
    steps: [
      {
        id: 'str-1',
        action: 'stretching-arms',
        instructionEn: 'Slowly raise both arms outwards and upwards into a gentle morning stretch.',
        instructionTa: 'இரு கைகளையும் மெதுவாக பக்கவாட்டில் உயர்த்தி மென்மையாக நீட்டவும்.',
        instructionAs: 'দুয়োখন হাত দুয়োকাষে লাহেকৈ মেলি প্ৰসাৰিত কৰক।',
        durationSeconds: 20,
        repetitions: 3,
      },
      {
        id: 'str-2',
        action: 'stretching-shoulders',
        instructionEn: 'Gently roll your shoulders up towards your ears and smoothly roll them backwards.',
        instructionTa: 'தோள்களை மெதுவாக மேலே உயர்த்தி பின்னோக்கி வட்டமாகச் சுழற்றவும்.',
        instructionAs: 'কান্ধ দুখন লাহেকৈ ওপৰলৈ তুলি পিছফালে ঘূৰাওক।',
        durationSeconds: 20,
        repetitions: 5,
      },
      {
        id: 'str-3',
        action: 'stretching-wrists',
        instructionEn: 'Hold your hands in front and gently rotate your wrists in small, soothing circles.',
        instructionTa: 'கைகளை முன்னால் வைத்து மணிக்கட்டுகளை மெதுவாக வட்டமாகச் சுழற்றவும்.',
        instructionAs: 'হাত দুখন সমুখত ৰাখি হাতৰ সৰুগাঁঠি দুটা লাহেকৈ ঘূৰাওক।',
        durationSeconds: 20,
        repetitions: 6,
      },
      {
        id: 'str-4',
        action: 'stretching-neck',
        instructionEn: 'Slowly tilt your head slightly to the left, return to center, and tilt to the right.',
        instructionTa: 'தலையை மெதுவாக இடதுபுறமும், பின் வலதுபுறமும் சாய்த்து நிமிர்த்தவும்.',
        instructionAs: 'মূৰটো লাহেকৈ বাঁওফালে আৰু সোঁফালে সামান্য হেলন দিয়ক।',
        durationSeconds: 25,
        repetitions: 4,
      },
    ],
  },

  // 4. Balance Activities
  {
    id: 'balance-routine',
    title: 'Supported Chair Balance Activities',
    regionalTitle: 'চকী ধৰি কৰা সুৰক্ষিত ভাৰসাম্য ব্যায়াম',
    tamilTitle: 'நாற்காலி பிடித்து செய்யும் சமநிலை பயிற்சிகள்',
    category: 'balance',
    categoryLabel: 'Balance Activities',
    difficulty: 'Advanced',
    posture: 'standing',
    description: 'Stable balance exercises performed while firmly holding onto a sturdy wooden chair.',
    safetyTip: 'Always hold a sturdy support. Never attempt balance exercises unsupported.',
    icon: '🛡️',
    steps: [
      {
        id: 'bal-1',
        action: 'balance-supported-standing',
        instructionEn: 'Stand tall with your right hand firmly holding the sturdy chair back. Breathe calmly.',
        instructionTa: 'நாற்காலியை உறுதியாகப் பிடித்துக்கொண்டு நேராக நிற்கவும். அமைதியாக மூச்சு விடவும்.',
        instructionAs: 'চকীখন টানকৈ ধৰি পোন হৈ থিয় হওক আৰু শান্তভাৱে উশাহ লওক।',
        durationSeconds: 25,
        repetitions: 2,
      },
      {
        id: 'bal-2',
        action: 'balance-weight-shift',
        instructionEn: 'While holding the chair back firmly, gently shift your body weight from left foot to right foot.',
        instructionTa: 'நாற்காலியைப் பிடித்தபடியே, உங்கள் எடையை இடது காலில் இருந்து வலது காலுக்கு மெதுவாக மாற்றவும்.',
        instructionAs: 'চকীখন ধৰি থকা অৱস্থাত ভৰিৰ ভাৰসমতা লাহেকৈ সোঁফালৰ পৰা বাঁওফাললৈ লওক।',
        durationSeconds: 30,
        repetitions: 5,
      },
      {
        id: 'bal-rest',
        action: 'rest-breathing',
        instructionEn: 'Sit down comfortably in your chair. Rest your hands and catch your breath.',
        instructionTa: 'நாற்காலியில் அமர்ந்து ஓய்வெடுக்கவும்.',
        instructionAs: 'চকীত বহি আৰামেৰে জিৰণি লওক।',
        durationSeconds: 15,
        repetitions: 1,
        isRest: true,
      },
    ],
  },

  // 5. Simple Movement Sequences
  {
    id: 'sequence-routine',
    title: 'Simple Interactive Movement Sequences',
    regionalTitle: 'সহজ আন্তঃক্ৰিয়াশীল অঙ্গ সঞ্চালন ক্ৰম',
    tamilTitle: 'எளிய ஒருங்கிணைந்த அசைவுப் பயிற்சிகள்',
    category: 'movement-sequences',
    categoryLabel: 'Movement Sequences',
    difficulty: 'Intermediate',
    posture: 'seated',
    description: 'Engaging, rhythm-based movement sequences following the avatar’s step-by-step guidance.',
    safetyTip: 'Follow each movement slowly and comfortably. Clap gently.',
    icon: '👏',
    steps: [
      {
        id: 'seq-1',
        action: 'seq-raise-right',
        instructionEn: 'Step 1: Slowly raise your right hand.',
        instructionTa: 'படி 1: உங்கள் வலது கையை மெதுவாக உயர்த்தவும்.',
        instructionAs: 'পদক্ষেপ ১: সোঁহাতখন লাহেকৈ ওপৰলৈ তোলক।',
        durationSeconds: 12,
        repetitions: 2,
      },
      {
        id: 'seq-2',
        action: 'seq-raise-left',
        instructionEn: 'Step 2: Now raise your left hand.',
        instructionTa: 'படி 2: இப்போது இடது கையை மெதுவாக உயர்த்தவும்.',
        instructionAs: 'পদক্ষেপ ২: এতিয়া বাঁওহাতখন ওপৰলৈ তোলক।',
        durationSeconds: 12,
        repetitions: 2,
      },
      {
        id: 'seq-3',
        action: 'seq-clap',
        instructionEn: 'Step 3: Bring your hands together and clap gently.',
        instructionTa: 'படி 3: கைகளை ஒன்றாகக் கொண்டுவந்து மெதுவாகத் தட்டவும்.',
        instructionAs: 'পদক্ষেপ ৩: হাত দুখন একেলগ কৰি লাহেকৈ চাপৰি বজাওক।',
        durationSeconds: 12,
        repetitions: 3,
      },
      {
        id: 'seq-4',
        action: 'seq-lower',
        instructionEn: 'Step 4: Lower your hands back down to your lap and relax.',
        instructionTa: 'படி 4: கைகளைக் கீழே இறக்கி மடியில் வைத்து ஓய்வெடுக்கவும்.',
        instructionAs: 'পদক্ষেপ ৪: হাত দুখন তললৈ নমাই কোলাত ৰাখক।',
        durationSeconds: 12,
        repetitions: 1,
      },
      {
        id: 'seq-5',
        action: 'rest-breathing',
        instructionEn: 'Step 5: Repeat slowly and breathe with a smile.',
        instructionTa: 'படி 5: புன்னகையுடன் மெதுவாக மீண்டும் செய்யவும்.',
        instructionAs: 'পদক্ষেপ ৫: হাঁহি মুখেৰে পুনৰ লাহেকৈ আৰম্ভ কৰক।',
        durationSeconds: 15,
        repetitions: 1,
        isRest: true,
      },
    ],
  },
];

export const PhysicalExerciseTherapyPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, registeredPatient } = useAuth();
  const { speak, highContrast, language } = useAccessibility();

  const patientId = registeredPatient?.patient_id || 'PID-2026-001';

  // Avatar Configuration
  const [avatarGender, setAvatarGender] = useState<'male' | 'female'>('female');
  const [selectedRoutine, setSelectedRoutine] = useState<ActivityRoutine>(EXERCISE_ROUTINES[1]); // Default seated
  const [voiceLang, setVoiceLang] = useState<'en' | 'ta'>('en');

  // Session State
  const [isSessionActive, setIsSessionActive] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [stepSecondsLeft, setStepSecondsLeft] = useState<number>(0);
  const [currentRepetition, setCurrentRepetition] = useState<number>(1);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const sessionStartTimeRef = useRef<number>(Date.now());

  const currentStep = selectedRoutine.steps[currentStepIndex] || selectedRoutine.steps[0];

  // Helper to get localized instruction
  const getStepInstruction = (step: ExerciseStepItem) => {
    if (voiceLang === 'ta') return step.instructionTa;
    if (language === 'as' && step.instructionAs) return step.instructionAs;
    return step.instructionEn;
  };

  // Text to Speech
  const speakVoiceInstruction = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // Slow, reassuring cadence
      utterance.pitch = 1.0;
      utterance.lang = voiceLang === 'ta' ? 'ta-IN' : 'en-US';
      window.speechSynthesis.speak(utterance);
    } catch {
      speak(text);
    }
  };

  // Session Timer Tick
  useEffect(() => {
    if (isSessionActive && !isPaused) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
        setStepSecondsLeft(prev => {
          if (prev <= 1) {
            handleStepComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSessionActive, isPaused, currentStepIndex, currentRepetition]);

  // Handle advancing through steps
  const handleStepComplete = () => {
    if (currentStep.action === 'seq-clap') {
      soundEffects.playSuccess();
    }

    if (currentRepetition < currentStep.repetitions) {
      setCurrentRepetition(prev => prev + 1);
      setStepSecondsLeft(currentStep.durationSeconds);
      speakVoiceInstruction(`Repeat again slowly.`);
    } else {
      // Advance to next step in routine
      if (currentStepIndex + 1 < selectedRoutine.steps.length) {
        const nextIdx = currentStepIndex + 1;
        setCurrentStepIndex(nextIdx);
        setCurrentRepetition(1);
        const nextStep = selectedRoutine.steps[nextIdx];
        setStepSecondsLeft(nextStep.durationSeconds);
        speakVoiceInstruction(getStepInstruction(nextStep));
      } else {
        // Complete full routine
        handleFinishSession();
      }
    }
  };

  // Start Exercise Session
  const handleStartExercise = () => {
    setIsSessionActive(true);
    setIsPaused(false);
    setCurrentStepIndex(0);
    setCurrentRepetition(1);
    setElapsedSeconds(0);
    setStepSecondsLeft(selectedRoutine.steps[0].durationSeconds);
    sessionStartTimeRef.current = Date.now();
    soundEffects.playTap();

    const startNotice = voiceLang === 'ta'
      ? `உடற்பயிற்சி தொடங்குகிறது. ${getStepInstruction(selectedRoutine.steps[0])}`
      : `Starting exercise therapy. ${getStepInstruction(selectedRoutine.steps[0])}`;
    speakVoiceInstruction(startNotice);
  };

  // Pause / Resume
  const handleTogglePause = () => {
    setIsPaused(prev => {
      const next = !prev;
      if (next) {
        speakVoiceInstruction(voiceLang === 'ta' ? 'உடற்பயிற்சி இடைநிறுத்தப்பட்டது.' : 'Exercise paused. Take your time.');
      } else {
        speakVoiceInstruction(voiceLang === 'ta' ? 'மீண்டும் தொடங்குகிறது.' : 'Resuming exercise.');
      }
      return next;
    });
  };

  // Repeat Current Step
  const handleRepeatStep = () => {
    setStepSecondsLeft(currentStep.durationSeconds);
    setCurrentRepetition(1);
    speakVoiceInstruction(getStepInstruction(currentStep));
  };

  // Stop Session Early
  const handleStopExercise = () => {
    if (window.confirm('Are you sure you want to stop this exercise session?')) {
      setIsSessionActive(false);
      setIsPaused(false);
      if (timerRef.current) clearInterval(timerRef.current);
      speakVoiceInstruction('Exercise stopped safely.');
    }
  };

  // Finish and Save in Database
  const handleFinishSession = async () => {
    setIsSessionActive(false);
    if (timerRef.current) clearInterval(timerRef.current);

    const totalDuration = Math.max(30, elapsedSeconds);
    soundEffects.playSuccess();

    // Record session in SQLite database & repository
    await repo.recordExerciseSession({
      patient_id: patientId,
      activity_id: selectedRoutine.id,
      activity_name: selectedRoutine.title,
      category: selectedRoutine.category,
      category_label: selectedRoutine.categoryLabel,
      difficulty_level: selectedRoutine.difficulty,
      posture: selectedRoutine.posture,
      duration_seconds: totalDuration,
      repetitions_completed: selectedRoutine.steps.reduce((acc, s) => acc + s.repetitions, 0),
      target_repetitions: selectedRoutine.steps.reduce((acc, s) => acc + s.repetitions, 0),
      completed: true,
      avatar_gender: avatarGender,
      caregiver_notes: `Completed with avatar ${avatarGender === 'female' ? 'Kamala' : 'Ramesh'}.`,
    });

    setShowCompletionModal(true);
    const completeSpeech = voiceLang === 'ta'
      ? 'அருமை! நீங்கள் இன்றைய உடற்பயிற்சியை வெற்றிகரமாக முடித்துவிட்டீர்கள்!'
      : 'Wonderful! You have safely completed your gentle exercise therapy session.';
    speakVoiceInstruction(completeSpeech);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Header & Navigation */}
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/patient" label="Back to Patient Dashboard" />
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800">
          CogniCare Avatar Physical Therapy · DPDP Act 2023
        </span>
      </div>

      {/* Top Brand Banner */}
      <div className={`p-6 sm:p-8 rounded-4xl border shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-gradient-to-r from-teal-800 via-teal-700 to-slate-900 text-white dark:border-slate-800'
      }`}>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/20 text-teal-200 border border-teal-400/30">
              Avatar-Guided Physical Wellness
            </span>
            <span className="text-xs text-teal-200 font-medium">
              Real-Time Movement Demonstration
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif">
            Physical Exercise Therapy
          </h1>

          <p className="text-xs sm:text-sm text-teal-100/90 font-light max-w-2xl leading-relaxed">
            Follow our animated avatar for gentle, safe, elderly-friendly movements. No camera or tracking required—simply move at your own comfortable pace.
          </p>
        </div>

        {/* Avatar Gender & Voice Language Selector */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-white/10 p-3 rounded-2xl border border-white/20 backdrop-blur-md">
          {/* Avatar Gender */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-teal-200 block">
              Choose Avatar:
            </label>
            <div className="flex rounded-xl bg-teal-950/60 p-1 border border-teal-400/30 text-xs font-bold">
              <button
                onClick={() => setAvatarGender('female')}
                disabled={isSessionActive}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  avatarGender === 'female' ? 'bg-teal-500 text-white shadow-sm' : 'text-teal-200 hover:text-white'
                }`}
              >
                Aita Kamala (Female)
              </button>
              <button
                onClick={() => setAvatarGender('male')}
                disabled={isSessionActive}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  avatarGender === 'male' ? 'bg-teal-500 text-white shadow-sm' : 'text-teal-200 hover:text-white'
                }`}
              >
                Deta Ramesh (Male)
              </button>
            </div>
          </div>

          {/* Voice Language */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-teal-200 block">
              Voice Instructions:
            </label>
            <div className="flex rounded-xl bg-teal-950/60 p-1 border border-teal-400/30 text-xs font-bold">
              <button
                onClick={() => setVoiceLang('en')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  voiceLang === 'en' ? 'bg-white text-teal-900 shadow-sm' : 'text-teal-200 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setVoiceLang('ta')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  voiceLang === 'ta' ? 'bg-white text-teal-900 shadow-sm' : 'text-teal-200 hover:text-white'
                }`}
              >
                தமிழ் (Tamil)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Notice Warning Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3.5 shadow-sm">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 dark:text-amber-200 space-y-0.5">
          <p className="font-bold">
            Physical Therapy Safety Guidelines:
          </p>
          <p className="leading-relaxed">
            Move gently within your comfortable range. <strong>Stop immediately if you experience dizziness, shortness of breath, joint pain, or fatigue.</strong> Seated chair alternatives are provided for all exercises. Balance exercises must always be performed while holding onto a sturdy chair for support.
          </p>
        </div>
      </div>

      {/* Main Interactive Stage & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left / Center Stage: Animated Avatar Canvas & Step Controls (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-4xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-soft space-y-6">
          
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                {selectedRoutine.categoryLabel} · {selectedRoutine.difficulty}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-serif mt-0.5">
                {voiceLang === 'ta' ? selectedRoutine.tamilTitle : selectedRoutine.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {selectedRoutine.posture === 'seated' ? '🪑 Seated Activity' : '🚶 Standing with Support'}
              </span>
            </div>
          </div>

          {/* Animated Avatar Box */}
          <div className="bg-gradient-to-b from-slate-50 to-teal-50/30 dark:from-slate-800/40 dark:to-slate-800/80 rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center min-h-[380px] relative overflow-hidden">
            <AnimatedExerciseAvatar
              action={isSessionActive ? currentStep.action : 'idle'}
              gender={avatarGender}
              isSeated={selectedRoutine.posture === 'seated' || currentStep.isRest}
              isPaused={isPaused}
              className="my-2"
            />

            {/* Instruction Audio Quick Reader */}
            <button
              onClick={() => speakVoiceInstruction(getStepInstruction(currentStep))}
              className="absolute top-4 right-4 p-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-md text-teal-700 dark:text-teal-300 border border-slate-200 dark:border-slate-700 shadow-sm hover:scale-105 transition-all cursor-pointer"
              title="Repeat spoken instruction"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Large Text Instruction Card */}
          <div className={`p-6 rounded-3xl border-2 transition-all space-y-2 ${
            currentStep.isRest
              ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 text-amber-950 dark:text-amber-100'
              : 'bg-teal-50/80 dark:bg-teal-950/30 border-teal-300 text-teal-950 dark:text-teal-100'
          }`}>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
              <span>
                {currentStep.isRest ? '🌿 Rest & Breathing Break' : `Step ${currentStepIndex + 1} of ${selectedRoutine.steps.length}`}
              </span>
              <span>
                Repetition {currentRepetition} of {currentStep.repetitions}
              </span>
            </div>

            <p className="text-xl sm:text-2xl font-extrabold font-serif leading-snug">
              {getStepInstruction(currentStep)}
            </p>

            <div className="flex items-center justify-between pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Hold comfortable posture · Follow avatar slowly</span>
              <span className="font-mono font-bold text-teal-700 dark:text-teal-300">{stepSecondsLeft}s remaining</span>
            </div>
          </div>

          {/* Interactive Session Controls */}
          <div className="pt-2">
            {!isSessionActive ? (
              <AccessibleButton
                variant="primary"
                size="xl"
                onClick={handleStartExercise}
                icon={<Play className="w-6 h-6 fill-current" />}
                className="w-full bg-teal-700 hover:bg-teal-800 text-white shadow-soft py-4 text-xl"
              >
                Start Exercise Therapy
              </AccessibleButton>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                <AccessibleButton
                  variant="outline"
                  size="lg"
                  onClick={handleTogglePause}
                  icon={isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  className="font-bold"
                >
                  {isPaused ? 'Resume' : 'Pause'}
                </AccessibleButton>

                <AccessibleButton
                  variant="outline"
                  size="lg"
                  onClick={handleRepeatStep}
                  icon={<RotateCcw className="w-5 h-5" />}
                  className="font-bold"
                >
                  Repeat Step
                </AccessibleButton>

                <AccessibleButton
                  variant="outline"
                  size="lg"
                  onClick={handleStopExercise}
                  icon={<Square className="w-5 h-5 text-rose-500" />}
                  className="text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900 font-bold"
                >
                  Stop
                </AccessibleButton>
              </div>
            )}
          </div>

        </div>

        {/* Right Sidebar: 5 Activity Categories & Pacing Selector (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Active Session Telemetry Box */}
          <div className="p-6 rounded-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-soft space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600" />
              Live Exercise Telemetry
            </h3>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Duration</span>
                <p className="text-2xl font-extrabold font-mono text-teal-700 dark:text-teal-400 mt-1">
                  {Math.floor(elapsedSeconds / 60)}:{(elapsedSeconds % 60).toString().padStart(2, '0')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Current Rep</span>
                <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                  {currentRepetition} / {currentStep.repetitions}
                </p>
              </div>
            </div>

            {/* Step Completion Dots */}
            <div className="space-y-1.5 pt-2">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Routine Progression:</span>
              <div className="flex gap-1.5">
                {selectedRoutine.steps.map((st, idx) => (
                  <div
                    key={st.id}
                    className={`flex-1 h-2 rounded-full transition-all ${
                      idx < currentStepIndex
                        ? 'bg-emerald-500'
                        : idx === currentStepIndex
                          ? 'bg-teal-600 animate-pulse'
                          : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Activity Category Selection Cards (5 Activities) */}
          <div className="p-6 rounded-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-soft space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-600" />
              Available Physical Therapy Activities:
            </h3>

            <div className="space-y-3">
              {EXERCISE_ROUTINES.map(routine => {
                const isSelected = selectedRoutine.id === routine.id;
                return (
                  <div
                    key={routine.id}
                    onClick={() => {
                      if (!isSessionActive) {
                        setSelectedRoutine(routine);
                      }
                    }}
                    className={`p-4 rounded-3xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/60 dark:bg-teal-950/40 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-teal-400'
                    } ${isSessionActive ? 'opacity-50 pointer-events-none' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl select-none">{routine.icon}</span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                            {voiceLang === 'ta' ? routine.tamilTitle : routine.title}
                          </h4>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {routine.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {routine.difficulty}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* Completion Modal */}
      {showCompletionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-4xl p-8 space-y-6 text-center shadow-elderly border border-slate-200 dark:border-slate-700">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center text-3xl shadow-inner">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold font-serif text-slate-900 dark:text-white">
                Exercise Completed!
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                You safely completed <strong>{selectedRoutine.title}</strong> with avatar {avatarGender === 'female' ? 'Aita Kamala' : 'Deta Ramesh'}.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-left space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Duration Engaged:</span>
                <span className="font-bold text-slate-900 dark:text-white">{Math.round(elapsedSeconds)} seconds</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="font-bold text-teal-700 dark:text-teal-400">{selectedRoutine.categoryLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Telemetry Status:</span>
                <span className="font-bold text-emerald-600">Saved to Database & Caregiver Portal</span>
              </div>
            </div>

            <div className="flex gap-3">
              <AccessibleButton
                variant="primary"
                size="md"
                onClick={() => {
                  setShowCompletionModal(false);
                  handleStartExercise();
                }}
                className="flex-1 bg-teal-700 hover:bg-teal-800"
              >
                Repeat Exercise
              </AccessibleButton>
              <AccessibleButton
                variant="outline"
                size="md"
                onClick={() => {
                  setShowCompletionModal(false);
                  navigate('/patient');
                }}
                className="flex-1"
              >
                Back to Dashboard
              </AccessibleButton>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

