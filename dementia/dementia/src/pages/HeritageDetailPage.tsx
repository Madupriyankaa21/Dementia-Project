import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Compass, 
  MapPin, 
  Calendar, 
  Sparkles, 
  Volume2, 
  Music, 
  Utensils, 
  Palette, 
  ArrowLeft,
  Camera,
  Heart,
  Info,
  CheckCircle2,
  X,
  BookOpen
} from 'lucide-react';
import { NORTHEAST_STATES_DATA } from '../lib/heritage/northeastHeritageData';
import { useAccessibility } from '../context/AccessibilityContext';
import { BackButton } from '../components/common/BackButton';
import { AccessibleButton } from '../components/common/AccessibleButton';

export const HeritageDetailPage: React.FC = () => {
  const { stateId } = useParams<{ stateId: string }>();
  const navigate = useNavigate();
  const { speak, highContrast, t } = useAccessibility();

  const [activeGalleryModal, setActiveGalleryModal] = useState<{ image: string; title: string; caption: string } | null>(null);

  const stateKey = (stateId || '').toLowerCase().trim();
  const data = NORTHEAST_STATES_DATA[stateKey] || 
               NORTHEAST_STATES_DATA[stateKey.replace(/\s+/g, '-')] || 
               NORTHEAST_STATES_DATA['assam'];

  const handleReadAloud = (text: string) => {
    speak(text);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-10">
      
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <BackButton fallbackTo="/heritage" fallbackPath="/heritage" label="Back to All 8 Northeast States" />
        <span className="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-700">
          Northeast Cultural Heritage
        </span>
      </div>

      {/* Hero Banner with Authentic State Visuals */}
      <div className="relative rounded-4xl overflow-hidden shadow-card border border-slate-200 dark:border-slate-800 min-h-[340px] flex items-end">
        <img 
          src={data.bannerImage} 
          alt={data.name} 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
        
        <div className="relative p-6 sm:p-10 text-white space-y-3 z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold text-teal-200 border border-white/20">
            <Compass className="w-3.5 h-3.5" />
            <span>Regional Language: {data.language}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-serif">
            {data.name} <span className="text-amber-300 font-sans text-2xl sm:text-4xl">({data.nativeName})</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-100 font-light leading-relaxed">
            {data.shortDescription}
          </p>
        </div>
      </div>

      {/* ===================== SECTION A: ABOUT THE PLACE ===================== */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shadow-soft">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold font-serif text-slate-900 dark:text-white">
                About {data.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Geography, historical background, regional language, and cultural roots
              </p>
            </div>
          </div>

          <button
            onClick={() => handleReadAloud(`${data.about.overview}. Geography: ${data.about.geography}. History: ${data.about.history}. Language: ${data.about.languageInfo}.`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-200 hover:bg-teal-100 text-xs font-bold transition-colors cursor-pointer border border-teal-200 dark:border-teal-800"
          >
            <Volume2 className="w-4 h-4" />
            <span>Read Section Aloud</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider mb-1">
                Overview & Natural Landscape
              </h3>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {data.about.overview}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider mb-1">
                Geographical Terrain
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {data.about.geography}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider mb-1">
                Historical Background
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {data.about.history}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider mb-1">
                Regional Language
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium bg-teal-50/70 dark:bg-teal-950/40 p-3.5 rounded-2xl border border-teal-200/80 dark:border-teal-800">
                <strong>{data.language}:</strong> {data.about.languageInfo}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider mb-1">
                Cultural Characteristics & Landmarks
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Key Landmarks:</strong> {data.about.landmarks}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mt-1">
                <strong>Core Essence:</strong> {data.about.culturalImportance}
              </p>
            </div>

            {/* Interesting Facts Card */}
            {data.about.interestingFacts && (
              <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" /> Interesting Regional Facts:
                </span>
                <ul className="text-xs text-amber-950 dark:text-amber-200 space-y-1.5 list-disc list-inside">
                  {data.about.interestingFacts.map((fact, i) => (
                    <li key={i} className="leading-relaxed">{fact}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================== SECTION B: FAMOUS PLACES ===================== */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold font-serif text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="w-6 h-6 text-teal-600" />
            <span>Famous Places & Landmarks in {data.name}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Scenic destinations, sacred shrines, and historic attractions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.attractions.map((item, idx) => (
            <div 
              key={idx} 
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft overflow-hidden flex flex-col justify-between group hover:shadow-card hover:border-teal-300 dark:hover:border-teal-700 transition-all"
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white font-serif group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1">
                    {item.description}
                  </p>

                  {item.whyFamous && (
                    <p className="text-xs text-teal-800 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/40 p-2 rounded-xl mt-2 font-medium border border-teal-200/60 dark:border-teal-800">
                      ⭐ <strong>Why it is famous:</strong> {item.whyFamous}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleReadAloud(`${item.name}. ${item.description}. Why it is famous: ${item.whyFamous || ''}`)}
                  className="pt-2 text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 inline-flex items-center gap-1 cursor-pointer border-t border-slate-100 dark:border-slate-800"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Listen to details
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== SECTION C: FAMOUS FESTIVALS ===================== */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold font-serif text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-amber-600" />
            <span>Famous Festivals Celebrated in {data.name}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Joyous community harvests, spiritual celebrations, and traditional rituals
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.festivals.map((fest, idx) => (
            <div 
              key={idx}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img src={fest.image} alt={fest.name} className="w-full h-full object-cover" />
                </div>
                
                <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
                  🗓️ When Celebrated: {fest.seasonOrMonth}
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white font-serif">
                  {fest.name}
                </h3>
                
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {fest.description}
                </p>

                {fest.culturalSignificance && (
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <strong>Cultural Significance:</strong> {fest.culturalSignificance}
                  </p>
                )}

                {fest.activities && (
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <strong>Traditional Activities:</strong> {fest.activities}
                  </p>
                )}
              </div>

              <button
                onClick={() => handleReadAloud(`${fest.name}. Celebrated around ${fest.seasonOrMonth}. ${fest.description}. Cultural significance: ${fest.culturalSignificance || ''}`)}
                className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 inline-flex items-center gap-1 cursor-pointer pt-3 border-t border-slate-100 dark:border-slate-800"
              >
                <Volume2 className="w-3.5 h-3.5" /> Listen to festival lore
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== SECTION D: CULTURAL HERITAGE ===================== */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft space-y-6">
        <div>
          <h2 className="text-2xl font-bold font-serif text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-teal-600" />
            <span>Cultural Heritage & Living Traditions</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Traditional clothing, classical & folk dances, music, food, and handicrafts
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
              🧵 Traditional Clothing
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {data.culture.clothing}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
              💃 Folk & Classical Dances
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {data.culture.dance}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
              🎺 Traditional Music & Instruments
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {data.culture.music}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
              🍲 Traditional Food & Flavors
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {data.culture.food}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
              🧺 Indigenous Handicrafts
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {data.culture.handicrafts}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
              🤝 Local Customs & Hospitality
            </span>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {data.culture.customs || data.culture.celebrations || 'Deep respect for nature and elder wisdom in daily life.'}
            </p>
          </div>
        </div>
      </section>

      {/* ===================== SECTION E: IMAGE GALLERY ===================== */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold font-serif text-slate-900 dark:text-white flex items-center gap-2">
            <Camera className="w-6 h-6 text-teal-600" />
            <span>Image Gallery of {data.name}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Photographs capturing famous landmarks, festivals, clothing, and natural beauty
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {data.gallery.map((img, idx) => (
            <div 
              key={idx}
              onClick={() => setActiveGalleryModal(img)}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-soft overflow-hidden cursor-pointer group hover:shadow-card hover:-translate-y-1 transition-all"
            >
              <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <img 
                  src={img.image} 
                  alt={img.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                />
              </div>
              <div className="p-4 space-y-1">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                  {img.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {img.caption}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      {activeGalleryModal && (
        <div 
          onClick={() => setActiveGalleryModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in cursor-pointer"
        >
          <div 
            onClick={e => e.stopPropagation()}
            className="max-w-2xl w-full bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="relative aspect-[16/10] bg-black">
              <img src={activeGalleryModal.image} alt={activeGalleryModal.title} className="w-full h-full object-contain" />
              <button
                onClick={() => setActiveGalleryModal(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-2">
              <h3 className="text-xl font-bold font-serif text-slate-900 dark:text-white">
                {activeGalleryModal.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {activeGalleryModal.caption}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <BackButton fallbackPath="/patient" fallbackTo="/patient" label={t.heritage?.backToDashboard || 'Back to Northeast Heritage'} />
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
        >
          ↑ Back to top
        </button>
      </div>

    </div>
  );
};
