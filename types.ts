
export enum StudentLevel {
  Beginner = "Beginner",
  Intermediate = "Intermediate",
  Advanced = "Advanced"
}

export enum QuizDifficulty {
  Easy = "Easy",
  Medium = "Medium",
  Hard = "Hard"
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizResult {
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface TopicBreakdown {
  subtopic: string;
  proficiency: number; // 0-100
}

export interface WeaknessAnalysis {
  identifiedWeaknesses: string[];
  studyPlan: string[];
  recommendedResources: string[];
  topicBreakdown: TopicBreakdown[];
}

export interface VisionResponse {
  extractedText: string;
  solution: string;
  explanation: string;
}

export interface VoiceResponse {
  transcription: string;
  answer: string;
}

export interface GradingResult {
  score: number;
  letterGrade: string;
  feedback: string;
  corrections: string[];
  tips: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface LearningRecord {
  id: string;
  date: string;
  type: 'quiz' | 'grading';
  topic: string;
  score: number; // 0-100
  details?: string;
}

export enum LiveConnectionState {
  Disconnected = "Disconnected",
  Connecting = "Connecting",
  Connected = "Connected",
  Error = "Error"
}

export interface ScheduleBlock {
  time: string;
  activity: string;
  subject: string;
  type: 'study' | 'break' | 'review';
}

export interface ScheduleData {
  title: string;
  totalHours: number;
  blocks: ScheduleBlock[];
  tips: string[];
}
