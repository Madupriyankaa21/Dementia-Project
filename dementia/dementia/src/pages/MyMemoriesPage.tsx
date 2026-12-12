import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Volume2, 
  Sparkles, 
  HelpCircle, 
  Eye, 
  ArrowRight, 
  Shuffle, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Upload, 
  Clock, 
  Camera, 
  User, 
  Smile, 
  ShieldCheck, 
  ChevronRight,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Award,
  Activity,
  Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { repo } from '../lib/db/repository';
import { PersonalMemory, MemoryHistoryRecord, MemoryInteractionRecord } from '../types/database';
import { AccessibleButton } from '../components/common/AccessibleButton';
import { BackButton } from '../components/common/BackButton';
import { soundEffects } from '../lib/audio/soundEffects';

export const MyMemoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, registeredPatient, activePatientId, role } = useAuth();
  const { highContrast, speak, language } = useAccessibility();

  const [activeTab, setActiveTab] = useState<'journey' | 'gallery' | 'manage' | 'telemetry'>('journey');
  const [memories, setMemories] = useState<PersonalMemory[]>([]);
  const [history, setHistory] = useState<MemoryHistoryRecord[]>([]);
  const [interactions, setInteractions] = useState<MemoryInteractionRecord[]>([]);

  // Interactive 5-Stage Progressive Hint State
  const [currentMemory, setCurrentMemory] = useState<PersonalMemory | null>(null);
  const [hintStage, setHintStage] = useState<number>(1); // 1 = Stage 1, 2 = Stage 2 (Hint 1), 3 = Stage 3 (Hint 2), 4 = Stage 4 (Hint 3), 5 = Stage 5 (Reveal)
  const [isAnswering, setIsAnswering] = useState<boolean>(false);
  const [answerInput, setAnswerInput] = useState<string>('');
  const [answerFeedback, setAnswerFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState<boolean>(false);
  const [hintsViewedCount, setHintsViewedCount] = useState<number>(0);
  const [lastViewedId, setLastViewedId] = useState<string | null>(null);

  // Caregiver Management & CRUD modal state
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [formName, setFormName] = useState<string>('');
  const [formRelationship, setFormRelationship] = useState<string>('Daughter');
  const [formStory, setFormStory] = useState<string>('');
  const [formHint1, setFormHint1] = useState<string>('');
  const [formHint2, setFormHint2] = useState<string>('');
  const [formHint3, setFormHint3] = useState<string>('');
  const [formAdditionalHint, setFormAdditionalHint] = useState<string>('');
  const [formImage, setFormImage] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const patientName = registeredPatient?.full_name || currentUser?.display_name || 'Elder Patient';
  const patientId = registeredPatient?.patient_id || activePatientId || 'PID-2026-001';

  const loadMemories = async () => {
    const list = await repo.getPersonalMemories(patientId);
    setMemories(list);
    const hist = await repo.getMemoryHistory(patientId);
    setHistory(hist);
    const logs = await repo.getMemoryInteractions(patientId);
    setInteractions(logs);

    if (list.length > 0 && !currentMemory) {
      setCurrentMemory(list[0]);
      resetJourneyState(list[0]);
    }
  };

  useEffect(() => {
    loadMemories();
  }, [patientId]);

  const resetJourneyState = (mem: PersonalMemory) => {
    setHintStage(1);
    setIsAnswering(false);
    setAnswerInput('');
    setAnswerFeedback(null);
    setAnsweredCorrectly(false);
    setHintsViewedCount(0);
  };

  // Pick next memory randomly without immediate duplicate
  const handleNextMemory = async () => {
    soundEffects.playTap();
    if (memories.length === 0) return;

    let candidate = currentMemory;
    if (memories.length > 1) {
      const filtered = memories.filter(m => m.memory_id !== currentMemory?.memory_id);
      const randomIdx = Math.floor(Math.random() * filtered.length);
      candidate = filtered[randomIdx];
    } else {
      candidate = memories[0];
    }

    if (candidate) {
      setCurrentMemory(candidate);
      resetJourneyState(candidate);
      setLastViewedId(candidate.memory_id);
      await repo.recordMemoryView(patientId, candidate.memory_id);
      const hist = await repo.getMemoryHistory(patientId);
      setHistory(hist);
    }
  };

  const handleSelectMemoryFromGallery = (mem: PersonalMemory) => {
    soundEffects.playTap();
    setCurrentMemory(mem);
    resetJourneyState(mem);
    setActiveTab('journey');
  };

  // Progressive Stage Transitions
  const handleStageOption = async (option: 'remember' | 'unsure' | 'hint' | 'dont_remember' | 'show_answer') => {
    soundEffects.playTap();
    if (!currentMemory) return;

    if (option === 'remember') {
      setIsAnswering(true);
      setAnswerFeedback(null);
      speak('Who do you think this person is? Take your time.');
      return;
    }

    if (option === 'show_answer') {
      await handleRevealAnswer(false);
      return;
    }

    if (option === 'hint' || option === 'unsure' || option === 'dont_remember') {
      setIsAnswering(false);
      setAnswerFeedback(null);

      if (hintStage === 1) {
        // Move to Stage 2: First Caregiver Hint
        setHintStage(2);
        setHintsViewedCount(1);
        speak(`Here is a hint from your family: ${currentMemory.hint_1}`);
        await repo.logMemoryInteraction({
          patient_id: patientId,
          memory_id: currentMemory.memory_id,
          question_stage: 2,
          patient_answer: option === 'dont_remember' ? "I don't remember" : "Requested hint 1",
          hints_viewed: 1,
          answer_revealed: false,
        });
      } else if (hintStage === 2) {
        // Move to Stage 3: Second Caregiver Hint
        setHintStage(3);
        setHintsViewedCount(2);
        speak(`Second hint: ${currentMemory.hint_2}`);
        await repo.logMemoryInteraction({
          patient_id: patientId,
          memory_id: currentMemory.memory_id,
          question_stage: 3,
          patient_answer: "Requested hint 2",
          hints_viewed: 2,
          answer_revealed: false,
        });
      } else if (hintStage === 3) {
        // Move to Stage 4: Third Caregiver Hint
        setHintStage(4);
        setHintsViewedCount(3);
        speak(`Final hint: ${currentMemory.hint_3}`);
        await repo.logMemoryInteraction({
          patient_id: patientId,
          memory_id: currentMemory.memory_id,
          question_stage: 4,
          patient_answer: "Requested hint 3",
          hints_viewed: 3,
          answer_revealed: false,
        });
      } else if (hintStage === 4) {
        // If they complete hints without remembering, gently reveal the answer
        await handleRevealAnswer(false);
      }
    }
  };

  // Submit and verify patient answer
  const handleSubmitAnswer = async (providedText?: string) => {
    const textToVerify = (providedText !== undefined ? providedText : answerInput).trim();
    if (!textToVerify || !currentMemory) return;

    const verification = repo.verifyPatientMemoryAnswer(textToVerify, currentMemory);
    const correctRelationship = currentMemory.relationship.split('(')[0].trim();

    // Record identification attempt in SQLite / repository
    await repo.recordMemoryIdentificationAttempt({
      patient_id: patientId,
      memory_id: currentMemory.memory_id,
      question: "Who is this person?",
      selected_answer: textToVerify,
      correct_answer: correctRelationship,
      is_correct: verification.is_correct,
    });

    if (verification.is_correct) {
      soundEffects.playSuccess();
      soundEffects.playFanfare();
      setAnsweredCorrectly(true);
      setAnswerFeedback({ 
        isCorrect: true, 
        message: `Wonderful! That's right! This is ${currentMemory.person_name}, your ${currentMemory.relationship}.` 
      });
      speak(`Wonderful! That's right! This is ${currentMemory.person_name}, your ${currentMemory.relationship}.`);

      await repo.logMemoryInteraction({
        patient_id: patientId,
        memory_id: currentMemory.memory_id,
        question_stage: hintStage,
        patient_answer: textToVerify,
        hints_viewed: hintsViewedCount,
        answer_revealed: true,
      });

      // Transition to Stage 5 with celebration
      setHintStage(5);
      const logs = await repo.getMemoryInteractions(patientId);
      setInteractions(logs);
    } else {
      soundEffects.playTap();
      // Gentle, supportive message without harsh red error (Requirement 5)
      const gentleMessage = "That’s okay! Let’s learn together. Here is a little hint.";
      setAnswerFeedback({ isCorrect: false, message: gentleMessage });
      speak(gentleMessage);

      // Advance to hint stage 2 if currently at stage 1 so they can see the first caregiver hint
      if (hintStage === 1) {
        setHintStage(2);
        setHintsViewedCount(1);
      }

      await repo.logMemoryInteraction({
        patient_id: patientId,
        memory_id: currentMemory.memory_id,
        question_stage: hintStage,
        patient_answer: textToVerify,
        hints_viewed: hintsViewedCount + 1,
        answer_revealed: false,
      });

      const logs = await repo.getMemoryInteractions(patientId);
      setInteractions(logs);
    }
  };

  const handleRevealAnswer = async (fromCorrectAnswer: boolean) => {
    soundEffects.playSuccess();
    setHintStage(5);
    setAnsweredCorrectly(fromCorrectAnswer);
    if (currentMemory) {
      const msg = `This is your ${currentMemory.relationship}, ${currentMemory.person_name}. Here is a special memory you shared together: ${currentMemory.personal_story}`;
      speak(msg);

      await repo.logMemoryInteraction({
        patient_id: patientId,
        memory_id: currentMemory.memory_id,
        question_stage: 5,
        patient_answer: fromCorrectAnswer ? "Correct Identification" : "Answer Revealed",
        hints_viewed: hintsViewedCount,
        answer_revealed: true,
      });

      const logs = await repo.getMemoryInteractions(patientId);
      setInteractions(logs);
    }
  };

  // Handle Photo File Upload as Base64 Data URL
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormImage(reader.result as string);
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenAddModal = () => {
    setEditingMemoryId(null);
    setFormName('');
    setFormRelationship('Daughter');
    setFormStory('');
    setFormHint1('');
    setFormHint2('');
    setFormHint3('');
    setFormAdditionalHint('');
    setFormImage('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80');
    setShowModal(true);
  };

  const handleOpenEditModal = (mem: PersonalMemory) => {
    setEditingMemoryId(mem.memory_id);
    setFormName(mem.person_name);
    setFormRelationship(mem.relationship);
    setFormStory(mem.personal_story);
    setFormHint1(mem.hint_1);
    setFormHint2(mem.hint_2);
    setFormHint3(mem.hint_3);
    setFormAdditionalHint(mem.additional_hints?.[0] || '');
    setFormImage(mem.image_path);
    setShowModal(true);
  };

  const handleSaveMemoryForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formStory.trim()) return;

    if (editingMemoryId) {
      await repo.updatePersonalMemory(editingMemoryId, {
        person_name: formName.trim(),
        relationship: formRelationship.trim(),
        personal_story: formStory.trim(),
        hint_1: formHint1.trim() || 'This person is someone very special in your family.',
        hint_2: formHint2.trim() || `They love spending time with you: ${formStory.slice(0, 40)}...`,
        hint_3: formHint3.trim() || `This is your ${formRelationship}, ${formName}.`,
        additional_hints: formAdditionalHint.trim() ? [formAdditionalHint.trim()] : [],
        image_path: formImage,
      });
    } else {
      await repo.createPersonalMemory({
        patient_id: patientId,
        person_name: formName.trim(),
        relationship: formRelationship.trim(),
        personal_story: formStory.trim(),
        hint_1: formHint1.trim() || 'This person is someone very special in your family.',
        hint_2: formHint2.trim() || `They love spending time with you: ${formStory.slice(0, 40)}...`,
        hint_3: formHint3.trim() || `This is your ${formRelationship}, ${formName}.`,
        additional_hints: formAdditionalHint.trim() ? [formAdditionalHint.trim()] : [],
        image_path: formImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
      });
    }

    setShowModal(false);
    await loadMemories();
  };

  const handleDeleteMemory = async (memoryId: string) => {
    if (window.confirm('Are you sure you want to remove this family memory record?')) {
      await repo.deletePersonalMemory(memoryId);
      await loadMemories();
    }
  };

  // Quick option chips for patient answering without keyboard typing
  const getSuggestedAnswerChips = () => {
    if (!currentMemory) return [];
    const chips: string[] = [currentMemory.person_name, currentMemory.relationship];
    // Add 2 other family names/relationships from other memories if available
    memories.forEach(m => {
      if (m.memory_id !== currentMemory.memory_id && chips.length < 5) {
        if (!chips.includes(m.person_name)) chips.push(m.person_name);
        if (!chips.includes(m.relationship)) chips.push(m.relationship);
      }
    });
    return chips.slice(0, 4);
  };

  // Structured 4 Multiple-Choice Options for "Who is this person?" (Requirement 3)
  const getMultipleChoiceOptions = () => {
    if (!currentMemory) return [];
    const correctRel = currentMemory.relationship.split('(')[0].trim();
    const candidateRels = [
      'Mother', 'Father', 'Daughter', 'Son', 'Grandson', 'Granddaughter',
      'Friend', 'Sister', 'Brother', 'Spouse', 'Relative'
    ];
    const distractors = candidateRels.filter(r => r.toLowerCase() !== correctRel.toLowerCase());
    // Pick 3 distractors
    const chosen = distractors.slice(0, 3);
    const options = [correctRel, ...chosen];
    // Sort alphabetically so options stay stable for this card
    return options.sort((a, b) => a.localeCompare(b));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackPath="/patient" label="Back to Dashboard" />
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200">
          CogniCare Interactive Memory Assistance
        </span>
      </div>

      {/* Top Banner */}
      <div className={`p-8 rounded-3xl border shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
        highContrast 
          ? 'bg-white border-4 border-black text-black' 
          : 'bg-gradient-to-r from-rose-700 via-rose-600 to-amber-700 text-white dark:border-slate-800'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm text-rose-100">
              Personalized Memory Assistance · Patient ID: {patientId}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif">
            My Memories (মোৰ চিনাকি স্মৃতি)
          </h1>
          <p className="text-sm sm:text-base text-rose-100 font-light max-w-2xl">
            Reminiscence album for <strong>{patientName}</strong>: Connect with beloved family photographs, progressive caregiver hints, and heartwarming stories at your own calm pace.
          </p>
        </div>

        <AccessibleButton
          variant="secondary"
          size="md"
          onClick={() => setActiveTab('manage')}
          icon={<Plus className="w-4 h-4" />}
          className="bg-white text-rose-900 hover:bg-rose-50"
        >
          Caregiver Photo Manager
        </AccessibleButton>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setActiveTab('journey')}
          className={`flex-1 min-w-[160px] py-3 rounded-xl font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'journey'
              ? 'bg-rose-600 text-white shadow-soft'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Interactive Memory Assistant
        </button>

        <button
          onClick={() => setActiveTab('gallery')}
          className={`flex-1 min-w-[160px] py-3 rounded-xl font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'gallery'
              ? 'bg-rose-600 text-white shadow-soft'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" />
          Family Photo Gallery ({memories.length})
        </button>

        <button
          onClick={() => setActiveTab('manage')}
          className={`flex-1 min-w-[160px] py-3 rounded-xl font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'manage'
              ? 'bg-rose-600 text-white shadow-soft'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <User className="w-4 h-4" />
          Caregiver Photo Manager
        </button>

        <button
          onClick={() => setActiveTab('telemetry')}
          className={`flex-1 min-w-[160px] py-3 rounded-xl font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'telemetry'
              ? 'bg-rose-600 text-white shadow-soft'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Activity className="w-4 h-4" />
          Interaction Logs ({interactions.length})
        </button>
      </div>

      {/* ===================== TAB 1: INTERACTIVE MEMORY ASSISTANT (5 STAGES) ===================== */}
      {activeTab === 'journey' && (
        <div className="space-y-6 animate-in fade-in">
          {currentMemory ? (
            <div className={`p-6 sm:p-10 rounded-4xl border shadow-card space-y-6 ${
              highContrast ? 'bg-white border-4 border-black text-black' : 'bg-white border-rose-100'
            }`}>
              
              {/* Photo & Interactive Conversation Flow */}
              <div className="flex flex-col md:flex-row items-center gap-8">
                
                {/* Family Photograph Display */}
                <div className="w-full md:w-1/2 aspect-square max-h-[400px] rounded-3xl overflow-hidden shadow-lg border-4 border-white bg-slate-100 relative group">
                  <img
                    src={currentMemory.image_path}
                    alt="Family photograph"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    Family Memory
                  </div>
                  {hintStage === 5 && (
                    <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-black/70 backdrop-blur-md text-white text-center">
                      <p className="font-extrabold text-base">{currentMemory.person_name}</p>
                      <p className="text-xs text-rose-200">{currentMemory.relationship}</p>
                    </div>
                  )}
                </div>

                {/* Right Interactive Prompt & Progressive Hints */}
                <div className="w-full md:w-1/2 space-y-5">
                  
                  {/* Stage Progress Header */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-900">
                        {hintStage === 1 && 'Stage 1 · Initial Question'}
                        {hintStage === 2 && 'Stage 2 · Caregiver Hint 1'}
                        {hintStage === 3 && 'Stage 3 · Caregiver Hint 2'}
                        {hintStage === 4 && 'Stage 4 · Caregiver Hint 3'}
                        {hintStage === 5 && (answeredCorrectly ? 'Stage 5 · Correctly Remembered!' : 'Stage 5 · Memory Revealed')}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif leading-tight">
                      {hintStage === 1 && 'Do you recognize this person?'}
                      {hintStage === 2 && 'Do you remember who this might be?'}
                      {hintStage === 3 && 'Can you remember which family member this person is?'}
                      {hintStage === 4 && 'Do you remember their name?'}
                      {hintStage === 5 && (
                        <span>
                          {answeredCorrectly ? '🎉 You remembered!' : 'This is ' + currentMemory.person_name}
                        </span>
                      )}
                    </h2>

                    {hintStage === 5 && (
                      <p className="text-sm font-bold text-rose-700">
                        Relationship: {currentMemory.relationship}
                      </p>
                    )}
                  </div>

                  {/* Stage Content Card & Exact Caregiver Hints */}
                  <div className="p-5 rounded-2xl bg-rose-50/70 border border-rose-200/90 space-y-3 min-h-[140px] flex flex-col justify-center">
                    
                    {/* Stage 1 Content */}
                    {hintStage === 1 && (
                      <div className="space-y-2">
                        <p className="text-base text-slate-700 leading-relaxed font-medium">
                          Take all the time you need. Look closely at their smile. You don't have to remember right away — we are right here with you.
                        </p>
                        <button
                          type="button"
                          onClick={() => speak('Do you recognize this person? Take all the time you need.')}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer pt-1"
                        >
                          <Volume2 className="w-4 h-4" /> Listen to question aloud
                        </button>
                      </div>
                    )}

                    {/* Stage 2 Content: Caregiver Hint 1 (Word-for-Word Exact) */}
                    {hintStage === 2 && (
                      <div className="space-y-2">
                        <div className="inline-block px-2.5 py-0.5 rounded-md bg-rose-200 text-rose-900 text-xs font-bold uppercase tracking-wider">
                          Caregiver Hint 1
                        </div>
                        <p className="text-lg text-slate-900 font-serif font-bold italic">
                          "{currentMemory.hint_1}"
                        </p>
                        <button
                          type="button"
                          onClick={() => speak(`Caregiver hint one: ${currentMemory.hint_1}`)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer pt-1"
                        >
                          <Volume2 className="w-4 h-4" /> Listen to hint aloud
                        </button>
                      </div>
                    )}

                    {/* Stage 3 Content: Caregiver Hint 2 (Word-for-Word Exact) */}
                    {hintStage === 3 && (
                      <div className="space-y-2">
                        <div className="inline-block px-2.5 py-0.5 rounded-md bg-rose-200 text-rose-900 text-xs font-bold uppercase tracking-wider">
                          Caregiver Hint 2
                        </div>
                        <p className="text-lg text-slate-900 font-serif font-bold italic">
                          "{currentMemory.hint_2}"
                        </p>
                        <button
                          type="button"
                          onClick={() => speak(`Caregiver hint two: ${currentMemory.hint_2}`)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer pt-1"
                        >
                          <Volume2 className="w-4 h-4" /> Listen to hint aloud
                        </button>
                      </div>
                    )}

                    {/* Stage 4 Content: Caregiver Hint 3 (Word-for-Word Exact) */}
                    {hintStage === 4 && (
                      <div className="space-y-2">
                        <div className="inline-block px-2.5 py-0.5 rounded-md bg-rose-200 text-rose-900 text-xs font-bold uppercase tracking-wider">
                          Caregiver Hint 3
                        </div>
                        <p className="text-lg text-slate-900 font-serif font-bold italic">
                          "{currentMemory.hint_3}"
                        </p>
                        <button
                          type="button"
                          onClick={() => speak(`Caregiver hint three: ${currentMemory.hint_3}`)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer pt-1"
                        >
                          <Volume2 className="w-4 h-4" /> Listen to hint aloud
                        </button>
                      </div>
                    )}

                    {/* Stage 5 Content: Reveal All Information & Personal Story */}
                    {hintStage === 5 && (
                      <div className="space-y-3">
                        <div className="p-3 rounded-xl bg-amber-100/80 border border-amber-200 text-amber-900 text-sm font-semibold">
                          💡 <strong>Supportive Note:</strong> That’s okay if you couldn’t remember. Let’s enjoy this lovely memory together.
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Meaningful Family Story:</p>
                          <p className="text-base text-slate-800 leading-relaxed font-medium">
                            "{currentMemory.personal_story}"
                          </p>
                        </div>

                        <div className="pt-2 border-t border-rose-200/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                          <div>
                            <span className="font-bold text-slate-800">Person Name:</span> {currentMemory.person_name}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800">Relationship:</span> {currentMemory.relationship}
                          </div>
                          <div className="col-span-full">
                            <span className="font-bold text-slate-800">Hint 1:</span> {currentMemory.hint_1}
                          </div>
                          <div className="col-span-full">
                            <span className="font-bold text-slate-800">Hint 2:</span> {currentMemory.hint_2}
                          </div>
                          <div className="col-span-full">
                            <span className="font-bold text-slate-800">Hint 3:</span> {currentMemory.hint_3}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speak(`This is ${currentMemory.person_name}, your ${currentMemory.relationship}. ${currentMemory.personal_story}`)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer pt-1"
                        >
                          <Volume2 className="w-4 h-4" /> Listen to full story aloud
                        </button>
                      </div>
                    )}

                  </div>

                  {/* Multiple-Choice Answer Options (Requirement 3 & 4) */}
                  {hintStage < 5 && (
                    <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border-2 border-rose-200/90 dark:border-slate-700 shadow-soft space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                            Question: Who is this person to you?
                          </span>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Select the relationship below or take a gentle guess:
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speak('Who is this person to you? Tap the matching relationship below.')}
                          className="text-xs font-bold text-rose-700 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Listen
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {getMultipleChoiceOptions().map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSubmitAnswer(opt)}
                            className="p-3.5 rounded-2xl border-2 border-rose-200 dark:border-slate-700 bg-rose-50/50 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 hover:border-rose-400 font-bold text-sm text-slate-900 dark:text-white transition-all shadow-xs cursor-pointer active:scale-95 text-center"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Feedback Banner for Patient Answers */}
                  {answerFeedback && (
                    <div className={`p-4 rounded-2xl border flex items-start gap-3 animate-in fade-in ${
                      answerFeedback.isCorrect 
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
                        : 'bg-amber-50 border-amber-300 text-amber-900'
                    }`}>
                      {answerFeedback.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 text-sm font-medium">
                        {answerFeedback.message}
                      </div>
                    </div>
                  )}

                  {/* Answering Sub-view: "Who do you think this person is?" */}
                  {isAnswering && hintStage < 5 && (
                    <div className="p-4 rounded-2xl bg-white border border-rose-200 shadow-sm space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-rose-800 uppercase tracking-wider">
                          Who do you think this person is?
                        </span>
                        <button
                          onClick={() => setIsAnswering(false)}
                          className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          Close
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={answerInput}
                          onChange={e => setAnswerInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleSubmitAnswer();
                          }}
                          placeholder="Type name or relationship (e.g. Priya or Daughter)..."
                          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-rose-500"
                        />
                        <AccessibleButton
                          variant="primary"
                          size="md"
                          onClick={() => handleSubmitAnswer()}
                          icon={<Send className="w-4 h-4" />}
                          className="bg-rose-600 hover:bg-rose-700"
                        >
                          Check
                        </AccessibleButton>
                      </div>

                      {/* Quick Choice Chips for Elderly Ease */}
                      <div className="space-y-1">
                        <span className="text-xs text-slate-500 font-medium">Or choose a quick suggestion:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {getSuggestedAnswerChips().map((chip, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setAnswerInput(chip);
                                handleSubmitAnswer(chip);
                              }}
                              className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 transition-colors cursor-pointer"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Stage-Specific Action Buttons */}
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    
                    {/* Stage 1 Options */}
                    {hintStage === 1 && (
                      <>
                        <AccessibleButton
                          variant="primary"
                          size="lg"
                          onClick={() => handleStageOption('remember')}
                          icon={<Smile className="w-5 h-5" />}
                          className="bg-rose-600 hover:bg-rose-700"
                        >
                          Yes, I remember
                        </AccessibleButton>

                        <AccessibleButton
                          variant="outline"
                          size="lg"
                          onClick={() => handleStageOption('hint')}
                          icon={<HelpCircle className="w-5 h-5" />}
                        >
                          Show me a hint
                        </AccessibleButton>

                        <AccessibleButton
                          variant="secondary"
                          size="lg"
                          onClick={() => handleStageOption('unsure')}
                        >
                          I am not sure
                        </AccessibleButton>

                        <button
                          type="button"
                          onClick={() => handleStageOption('dont_remember')}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-700 underline cursor-pointer px-2 py-1"
                        >
                          I don’t remember
                        </button>
                      </>
                    )}

                    {/* Stage 2 Options (After Hint 1) */}
                    {hintStage === 2 && (
                      <>
                        <AccessibleButton
                          variant="primary"
                          size="lg"
                          onClick={() => handleStageOption('remember')}
                          icon={<Smile className="w-5 h-5" />}
                          className="bg-rose-600 hover:bg-rose-700"
                        >
                          I remember
                        </AccessibleButton>

                        <AccessibleButton
                          variant="outline"
                          size="lg"
                          onClick={() => handleStageOption('hint')}
                          icon={<HelpCircle className="w-5 h-5" />}
                        >
                          Show next hint
                        </AccessibleButton>

                        <AccessibleButton
                          variant="secondary"
                          size="lg"
                          onClick={() => handleStageOption('unsure')}
                        >
                          I am not sure
                        </AccessibleButton>

                        <AccessibleButton
                          variant="outline"
                          size="lg"
                          onClick={() => handleStageOption('show_answer')}
                          icon={<Eye className="w-5 h-5" />}
                        >
                          Show the answer
                        </AccessibleButton>
                      </>
                    )}

                    {/* Stage 3 Options (After Hint 2) */}
                    {hintStage === 3 && (
                      <>
                        <AccessibleButton
                          variant="primary"
                          size="lg"
                          onClick={() => handleStageOption('remember')}
                          icon={<Smile className="w-5 h-5" />}
                          className="bg-rose-600 hover:bg-rose-700"
                        >
                          I remember
                        </AccessibleButton>

                        <AccessibleButton
                          variant="outline"
                          size="lg"
                          onClick={() => handleStageOption('hint')}
                          icon={<HelpCircle className="w-5 h-5" />}
                        >
                          Show next hint
                        </AccessibleButton>

                        <AccessibleButton
                          variant="secondary"
                          size="lg"
                          onClick={() => handleStageOption('unsure')}
                        >
                          I am not sure
                        </AccessibleButton>

                        <AccessibleButton
                          variant="outline"
                          size="lg"
                          onClick={() => handleStageOption('show_answer')}
                          icon={<Eye className="w-5 h-5" />}
                        >
                          Show the answer
                        </AccessibleButton>
                      </>
                    )}

                    {/* Stage 4 Options (After Hint 3) */}
                    {hintStage === 4 && (
                      <>
                        <AccessibleButton
                          variant="primary"
                          size="lg"
                          onClick={() => handleStageOption('remember')}
                          icon={<Smile className="w-5 h-5" />}
                          className="bg-rose-600 hover:bg-rose-700"
                        >
                          I remember
                        </AccessibleButton>

                        <AccessibleButton
                          variant="secondary"
                          size="lg"
                          onClick={() => handleStageOption('unsure')}
                        >
                          I am not sure
                        </AccessibleButton>

                        <AccessibleButton
                          variant="outline"
                          size="lg"
                          onClick={() => handleStageOption('show_answer')}
                          icon={<Eye className="w-5 h-5" />}
                        >
                          Show the answer
                        </AccessibleButton>
                      </>
                    )}

                    {/* Stage 5 Actions: Next Memory Card */}
                    {hintStage === 5 && (
                      <AccessibleButton
                        variant="primary"
                        size="lg"
                        onClick={handleNextMemory}
                        icon={<Shuffle className="w-5 h-5" />}
                        className="bg-teal-700 hover:bg-teal-800"
                      >
                        Next Memory Card (অন্য ছবি চাওক)
                      </AccessibleButton>
                    )}

                  </div>

                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
              <Heart className="w-12 h-12 text-rose-400 mx-auto" />
              <h3 className="text-xl font-bold text-slate-800">No Family Memories Added Yet</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Caregivers can upload photographs of loved ones, family homes, and celebrations to begin the memory journey.
              </p>
              <AccessibleButton
                variant="primary"
                size="md"
                onClick={() => setActiveTab('manage')}
                icon={<Plus className="w-4 h-4" />}
              >
                Upload First Photo
              </AccessibleButton>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 2: FULL PHOTO GALLERY ===================== */}
      {activeTab === 'gallery' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {memories.map(mem => (
              <div
                key={mem.memory_id}
                onClick={() => handleSelectMemoryFromGallery(mem)}
                className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-soft hover:shadow-card hover:border-rose-300 transition-all cursor-pointer flex flex-col justify-between group space-y-4"
              >
                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 relative">
                  <img
                    src={mem.image_path}
                    alt={mem.person_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-black/60 text-white backdrop-blur-sm">
                    {mem.relationship}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-extrabold text-xl text-slate-900 group-hover:text-rose-700 transition-colors">
                    {mem.person_name}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {mem.personal_story}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-rose-700">
                  <span>Start Interactive Clues</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================== TAB 3: CAREGIVER MANAGEMENT & CRUD ===================== */}
      {activeTab === 'manage' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 bg-white rounded-3xl border border-slate-200">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Caregiver Memory & Photograph Manager
              </h3>
              <p className="text-sm text-slate-600">
                Upload photographs and provide progressive hints for <strong>{patientName}</strong> (ID: {patientId}). All hints are stored in SQLite and displayed word-for-word without alteration.
              </p>
            </div>

            <AccessibleButton
              variant="primary"
              size="md"
              onClick={handleOpenAddModal}
              icon={<Plus className="w-4 h-4" />}
            >
              Add New Memory Card
            </AccessibleButton>
          </div>

          {/* Table / List of Managed Records */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-soft">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-xs border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Photo</th>
                    <th className="px-6 py-4">Person / Memory</th>
                    <th className="px-6 py-4">Relationship</th>
                    <th className="px-6 py-4">Caregiver Hints</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {memories.map(mem => (
                    <tr key={mem.memory_id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4">
                        <img
                          src={mem.image_path}
                          alt={mem.person_name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-xs"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-extrabold text-slate-900">{mem.person_name}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{mem.personal_story}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                          {mem.relationship}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600 space-y-0.5">
                        <p><strong className="text-slate-800">1:</strong> {mem.hint_1.slice(0, 35)}...</p>
                        <p><strong className="text-slate-800">2:</strong> {mem.hint_2.slice(0, 35)}...</p>
                        <p><strong className="text-slate-800">3:</strong> {mem.hint_3.slice(0, 35)}...</p>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(mem)}
                          className="p-2 rounded-xl hover:bg-slate-200 text-slate-700 cursor-pointer transition-colors"
                          title="Edit Memory"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteMemory(mem.memory_id)}
                          className="p-2 rounded-xl hover:bg-rose-100 text-rose-600 cursor-pointer transition-colors"
                          title="Delete Memory"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 4: TELEMETRY & INTERACTION LOGS ===================== */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 bg-white rounded-3xl border border-slate-200 space-y-2">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-rose-600" />
              Memory Interaction Telemetry (Stored in SQLite: Memory_Interactions)
            </h3>
            <p className="text-sm text-slate-600">
              Tracks question stages reached, answers provided, hints viewed, and whether the answer was revealed during interactive sessions.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-soft">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-xs border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Date / Time</th>
                    <th className="px-6 py-4">Memory Record</th>
                    <th className="px-6 py-4">Stage Reached</th>
                    <th className="px-6 py-4">Hints Viewed</th>
                    <th className="px-6 py-4">Patient Answer</th>
                    <th className="px-6 py-4">Answer Revealed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {interactions.length > 0 ? (
                    interactions.map(item => (
                      <tr key={item.interaction_id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                          {new Date(item.interaction_date).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">
                          {item.person_name || item.memory_id}
                          {item.relationship && (
                            <span className="block text-xs text-slate-500 font-normal">({item.relationship})</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                            Stage {item.question_stage}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-700">
                          {item.hints_viewed} hint(s)
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-800">
                          {item.patient_answer || '—'}
                        </td>
                        <td className="px-6 py-4">
                          {item.answer_revealed ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                              Yes (Revealed)
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                              No (Remembered)
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                        No memory interaction telemetry recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================== CAREGIVER ADD / EDIT MODAL ===================== */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-white rounded-4xl p-6 sm:p-8 space-y-6 shadow-elderly border border-slate-200">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-serif text-slate-900">
                    {editingMemoryId ? 'Edit Family Memory Record' : 'Upload New Family Memory'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configuring for Patient ID: {patientId}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMemoryForm} className="space-y-4">
              
              {/* Photo Upload & Preview */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  1. Family Photograph (Upload from Device or use Sample URL) *
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center flex-shrink-0">
                    {formImage ? (
                      <img src={formImage} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100 cursor-pointer"
                    />
                    <input
                      type="url"
                      value={formImage}
                      onChange={e => setFormImage(e.target.value)}
                      placeholder="Or paste image URL"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-700"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    2. Person's Name *
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Priya"
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    3. Relationship *
                  </label>
                  <input
                    type="text"
                    value={formRelationship}
                    onChange={e => setFormRelationship(e.target.value)}
                    placeholder="e.g. Daughter, Grandson, Sister"
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  4. Personal Story or Meaningful Memory *
                </label>
                <textarea
                  value={formStory}
                  onChange={e => setFormStory(e.target.value)}
                  rows={3}
                  placeholder="e.g. Priya used to visit her grandmother every Sunday and spend time cooking together."
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {/* Exact Caregiver Hints Configuration */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block">
                  Caregiver Hints (Stored in SQLite & Displayed Word-for-Word):
                </span>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    5. Hint 1 * (e.g. "This person is someone very close to you.")
                  </label>
                  <input
                    type="text"
                    value={formHint1}
                    onChange={e => setFormHint1(e.target.value)}
                    placeholder="e.g. This person is someone very close to you."
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    6. Hint 2 * (e.g. "This person is part of your family.")
                  </label>
                  <input
                    type="text"
                    value={formHint2}
                    onChange={e => setFormHint2(e.target.value)}
                    placeholder="e.g. This person is part of your family."
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    7. Hint 3 * (e.g. "This person is your daughter.")
                  </label>
                  <input
                    type="text"
                    value={formHint3}
                    onChange={e => setFormHint3(e.target.value)}
                    placeholder="e.g. This person is your daughter."
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    8. Optional Additional Hint
                  </label>
                  <input
                    type="text"
                    value={formAdditionalHint}
                    onChange={e => setFormAdditionalHint(e.target.value)}
                    placeholder="e.g. She loves baking warm cookies with you."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <AccessibleButton
                  type="submit"
                  variant="primary"
                  size="md"
                  className="flex-1 bg-rose-600 hover:bg-rose-700"
                >
                  {editingMemoryId ? 'Update Memory' : 'Save Memory Card'}
                </AccessibleButton>
                <AccessibleButton
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setShowModal(false)}
                  className="flex-1"
                >
                  Cancel
                </AccessibleButton>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
