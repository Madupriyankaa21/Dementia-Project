// SmritiNER - Initial Cognitive Assessment & Score-Based Recommendation Engine
// Conforms to SIH26003 guidelines: Non-punitive, explainable, and deterministic.

import { CognitiveCategory, AssessmentRecord, AssessmentAnswerRecord, StoredGameRecommendation } from '../../types/database';

export interface AssessmentQuestion {
  id: string;
  category: CognitiveCategory;
  categoryLabel: string;
  type: 'word_recall' | 'number_memory' | 'attention_focus' | 'symbol_count' | 'object_recognition' | 'cultural_recognition' | 'routine_solving' | 'weather_solving' | 'pattern_logic' | 'odd_one_out';
  prompt: string;
  visualAid?: string;
  icon: string;
  options: {
    id: string;
    text: string;
  }[];
  correctAnswerId: string;
  elderlyHint?: string;
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // CATEGORY 1: MEMORY
  {
    id: 'q_mem_1',
    category: 'memory',
    categoryLabel: 'Memory (স্মৃতি)',
    type: 'word_recall',
    prompt: 'Please read these three words carefully: "Apple, River, Song". Which word was the SECOND word in that list?',
    icon: '🧠',
    options: [
      { id: 'opt_1', text: 'Apple' },
      { id: 'opt_2', text: 'River' },
      { id: 'opt_3', text: 'Song' },
      { id: 'opt_4', text: 'Mountain' },
    ],
    correctAnswerId: 'opt_2',
    elderlyHint: 'The second word describes a flowing body of water like the Brahmaputra.',
  },
  {
    id: 'q_mem_2',
    category: 'memory',
    categoryLabel: 'Memory (স্মৃতি)',
    type: 'number_memory',
    prompt: 'Take a moment to remember this 3-digit phone code: "4 - 8 - 2". Which number was in the MIDDLE?',
    icon: '🔢',
    options: [
      { id: 'opt_1', text: '4' },
      { id: 'opt_2', text: '8' },
      { id: 'opt_3', text: '2' },
      { id: 'opt_4', text: '6' },
    ],
    correctAnswerId: 'opt_2',
    elderlyHint: 'It is the number between 4 and 2 in the sequence.',
  },

  // CATEGORY 2: ATTENTION
  {
    id: 'q_att_1',
    category: 'attention',
    categoryLabel: 'Attention (মনোযোগ)',
    type: 'attention_focus',
    prompt: 'Look at the row of symbols below. Which symbol is different from all the others?\n\n⭐   ⭐   🌸   ⭐   ⭐',
    icon: '👁️',
    options: [
      { id: 'opt_1', text: '⭐ Star' },
      { id: 'opt_2', text: '🌸 Pink Flower' },
      { id: 'opt_3', text: '🔵 Blue Circle' },
      { id: 'opt_4', text: '🔺 Triangle' },
    ],
    correctAnswerId: 'opt_2',
    elderlyHint: 'Four of the items are stars, but one is a gentle garden flower.',
  },
  {
    id: 'q_att_2',
    category: 'attention',
    categoryLabel: 'Attention (মনোযোগ)',
    type: 'symbol_count',
    prompt: 'Count the prayer bells shown below. How many bells are ringing?\n\n🔔   🔔   🔔   🔔',
    icon: '🔔',
    options: [
      { id: 'opt_1', text: '2 Bells' },
      { id: 'opt_2', text: '3 Bells' },
      { id: 'opt_3', text: '4 Bells' },
      { id: 'opt_4', text: '5 Bells' },
    ],
    correctAnswerId: 'opt_3',
    elderlyHint: 'Count them one by one from left to right.',
  },

  // CATEGORY 3: RECOGNITION
  {
    id: 'q_rec_1',
    category: 'recognition',
    categoryLabel: 'Recognition (চিনাকি উলিওৱা)',
    type: 'object_recognition',
    prompt: 'Look at this household item: ☕ (A warm steaming ceramic cup). What is this comforting item primarily used for?',
    icon: '☕',
    options: [
      { id: 'opt_1', text: 'Drinking warm morning tea or milk' },
      { id: 'opt_2', text: 'Brushing morning teeth' },
      { id: 'opt_3', text: 'Writing a letter' },
      { id: 'opt_4', text: 'Wearing as footwear' },
    ],
    correctAnswerId: 'opt_1',
    elderlyHint: 'It holds warm, comforting Assam tea in the mornings.',
  },
  {
    id: 'q_rec_2',
    category: 'recognition',
    categoryLabel: 'Recognition (চিনাকি উলিওৱা)',
    type: 'cultural_recognition',
    prompt: 'Which traditional musical instrument crafted from buffalo horn is played during lively Bohag Bihu celebrations?',
    icon: '🎺',
    options: [
      { id: 'opt_1', text: 'Pepa (পঁপা - Horn flute)' },
      { id: 'opt_2', text: 'Electric Guitar' },
      { id: 'opt_3', text: 'Grand Piano' },
      { id: 'opt_4', text: 'Harmonica' },
    ],
    correctAnswerId: 'opt_1',
    elderlyHint: 'It is a celebrated folk horn of Assam with a vibrant high pitch.',
  },

  // CATEGORY 4: PROBLEM-SOLVING
  {
    id: 'q_prob_1',
    category: 'problem_solving',
    categoryLabel: 'Problem-Solving (সমস্যা সমাধান)',
    type: 'routine_solving',
    prompt: 'If you take your prescribed morning medicine at 8:00 AM, and your doctor asks you to take the next dose 4 hours later, what time will that be?',
    icon: '⏰',
    options: [
      { id: 'opt_1', text: '10:00 AM' },
      { id: 'opt_2', text: '12:00 PM (Noon)' },
      { id: 'opt_3', text: '2:00 PM' },
      { id: 'opt_4', text: '5:00 PM' },
    ],
    correctAnswerId: 'opt_2',
    elderlyHint: 'Count 4 hours ahead from 8: 9, 10, 11, 12.',
  },
  {
    id: 'q_prob_2',
    category: 'problem_solving',
    categoryLabel: 'Problem-Solving (সমস্যা সমাধান)',
    type: 'weather_solving',
    prompt: 'The sky outside is cloudy, a cool breeze is blowing, and rain drops are starting to fall. What is the most sensible item to take along?',
    icon: '🌧️',
    options: [
      { id: 'opt_1', text: 'An umbrella and a warm shawl' },
      { id: 'opt_2', text: 'A heavy garden rake' },
      { id: 'opt_3', text: 'Dark swimming goggles only' },
      { id: 'opt_4', text: 'A paper fan' },
    ],
    correctAnswerId: 'opt_1',
    elderlyHint: 'Something that shields your head and keeps you dry and warm in the rain.',
  },

  // CATEGORY 5: LOGICAL THINKING
  {
    id: 'q_log_1',
    category: 'logical_thinking',
    categoryLabel: 'Logical Thinking (যৌক্তিক চিন্তা)',
    type: 'pattern_logic',
    prompt: 'Observe this simple repeating pattern:\n\n🔴   🔵   🔴   🔵   🔴   ...\n\nWhat color circle should come next?',
    icon: '🔄',
    options: [
      { id: 'opt_1', text: '🔵 Blue Circle' },
      { id: 'opt_2', text: '🔴 Red Circle' },
      { id: 'opt_3', text: '🟢 Green Circle' },
      { id: 'opt_4', text: '🟡 Yellow Circle' },
    ],
    correctAnswerId: 'opt_1',
    elderlyHint: 'The colors alternate: Red, Blue, Red, Blue, Red, then...',
  },
  {
    id: 'q_log_2',
    category: 'logical_thinking',
    categoryLabel: 'Logical Thinking (যৌক্তিক চিন্তা)',
    type: 'odd_one_out',
    prompt: 'Which one of these four items does NOT belong with the others?\n\n"Mango, Banana, Wooden Chair, Apple"',
    icon: '💡',
    options: [
      { id: 'opt_1', text: 'Wooden Chair' },
      { id: 'opt_2', text: 'Mango' },
      { id: 'opt_3', text: 'Banana' },
      { id: 'opt_4', text: 'Apple' },
    ],
    correctAnswerId: 'opt_1',
    elderlyHint: 'Three of these are sweet fruits you can eat, while one is furniture to sit on.',
  },
];

export interface AssessmentCalculationResult {
  totalQuestions: number;
  totalCorrect: number;
  percentage: number;
  categoryScores: {
    memory: number;          // percentage 0-100
    attention: number;
    recognition: number;
    problem_solving: number;
    logical_thinking: number;
  };
  answers: AssessmentAnswerRecord[];
}

export class AssessmentEngine {
  /**
   * Evaluates patient submissions and computes category-wise and overall metrics.
   */
  public static calculateAssessment(
    patientId: string,
    assessmentId: string,
    submittedAnswers: Record<string, string> // questionId -> optionId
  ): { record: AssessmentRecord; answers: AssessmentAnswerRecord[] } {
    let totalCorrect = 0;
    const catTotals: Record<CognitiveCategory, { correct: number; total: number }> = {
      memory: { correct: 0, total: 0 },
      attention: { correct: 0, total: 0 },
      recognition: { correct: 0, total: 0 },
      problem_solving: { correct: 0, total: 0 },
      logical_thinking: { correct: 0, total: 0 },
    };

    const answerRecords: AssessmentAnswerRecord[] = [];

    for (const q of ASSESSMENT_QUESTIONS) {
      catTotals[q.category].total += 1;
      const patientAnsId = submittedAnswers[q.id];
      const isCorrect = patientAnsId === q.correctAnswerId;

      if (isCorrect) {
        totalCorrect += 1;
        catTotals[q.category].correct += 1;
      }

      const patientOption = q.options.find(o => o.id === patientAnsId);
      const correctOption = q.options.find(o => o.id === q.correctAnswerId);

      answerRecords.push({
        answer_id: `ans-${Date.now()}-${q.id}`,
        assessment_id: assessmentId,
        question_id: q.id,
        patient_answer: patientOption ? patientOption.text : 'Unanswered',
        correct_answer: correctOption ? correctOption.text : '',
        is_correct: isCorrect,
      });
    }

    const calcCatScore = (cat: CognitiveCategory) => {
      const { correct, total } = catTotals[cat];
      return total > 0 ? Math.round((correct / total) * 100) : 0;
    };

    const percentage = Math.round((totalCorrect / ASSESSMENT_QUESTIONS.length) * 100);

    const record: AssessmentRecord = {
      assessment_id: assessmentId,
      patient_id: patientId,
      total_score: totalCorrect,
      percentage,
      memory_score: calcCatScore('memory'),
      attention_score: calcCatScore('attention'),
      recognition_score: calcCatScore('recognition'),
      problem_solving_score: calcCatScore('problem_solving'),
      logical_thinking_score: calcCatScore('logical_thinking'),
      assessment_date: new Date().toISOString(),
    };

    return { record, answers: answerRecords };
  }

  /**
   * Deterministic, score-based game recommendations.
   * Considers overall score tier:
   *  - 0–40%: Beginner-level cognitive games.
   *  - 41–70%: Easy-to-medium cognitive games.
   *  - 71–100%: Medium-to-advanced cognitive games.
   * Also analyzes individual category performance to target specific cognitive areas.
   */
  public static generateRecommendations(
    patientId: string,
    assessment: AssessmentRecord
  ): StoredGameRecommendation[] {
    const { percentage, memory_score, attention_score, recognition_score, problem_solving_score, logical_thinking_score } = assessment;

    let overallTier: 'Beginner' | 'Medium' | 'Advanced' = 'Beginner';
    if (percentage > 70) {
      overallTier = 'Advanced';
    } else if (percentage > 40) {
      overallTier = 'Medium';
    }

    const recommendations: StoredGameRecommendation[] = [];

    // Rule 1: Memory recommendation
    if (memory_score <= 50) {
      recommendations.push({
        recommendation_id: `rec-mem-${Date.now()}-1`,
        patient_id: patientId,
        game_id: 'picture-matching',
        game_name: 'Picture Matching Game (ম্যাচিং ছবি)',
        category: 'Visual Memory & Pairing',
        difficulty_level: 'Beginner',
        recommendation_reason: `Recommended because your memory recall score was ${memory_score}%. Gentle visual pairing of 2x2 cards strengthens spatial memory without time pressure.`,
        recommended_date: new Date().toISOString(),
      });
    } else {
      recommendations.push({
        recommendation_id: `rec-mem-${Date.now()}-1`,
        patient_id: patientId,
        game_id: 'picture-matching',
        game_name: 'Picture Matching Game (ম্যাচিং ছবি)',
        category: 'Visual Memory & Pairing',
        difficulty_level: overallTier,
        recommendation_reason: `Your memory recall score was strong (${memory_score}%). Playing at ${overallTier} level provides healthy, engaging cognitive stimulation.`,
        recommended_date: new Date().toISOString(),
      });
    }

    // Rule 2: Attention & Working Memory recommendation
    if (attention_score <= 50) {
      recommendations.push({
        recommendation_id: `rec-att-${Date.now()}-2`,
        patient_id: patientId,
        game_id: 'sequence-recall',
        game_name: 'Sequence Recall Game (ক্ৰম মনত পেলোৱা)',
        category: 'Attention & Working Memory',
        difficulty_level: 'Beginner',
        recommendation_reason: `Recommended because attention score was ${attention_score}%. Calming 2-step symbol chime sequences help train concentration and focus comfortably.`,
        recommended_date: new Date().toISOString(),
      });
    } else {
      recommendations.push({
        recommendation_id: `rec-att-${Date.now()}-2`,
        patient_id: patientId,
        game_id: 'sequence-recall',
        game_name: 'Sequence Recall Game (ক্ৰম মনত পেলোৱা)',
        category: 'Attention & Working Memory',
        difficulty_level: overallTier,
        recommendation_reason: `Great attention performance (${attention_score}%). Continuing with ${overallTier} sequence patterns helps preserve sustained focus.`,
        recommended_date: new Date().toISOString(),
      });
    }

    // Rule 3: Recognition & Semantic Association recommendation
    if (recognition_score <= 50) {
      recommendations.push({
        recommendation_id: `rec-rec-${Date.now()}-3`,
        patient_id: patientId,
        game_id: 'object-recognition',
        game_name: 'Everyday Object Recognition (দৈনন্দিন বস্তু)',
        category: 'Semantic Association',
        difficulty_level: 'Beginner',
        recommendation_reason: `Recommended to strengthen everyday recognition (${recognition_score}% score). Connects familiar household tea cups, farming tools, and shawls with supportive hints.`,
        recommended_date: new Date().toISOString(),
      });
    } else {
      recommendations.push({
        recommendation_id: `rec-rec-${Date.now()}-3`,
        patient_id: patientId,
        game_id: 'object-recognition',
        game_name: 'Everyday Object Recognition (দৈনন্দিন বস্তু)',
        category: 'Semantic Association',
        difficulty_level: overallTier,
        recommendation_reason: `Solid recognition capability (${recognition_score}%). Identifying cultural and daily items maintains semantic associations.`,
        recommended_date: new Date().toISOString(),
      });
    }

    // Rule 4: Problem-Solving & Logical Thinking recommendation
    if (problem_solving_score <= 50 || logical_thinking_score <= 50) {
      recommendations.push({
        recommendation_id: `rec-quiz-${Date.now()}-4`,
        patient_id: patientId,
        game_id: 'cultural-quiz',
        game_name: 'Cultural Reminiscence Quiz (সাংস্কৃতিক কুইজ)',
        category: 'Reminiscence & Reasoning',
        difficulty_level: 'Beginner',
        recommendation_reason: `Gentle storytelling questions about Bihu, folk dances, and sacred rivers stimulate logical deduction without stress.`,
        recommended_date: new Date().toISOString(),
      });
    } else {
      recommendations.push({
        recommendation_id: `rec-quiz-${Date.now()}-4`,
        patient_id: patientId,
        game_id: 'cultural-quiz',
        game_name: 'Cultural Reminiscence Quiz (সাংস্কৃতিক কুইজ)',
        category: 'Reminiscence & Reasoning',
        difficulty_level: overallTier,
        recommendation_reason: `Excellent logical and problem-solving skills (${logical_thinking_score}%). Rich regional reminiscence keeps long-term memories vivid and joyful.`,
        recommended_date: new Date().toISOString(),
      });
    }

    return recommendations;
  }
}

