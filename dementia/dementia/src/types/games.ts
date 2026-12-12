// Game specific interfaces and types

export interface CardItem {
  id: string;
  key: string;
  name: string;
  regionalName: string;
  category: string;
  icon: string;
  image?: string;
  description: string;
  audioPrompt?: string;
}

export interface QuestionOption {
  id: string;
  text: string;
  regionalText?: string;
  icon?: string;
  isCorrect: boolean;
  explanation: string;
}

export interface RecognitionQuestion {
  id: string;
  prompt: string;
  regionalPrompt: string;
  hint: string;
  regionalHint: string;
  imageUrl?: string;
  iconName: string;
  options: QuestionOption[];
  difficulty: number;
}

export interface QuizQuestion {
  id: string;
  title: string;
  regionalTitle: string;
  culturalTopic: string;
  region: string;
  storyContext: string;
  audioText: string;
  options: {
    id: string;
    text: string;
    regionalText?: string;
    isCorrect: boolean;
  }[];
  upliftingNote: string;
  difficulty: number;
}

export interface GameSummary {
  sessionId: string;
  gameId: string;
  gameName: string;
  startedAt: string;
  endedAt: string;
  difficultyLevel: number;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  hintsUsed: number;
  durationSeconds: number;
  adaptationReason: string;
  newDifficultyLevel: number;
}
