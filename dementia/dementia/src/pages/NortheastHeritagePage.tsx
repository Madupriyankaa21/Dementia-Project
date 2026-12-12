import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Search, MapPin, Sparkles, ArrowRight, BookOpen, Heart } from 'lucide-react';
import { NORTHEAST_STATES_LIST, StateHeritageInfo } from '../lib/heritage/northeastHeritageData';
import { BackButton } from '../components/common/BackButton';
import { useAuth } from '../context/AuthContext';

export const NortheastHeritagePage: React.FC = () => {
  const { role } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStates = NORTHEAST_STATES_LIST.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.language.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.nativeName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <BackButton fallbackTo={role === 'caregiver' ? '/caregiver' : '/patient'} label="Back" />
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center shadow-soft">
                <Compass className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-serif">
                Explore Northeast Heritage
              </h1>
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 md:ml-12 max-w-2xl">
            All eight Northeast Indian states: cherished landmarks, folk festivals, vibrant cultural traditions, and nostalgic memories.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search state or language..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 shadow-xs"
          />
        </div>
      </div>

      {/* Grid of 8 States */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-8">
        {filteredStates.map((state: StateHeritageInfo) => (
          <div
            key={state.id}
            className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-card hover:shadow-elevated transition-all flex flex-col"
          >
            {/* Image Container with Fallback */}
            <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img
                src={state.cardImage || state.bannerImage}
                alt={state.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              
              {/* Language Tag */}
              <div className="absolute top-3 left-3">
                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-white/90 dark:bg-slate-900/90 text-teal-800 dark:text-teal-300 shadow-soft backdrop-blur-xs">
                  {state.language}
                </span>
              </div>

              {/* State Name overlay */}
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <h3 className="font-extrabold text-xl leading-tight font-serif">
                  {state.name}
                </h3>
                <p className="text-xs text-slate-200 font-medium truncate">
                  {state.nativeName}
                </p>
              </div>
            </div>

            {/* Description & Attractions Preview */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-3 mb-4">
                  {state.shortDescription}
                </p>

                <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">
                      {state.attractions?.map(a => a.name).slice(0, 2).join(', ') || 'Iconic Monuments'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                    <span className="truncate">
                      {state.festivals?.map(f => f.name).slice(0, 2).join(', ') || 'Cherished Festivals'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Functional Explore Button */}
              <Link
                to={`/heritage/${state.id}`}
                className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center gap-2 shadow-soft transition-colors cursor-pointer group-hover:bg-teal-700"
              >
                <span>Explore {state.name}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
