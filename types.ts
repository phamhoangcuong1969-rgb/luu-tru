export enum Difficulty {
  EASY = "Dễ",
  MEDIUM = "Trung bình",
  HARD = "Khó"
}

export interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  difficulty: Difficulty;
}

export interface QuizData {
  topic: string;
  questions: Question[];
}

export enum AppState {
  SETUP,
  LOADING,
  PLAYING,
  RESULT,
  ERROR
}

export interface UserAnswer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
}