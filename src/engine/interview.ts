import { evaluateAnswer } from "./evaluate";
import { detectTrack, pickQuestions } from "./questionBank";
import { getSession, saveSession } from "./storage";
import type { ExperienceLevel, InterviewAnswer, InterviewQuestion, InterviewSession } from "./types";

function nowIso() {
  return new Date().toISOString();
}

function createId() {
  return crypto.randomUUID();
}

function toInterviewQuestion(bankId: string, text: string, keywords: string[], hints: string[], order: number): InterviewQuestion {
  return {
    id: createId(),
    bankId,
    questionText: text,
    orderInSession: order,
    keywords,
    hints,
  };
}

export function createSession(input: {
  role: string;
  level: ExperienceLevel;
  technology: string;
  questionCount: number;
}): InterviewSession {
  const track = detectTrack(input.role, input.technology);
  const count = Math.max(3, Math.min(8, input.questionCount));
  const picked = pickQuestions(track, input.level, 1);
  const first = picked[0];
  if (!first) {
    throw new Error("لا توجد أسئلة متاحة لهذا المسار.");
  }

  const session: InterviewSession = {
    id: createId(),
    role: input.role.trim(),
    level: input.level,
    technology: input.technology.trim(),
    track,
    questionCount: count,
    status: "in_progress",
    createdAt: nowIso(),
    updatedAt: nowIso(),
    questions: [toInterviewQuestion(first.id, first.text, first.keywords, first.hints, 1)],
    answers: [],
  };
  saveSession(session);
  return session;
}

export function submitAnswer(sessionId: string, answerText: string): InterviewSession {
  const session = getSession(sessionId);
  if (!session) throw new Error("الجلسة غير موجودة.");
  if (session.status === "completed") return session;

  const current = session.questions[session.questions.length - 1];
  if (!current) throw new Error("لا يوجد سؤال حالي.");
  if (session.answers.some((answer) => answer.questionId === current.id)) {
    return session;
  }

  const evaluation = evaluateAnswer(current, answerText);
  const answer: InterviewAnswer = {
    id: createId(),
    questionId: current.id,
    answerText: answerText.trim(),
    score: evaluation.score,
    feedback: evaluation.feedback,
    strengths: evaluation.strengths,
    gaps: evaluation.gaps,
  };
  session.answers = [...session.answers, answer];
  session.updatedAt = nowIso();
  saveSession(session);
  return session;
}

export function advanceQuestion(sessionId: string): InterviewSession {
  const session = getSession(sessionId);
  if (!session) throw new Error("الجلسة غير موجودة.");
  if (session.status === "completed") return session;

  if (session.questions.length >= session.questionCount) {
    return completeSession(sessionId);
  }

  const used = session.questions.map((question) => question.bankId);
  const nextBank = pickQuestions(session.track, session.level, 1, used)[0];
  if (!nextBank) {
    return completeSession(sessionId);
  }

  session.questions = [
    ...session.questions,
    toInterviewQuestion(
      nextBank.id,
      nextBank.text,
      nextBank.keywords,
      nextBank.hints,
      session.questions.length + 1,
    ),
  ];
  session.updatedAt = nowIso();
  saveSession(session);
  return session;
}

export function completeSession(sessionId: string): InterviewSession {
  const session = getSession(sessionId);
  if (!session) throw new Error("الجلسة غير موجودة.");
  session.status = "completed";
  session.updatedAt = nowIso();
  saveSession(session);
  return session;
}
