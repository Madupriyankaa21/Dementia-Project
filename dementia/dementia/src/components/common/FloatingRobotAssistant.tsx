import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Brain, 
  Compass, 
  RotateCcw, 
  HelpCircle,
  ChevronDown,
  ShieldCheck,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { RobotAssistantEngine, AssistantRole, AssistantResponse } from '../../lib/ai/robotAssistantEngine';
import { soundEffects } from '../../lib/audio/soundEffects';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  category?: string;
  timestamp: string;
}

// Custom Eilik-Style Friendly Robot Vector Illustration
export const EilikRobotAvatar: React.FC<{ size?: number; isFloating?: boolean; isChatOpen?: boolean }> = ({ 
  size = 64, 
  isFloating = true,
  isChatOpen = false 
}) => {
  return (
    <div 
      className={`relative select-none flex items-center justify-center transition-transform ${isFloating ? 'hover:scale-105' : ''}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full drop-shadow-lg"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Antenna */}
        <path d="M 50 20 L 50 10" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
        <circle cx="50" cy="8" r="5" fill="#06B6D4" className="animate-pulse" />

        {/* Head Shell (Glossy Rounded White) */}
        <rect x="20" y="18" width="60" height="46" rx="23" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />
        <path d="M 28 24 Q 50 20 72 24" stroke="#F1F5F9" strokeWidth="3" strokeLinecap="round" opacity="0.8" />

        {/* Ears / Side Accents (Teal / Cyan Soft Pads) */}
        <rect x="14" y="32" width="7" height="18" rx="3.5" fill="#0D9488" />
        <rect x="79" y="32" width="7" height="18" rx="3.5" fill="#0D9488" />

        {/* Dark OLED Visor Screen */}
        <rect x="27" y="27" width="46" height="28" rx="14" fill="#0F172A" />

        {/* Expressive Glowing Cyan Happy Eyes (^ ^) */}
        {isChatOpen ? (
          // Alert / Attentive Wide Eyes
          <>
            <circle cx="40" cy="40" r="4.5" fill="#22D3EE" />
            <circle cx="60" cy="40" r="4.5" fill="#22D3EE" />
            <circle cx="41.5" cy="38.5" r="1.5" fill="#FFFFFF" />
            <circle cx="61.5" cy="38.5" r="1.5" fill="#FFFFFF" />
          </>
        ) : (
          // Sweet Curved Happy Smiling Eyes (^ ^)
          <>
            <path d="M 36 41 Q 40 35 44 41" stroke="#22D3EE" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 56 41 Q 60 35 64 41" stroke="#22D3EE" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}

        {/* Cute Pink Blush Marks */}
        <ellipse cx="32" cy="45" rx="2.5" ry="1.5" fill="#F472B6" opacity="0.75" />
        <ellipse cx="68" cy="45" rx="2.5" ry="1.5" fill="#F472B6" opacity="0.75" />

        {/* Body (Rounded Glossy Pod) */}
        <rect x="28" y="62" width="44" height="32" rx="16" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="3" />
        {/* Soft Belly Badge / Power Heart */}
        <circle cx="50" cy="76" r="5" fill="#0D9488" opacity="0.85" />
        <path d="M 48 76 L 50 78 L 53 74" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Little Cute Side Arms */}
        <rect x="22" y="68" width="6" height="14" rx="3" fill="#E2E8F0" />
        <rect x="72" y="68" width="6" height="14" rx="3" fill="#E2E8F0" />
      </svg>
    </div>
  );
};

export const FloatingRobotAssistant: React.FC = () => {
  const { currentUser, role } = useAuth();
  const { speak, language, highContrast } = useAccessibility();

  // Keep assistant visible across authenticated application pages
  if (!currentUser) return null;

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputVal, setInputVal] = useState<string>('');
  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState<boolean>(true);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const assistantRole: AssistantRole = role === 'caregiver' ? 'caregiver' : 'patient';

  // Initialize initial greeting based on user role
  useEffect(() => {
    const initialGreeting = assistantRole === 'caregiver'
      ? {
          id: 'msg-init',
          sender: 'assistant' as const,
          text: `👋 Hello Doctor / Caregiver! I am your CogniCare Portal Assistant. I can assist you with application navigation, scheduling reminders, adding 3-hint memory cards, or generating clinical PDF reports.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      : {
          id: 'msg-init',
          sender: 'assistant' as const,
          text: `🌸 Hello! I am your CogniCare Assistant robot. I am here to guide you through our 4 cognitive memory games and share rich cultural stories and festivals from all eight Northeast states! How may I assist you today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

    const initialPrompts = assistantRole === 'caregiver'
      ? [
          'How to schedule a daily routine reminder?',
          'How to add family memory cards with 3 hints?',
          'How to download patient clinical PDF reports?',
          'DPDP Act 2023 data compliance info'
        ]
      : [
          'How to play Picture Matching?',
          'Explain Sequence Recall rules',
          'Tell me about Assam & Bihu',
          'Tell me about Hornbill Festival in Nagaland',
          'Explore Northeast Heritage'
        ];

    setMessages([initialGreeting]);
    setSuggestedPrompts(initialPrompts);
  }, [assistantRole]);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputVal).trim();
    if (!text) return;

    soundEffects.playTap();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const assistantRes = RobotAssistantEngine.processQuery(text, assistantRole, language);

    const botMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: 'assistant',
      text: assistantRes.text,
      category: assistantRes.category,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg, botMsg]);
    setInputVal('');

    if (assistantRes.suggestedPrompts && assistantRes.suggestedPrompts.length > 0) {
      setSuggestedPrompts(assistantRes.suggestedPrompts);
    }

    if (isSpeakingEnabled) {
      speak(assistantRes.text);
    }
  };

  const handleReadMessage = (text: string) => {
    speak(text);
  };

  const handleResetChat = () => {
    const initialText = assistantRole === 'caregiver'
      ? `👋 Caregiver Portal Assistant reset. Ask me about scheduling reminders, adding 3-hint memories, or generating PDF reports!`
      : `🌸 Chat reset! Ask me how to play any cognitive game or explore the heritage of our eight Northeast states.`;

    setMessages([{
      id: `msg-${Date.now()}`,
      sender: 'assistant',
      text: initialText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
  };

  return (
    <>
      {/* ===================== FLOATING ROBOT TRIGGER ===================== */}
      {/* Kept at bottom-right corner, visible across pages, above content without blocking main controls */}
      <div 
        id="floating-robot-container"
        className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none"
      >
        {/* Hover / Status Callout Pill when closed */}
        {!isOpen && (
          <div 
            onClick={() => setIsOpen(true)}
            className="pointer-events-auto mb-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold shadow-card border border-teal-200 dark:border-teal-700 cursor-pointer flex items-center gap-2 hover:bg-teal-50 dark:hover:bg-slate-750 transition-all animate-bounce"
            title="Open AI Robot Assistant"
          >
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
            <span>Ask CogniCare Robot</span>
          </div>
        )}

        {/* Eilik Avatar Button with subtle floating animation */}
        <button
          onClick={() => {
            soundEffects.playTap();
            setIsOpen(!isOpen);
          }}
          aria-label={isOpen ? 'Close AI Robot Assistant' : 'Open AI Robot Assistant'}
          className="pointer-events-auto p-2 rounded-3xl bg-white/95 dark:bg-slate-800/95 border-2 border-teal-500/80 shadow-2xl hover:shadow-teal-500/20 hover:border-teal-400 transition-all cursor-pointer focus:outline-none focus:ring-4 focus:ring-teal-400/40 relative group"
        >
          {/* Subtle floating bobbing style */}
          <div className="transform transition-transform group-hover:-translate-y-1">
            <EilikRobotAvatar size={62} isFloating={!isOpen} isChatOpen={isOpen} />
          </div>

          {/* Active status indicator badge */}
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-teal-500 border-2 border-white dark:border-slate-800 rounded-full flex items-center justify-center">
            <span className="w-1.5 h-1.5 bg-white rounded-full" />
          </span>
        </button>
      </div>

      {/* ===================== CONVERSATION PANEL ===================== */}
      {isOpen && (
        <div 
          id="robot-chat-panel"
          className="fixed bottom-24 right-6 z-50 w-[92vw] sm:w-[410px] max-h-[82vh] h-[580px] bg-white dark:bg-slate-900 rounded-4xl shadow-2xl border-2 border-teal-500/40 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 text-slate-800 dark:text-slate-100"
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 text-white flex items-center justify-between border-b border-teal-600/40 shadow-sm shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 p-1 flex items-center justify-center border border-white/20">
                <EilikRobotAvatar size={34} isFloating={false} isChatOpen={true} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm font-serif">CogniCare Assistant</h3>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-teal-400/20 text-teal-200 border border-teal-400/30">
                    {assistantRole === 'caregiver' ? 'Caregiver Help' : 'Game & Culture'}
                  </span>
                </div>
                <p className="text-[11px] text-teal-200/90 font-medium">
                  {assistantRole === 'caregiver' ? 'Portal Guidance & Help' : 'Game Rules & Northeast Folklore'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Voice Read Aloud Toggle */}
              <button
                onClick={() => setIsSpeakingEnabled(!isSpeakingEnabled)}
                title={isSpeakingEnabled ? 'Mute voice read aloud' : 'Enable voice read aloud'}
                className={`p-2 rounded-xl transition-colors ${
                  isSpeakingEnabled ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/10'
                }`}
              >
                {isSpeakingEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {/* Reset Conversation */}
              <button
                onClick={handleResetChat}
                title="Restart conversation"
                className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize assistant"
                className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Informational Notice Banner */}
          <div className="px-4 py-2 bg-teal-50 dark:bg-slate-800/80 border-b border-teal-100 dark:border-slate-800 text-[11px] text-teal-900 dark:text-teal-200 font-medium flex items-center justify-between shrink-0">
            <span>
              {assistantRole === 'caregiver' 
                ? '🔒 Caregiver Mode: Portal guidance & reminders' 
                : '🌸 Patient Mode: 4 cognitive games & 8 Northeast states'}
            </span>
            <span className="text-teal-600 dark:text-teal-400 font-bold">Online</span>
          </div>

          {/* Message Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/50 dark:bg-slate-950/40">
            {messages.map(msg => (
              <div 
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div 
                  className={`max-w-[85%] rounded-3xl p-3.5 text-sm sm:text-base leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-teal-700 text-white rounded-br-none shadow-soft'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-none shadow-soft'
                  }`}
                >
                  <p className="whitespace-pre-line font-medium">{msg.text}</p>
                </div>

                <div className="flex items-center gap-2 mt-1 px-1 text-[11px] text-slate-400">
                  <span>{msg.timestamp}</span>
                  {msg.sender === 'assistant' && (
                    <button
                      onClick={() => handleReadMessage(msg.text)}
                      className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors inline-flex items-center gap-1"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3 h-3" /> Read
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Suggested Quick Question Chips */}
          {suggestedPrompts.length > 0 && (
            <div className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 overflow-x-auto whitespace-nowrap space-x-1.5 shrink-0">
              {suggestedPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-teal-50 dark:bg-slate-800 text-teal-800 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-slate-700 transition-colors border border-teal-200 dark:border-slate-700 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input Box */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                placeholder={
                  assistantRole === 'caregiver'
                    ? 'Ask about scheduling, 3-hint memories, or PDF...'
                    : 'Ask about games or Northeast culture...'
                }
                className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm sm:text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium"
              />
              <button
                type="submit"
                disabled={!inputVal.trim()}
                className="p-3 rounded-2xl bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white font-bold transition-colors cursor-pointer shadow-soft shrink-0"
                aria-label="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
