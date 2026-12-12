import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  Volume2, 
  Filter, 
  MapPin, 
  ShieldCheck, 
  Heart,
  Share2
} from 'lucide-react';
import { CulturalContent } from '../types/database';
import { repo } from '../lib/db/repository';
import { useAccessibility } from '../context/AccessibilityContext';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';

export const CulturalLibraryPage: React.FC = () => {
  const { speak, highContrast } = useAccessibility();
  const [contentList, setContentList] = useState<CulturalContent[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeStory, setActiveStory] = useState<CulturalContent | null>(null);

  useEffect(() => {
    const loadContent = async () => {
      const data = await repo.getCulturalContent(
        selectedRegion === 'All' ? undefined : selectedRegion,
        selectedCategory === 'All' ? undefined : selectedCategory
      );
      setContentList(data);
      if (data.length > 0 && !activeStory) {
        setActiveStory(data[0]);
      }
    };
    loadContent();
  }, [selectedRegion, selectedCategory]);

  const handleReadStory = (item: CulturalContent) => {
    setActiveStory(item);
    speak(`${item.title}. Region: ${item.region}. ${item.description}`);
  };

  const getCategoryEmoji = (category: string) => {
    switch (category) {
      case 'festival': return '🎉';
      case 'heritage': return '🏛️';
      case 'nature': return '🏞️';
      case 'music': return '🎺';
      case 'handicraft': return '🧵';
      default: return '✨';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/patient" label="Back to Dashboard" />
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
          CogniCare Cultural Archives
        </span>
      </div>

      {/* Header Banner */}
      <div className="p-8 sm:p-10 rounded-4xl bg-gradient-to-r from-amber-600 via-amber-700 to-teal-800 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6 dark:border dark:border-slate-800">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-sm border border-white/20 text-amber-100">
              Northeast Cultural Heritage Archives
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight leading-tight">
            Cultural Treasures of Northeast India
          </h1>
          <p className="text-sm sm:text-lg text-amber-100 font-light leading-relaxed">
            Familiar folk music, sacred rivers, community festivals, and living traditions that spark fond memories.
          </p>
        </div>

        <div className="w-16 h-16 rounded-3xl bg-white/10 flex items-center justify-center text-4xl shadow-inner border border-white/20">
          🎺
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-soft flex flex-wrap items-center justify-between gap-4">
        
        {/* Region Filter */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <span className="text-xs font-bold text-slate-500 uppercase mr-1">Region:</span>
          {['All', 'Assam', 'Meghalaya', 'Manipur', 'Mizoram'].map(region => (
            <button
              key={region}
              onClick={() => setSelectedRegion(region)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex-shrink-0 ${
                selectedRegion === region
                  ? 'bg-amber-600 text-white shadow-soft'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {region}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <span className="text-xs font-bold text-slate-500 uppercase mr-1">Topic:</span>
          {['All', 'festival', 'nature', 'handicraft', 'heritage'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer flex-shrink-0 ${
                selectedCategory === cat
                  ? 'bg-teal-600 text-white shadow-soft'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* Active Story Spotlight */}
      {activeStory && (
        <div className={`p-8 rounded-3xl border shadow-card flex flex-col md:flex-row items-center gap-8 ${
          highContrast ? 'bg-white border-4 border-black' : 'bg-gradient-to-r from-amber-50/60 to-teal-50/40 border-amber-200/80'
        }`}>
          <div className="w-28 h-28 rounded-3xl bg-white border border-amber-200 flex items-center justify-center text-6xl shadow-soft flex-shrink-0">
            {getCategoryEmoji(activeStory.category)}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-200 text-amber-900">
                {activeStory.region}
              </span>
              <span className="text-xs font-bold text-slate-500 capitalize">
                {activeStory.category}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif">
              {activeStory.title}
            </h2>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-medium">
              "{activeStory.description}"
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs text-slate-500">
              <span>Source: {activeStory.source_attribution}</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" /> Culturally Verified
              </span>
            </div>
          </div>
          <div className="flex-shrink-0">
            <AccessibleButton
              variant="accent"
              size="lg"
              onClick={() => handleReadStory(activeStory)}
              icon={<Volume2 className="w-5 h-5" />}
            >
              Listen Aloud
            </AccessibleButton>
          </div>
        </div>
      )}

      {/* Grid of Cultural Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contentList.map(item => (
          <div
            key={item.id}
            onClick={() => handleReadStory(item)}
            className="p-6 rounded-3xl bg-white border border-slate-200 shadow-soft hover:shadow-card hover:border-amber-400 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <span className="text-4xl">{getCategoryEmoji(item.category)}</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                  {item.region}
                </span>
              </div>
              <h3 className="font-extrabold text-lg text-slate-900 group-hover:text-amber-800 transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                {item.description}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-700">
              <span>Listen & Reminisce</span>
              <Volume2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
