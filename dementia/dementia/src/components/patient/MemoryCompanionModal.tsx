import React, { useState } from 'react';
import { 
  X, 
  Heart, 
  Volume2, 
  MapPin, 
  Calendar, 
  Users, 
  Sparkles,
  Search
} from 'lucide-react';
import { MemoryItem } from '../../types/database';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../lib/audio/soundEffects';
import { formatTextForLanguage } from '../../lib/i18n/formatters';

interface MemoryCompanionModalProps {
  memories: MemoryItem[];
  patientName: string;
  onClose: () => void;
}

export const MemoryCompanionModal: React.FC<MemoryCompanionModalProps> = ({
  memories,
  patientName,
  onClose,
}) => {
  const { t, speak, highContrast, language } = useAccessibility();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(memories[0] || null);

  const filtered = memories.filter(m => {
    if (activeCategory === 'all') return true;
    return m.item_type === activeCategory;
  });

  const handleSelectMemory = (mem: MemoryItem) => {
    soundEffects.playTap();
    setSelectedMemory(mem);
    speak(`${mem.title}. ${mem.relationship ? mem.relationship + '.' : ''} ${mem.description || ''}`);
  };

  const getMemoryEmoji = (type: string) => {
    switch (type) {
      case 'person': return '👨‍👩‍👧‍👦';
      case 'place': return '🏡';
      case 'event': return '🎉';
      case 'tradition': return '🥁';
      default: return '📸';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className={`max-w-4xl w-full max-h-[90vh] flex flex-col rounded-3xl shadow-elderly border overflow-hidden ${
        highContrast ? 'bg-white border-4 border-black text-black' : 'bg-white border-teal-100 text-slate-800'
      }`}>
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-teal-50/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-soft">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold font-serif text-teal-950">
                {t.patient.myMemories}
              </h2>
              <p className="text-sm text-teal-800/80 font-medium">
                Cherished family, loved ones, and places for {patientName}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-3 rounded-2xl hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            aria-label="Close Memories"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: language === 'en' ? 'All Memories' : 'All Memories (সকলো)' },
              { id: 'person', label: language === 'en' ? 'Family & Loved Ones' : 'Family & Loved Ones (পৰিয়াল)' },
              { id: 'place', label: language === 'en' ? 'Homes & Heritage' : 'Homes & Heritage (চিনাকি ঠাই)' },
              { id: 'tradition', label: language === 'en' ? 'Traditions & Joy' : 'Traditions & Joy (উৎসৱ আৰু গীত)' },
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-teal-600 text-white shadow-soft'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid of Memory Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(mem => {
              const isSelected = selectedMemory?.id === mem.id;

              return (
                <div
                  key={mem.id}
                  onClick={() => handleSelectMemory(mem)}
                  className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex gap-4 ${
                    isSelected
                      ? 'bg-teal-50/80 border-teal-500 shadow-card ring-2 ring-teal-400'
                      : 'bg-white hover:bg-slate-50 border-slate-200 shadow-soft'
                  }`}
                >
                  <div className="w-20 h-20 rounded-2xl bg-teal-100/70 border border-teal-200 flex items-center justify-center text-4xl flex-shrink-0 shadow-inner">
                    {getMemoryEmoji(mem.item_type)}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-lg text-slate-900 leading-tight">
                        {formatTextForLanguage(mem.title, language)}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const title = formatTextForLanguage(mem.title, language);
                          const rel = formatTextForLanguage(mem.relationship, language);
                          speak(`${title}. ${rel ? rel + '.' : ''} ${mem.description}`);
                        }}
                        className="p-1.5 rounded-lg text-teal-700 hover:bg-teal-100 transition-colors"
                        title="Read aloud"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    {mem.relationship && (
                      <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                        {formatTextForLanguage(mem.relationship, language)}
                      </div>
                    )}

                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed pt-1">
                      {mem.description}
                    </p>

                    {mem.event_date && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 pt-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{mem.event_date}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Spotlight Card */}
          {selectedMemory && (
            <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-50 to-amber-50/50 border border-teal-200/80 mt-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-teal-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                    Memory Spotlight
                  </span>
                </div>
                <button
                  onClick={() => speak(`${selectedMemory.title}. ${selectedMemory.description}`)}
                  className="flex items-center gap-1 px-3 py-1 rounded-xl bg-teal-600 text-white text-xs font-bold shadow-soft hover:bg-teal-700 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Read Story
                </button>
              </div>

              <h4 className="text-xl font-bold text-slate-900 font-serif">
                {formatTextForLanguage(selectedMemory.title, language)}
              </h4>
              <p className="text-base text-slate-700 leading-relaxed mt-2 font-medium">
                "{formatTextForLanguage(selectedMemory.description, language)}"
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-sm hover:bg-slate-900 transition-colors cursor-pointer"
          >
            Close Album
          </button>
        </div>

      </div>
    </div>
  );
};
