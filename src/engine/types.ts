export type SessionStatus = "in_progress" | "completed";
export type ExperienceLevel = "junior" | "mid" | "senior";
export type Track = "frontend" | "backend" | "general";

export interface BankQuestion {
  id: string;
  track: Track;
  levels: ExperienceLevel[];
  text: string;
  keywords: string[];
  hints: string[];
}

export interface InterviewQuestion {
  id: string;
  bankId: string;
  questionText: string;
  orderInSession: number;
  keywords: string[];
  hints: string[];
}

export interface InterviewAnswer {
  id: string;
  questionId: string;
  answerText: string;
  score: number;
  feedback: string;
  strengths: string[];
  gaps: string[];
}

export interface InterviewSession {
  id: string;
  role: string;
  level: ExperienceLevel;
  technology: string;
  track: Track;
  questionCount: number;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
  questions: InterviewQuestion[];
  answers: InterviewAnswer[];
}

export interface Evaluation {
  score: number;
  feedback: string;
  strengths: string[];
  gaps: string[];
}

export interface DashboardStats {
  total: number;
  inProgress: number;
  completed: number;
  averageScore: number | null;
}
