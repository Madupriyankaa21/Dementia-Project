import React, { useState, useEffect } from 'react';
import { 
  X, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Heart, 
  Sun, 
  Moon, 
  Pause, 
  Play,
  Clock
} from 'lucide-react';
import { AccessibleButton } from '../common/AccessibleButton';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';

interface GentleCompanionModeProps {
  patientName: string;
  onClose: () => void;
}

const SERENE_SLIDES = [
  {
    title: 'The Golden Brahmaputra at Sunset',
    regionalTitle: 'ব্ৰহ্মপুত্ৰৰ বুকুত গধূলিৰ সোণালী ৰং',
    caption: 'Gentle river ripples and distant fisherman boat songs near Umananda island.',
    icon: '🌅',
    color: 'from-amber-100 to-orange-50',
  },
  {
    title: 'Morning Dew on Assam Tea Gardens',
    regionalTitle: 'পুৱাৰ নিয়ঁৰে ধোৱা সেউজীয়া চাহ বাগিচা',
    caption: 'Soft mountain breeze rolling through miles of emerald tea bushes in Jorhat.',
    icon: '🍃',
    color: 'from-teal-100 to-emerald-50',
  },
  {
    title: 'Living Root Bridges of Meghalaya',
    regionalTitle: 'মেঘালায়ৰ প্ৰাকৃতিক জীৱন্ত শিপাৰ সাঁকো',
    caption: 'Pristine crystal-clear streams humming over mossy ancient stones.',
    icon: '🌿',
    color: 'from-emerald-100 to-cyan-50',
  },
  {
    title: 'Loktak Lake & Floating Phumdis',
    regionalTitle: 'লোকতাক হ্ৰদৰ প্ৰশান্ত মণিকূট',
    caption: 'Tranquil water lilies and circular floating islands in peaceful morning mist.',
    icon: '🪷',
    color: 'from-sky-100 to-blue-50',
  },
];

export const GentleCompanionMode: React.FC<GentleCompanionModeProps> = ({
  patientName,
  onClose,
}) => {
  const { t, speak, stopSpeaking, language } = useAccessibility();
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const currentSlide = SERENE_SLIDES[currentSlideIndex];

  // Auto-advance slides every 14 seconds (gentle pacing)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlideIndex(prev => (prev + 1) % SERENE_SLIDES.length);
    }, 14000);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Gentle audio chime on slide transition
  useEffect(() => {
    if (isPlayingAudio) {
      soundEffects.playTap();
      speak(currentSlide.title);
    }
  }, [currentSlideIndex, isPlayingAudio]);

  const toggleAudio = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      speak(currentSlide.title);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col justify-between p-6 sm:p-12 text-white animate-in fade-in duration-500">
      
      {/* Top Ambient Bar */}
      <div className="flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">
            <Heart className="w-5 h-5 text-rose-300" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-serif tracking-tight text-white/90">
              {language === 'en' ? 'Gentle Companion Mode' : 'Gentle Companion Mode · প্ৰশান্ত সংগী'}
            </h1>
            <p className="text-xs text-white/60">
              Calm reminiscence display for {patientName}
            </p>
          </div>
        </div>

        {/* Top Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleAudio}
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title={isPlayingAudio ? "Mute Ambient Voice" : "Play Ambient Voice"}
          >
            {isPlayingAudio ? <Volume2 className="w-6 h-6 text-teal-300" /> : <VolumeX className="w-6 h-6 text-white/40" />}
          </button>

          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title={isPaused ? "Play Slideshow" : "Pause Slideshow"}
          >
            {isPaused ? <Play className="w-6 h-6 text-amber-300" /> : <Pause className="w-6 h-6" />}
          </button>

          <button
            onClick={onClose}
            className="p-3 rounded-2xl bg-rose-600/80 hover:bg-rose-600 text-white font-bold transition-colors cursor-pointer flex items-center gap-2"
            title="Stop and Return"
          >
            <X className="w-6 h-6" />
            <span className="hidden sm:inline text-sm font-semibold">Exit Mode</span>
          </button>
        </div>
      </div>

      {/* Main Serene Card */}
      <div className="max-w-4xl mx-auto w-full my-auto text-center space-y-6">
        
        {/* Serene Icon / Visual Glow */}
        <div className="relative inline-block">
          <div className="w-48 h-48 sm:w-64 sm:h-64 mx-auto rounded-full bg-gradient-to-tr from-teal-500/30 to-amber-500/20 flex items-center justify-center border-4 border-white/20 shadow-2xl backdrop-blur-sm animate-pulse">
            <span className="text-8xl sm:text-9xl drop-shadow-md select-none">
              {currentSlide.icon}
            </span>
          </div>
        </div>

        {/* Narrative & Titles */}
        <div className="space-y-3 max-w-2xl mx-auto">
          {language !== 'en' && (
            <h2 className="text-3xl sm:text-5xl font-extrabold font-serif text-white tracking-wide">
              {currentSlide.regionalTitle}
            </h2>
          )}
          <h3 className={`font-serif font-extrabold text-teal-200 ${language === 'en' ? 'text-3xl sm:text-5xl text-white' : 'text-xl sm:text-2xl'}`}>
            {currentSlide.title}
          </h3>
          <p className="text-base sm:text-xl text-white/80 leading-relaxed font-light pt-2">
            "{currentSlide.caption}"
          </p>
        </div>

        {/* Gentle Routine Toast Reminder */}
        <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/10 border border-white/20 text-sm text-teal-100 backdrop-blur-sm">
          <Clock className="w-4 h-4 text-amber-300" />
          <span>Next gentle routine: Evening tea and verandah stroll at 5:30 PM</span>
        </div>

      </div>

      {/* Bottom Indicators & Obvious Stop Control */}
      <div className="flex flex-col sm:flex-row items-center justify-between max-w-5xl mx-auto w-full gap-4 pt-6 border-t border-white/10">
        <div className="flex items-center gap-2">
          {SERENE_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlideIndex(idx)}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                currentSlideIndex === idx ? 'w-8 bg-teal-400' : 'w-2.5 bg-white/30'
              }`}
            />
          ))}
        </div>

        <AccessibleButton
          variant="outline"
          size="lg"
          onClick={onClose}
          className="bg-white/10 text-white border-white/30 hover:bg-white/20"
          icon={<X className="w-5 h-5" />}
        >
          Return to Dashboard
        </AccessibleButton>
      </div>

    </div>
  );
};
