import type { DashboardStats, InterviewSession } from "./types";
import { averageScore } from "./evaluate";

const STORAGE_KEY = "ai-interview-trainer:v1";

function emptyStore(): InterviewSession[] {
  return [];
}

function readAll(): InterviewSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as InterviewSession[];
    return Array.isArray(parsed) ? parsed : emptyStore();
  } catch {
    return emptyStore();
  }
}

function writeAll(sessions: InterviewSession[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

export function listSessions(): InterviewSession[] {
  return readAll().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getSession(id: string): InterviewSession | undefined {
  return readAll().find((session) => session.id === id);
}

export function saveSession(session: InterviewSession) {
  const sessions = readAll().filter((item) => item.id !== session.id);
  sessions.push(session);
  writeAll(sessions);
}

export function getDashboardStats(sessions = listSessions()): DashboardStats {
  const completed = sessions.filter((session) => session.status === "completed");
  const scores = completed
    .map((session) => averageScore(session.answers.map((answer) => answer.score)))
    .filter((value): value is number => value !== null);

  return {
    total: sessions.length,
    inProgress: sessions.filter((session) => session.status === "in_progress").length,
    completed: completed.length,
    averageScore: averageScore(scores),
  };
}
