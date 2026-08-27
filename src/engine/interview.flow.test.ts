import { beforeEach, describe, expect, it } from "vitest";
import { advanceQuestion, completeSession, createSession, submitAnswer } from "./interview";
import { getDashboardStats, listSessions } from "./storage";

describe("interview session flow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("creates, scores two answers, completes, and updates dashboard stats", () => {
    const session = createSession({
      role: "مطوّر واجهات",
      level: "mid",
      technology: "React",
      questionCount: 3,
    });

    expect(session.status).toBe("in_progress");
    expect(session.questions).toHaveLength(1);

    const afterFirst = submitAnswer(
      session.id,
      "state محلية داخل المكوّن وprops تأتي من الأب. مثلا نرفع الحالة عبر lifting because التدفق أحادي الاتجاه.",
    );
    expect(afterFirst.answers).toHaveLength(1);
    expect(afterFirst.answers[0].score).toBeGreaterThanOrEqual(4);

    const next = advanceQuestion(session.id);
    expect(next.questions.length).toBe(2);

    submitAnswer(
      next.id,
      "useEffect يعمل بعد الرسم ويعتمد على مصفوفة الاعتماديات. cleanup يمنع التسريب وinfinite loop يحدث إذا نسينا الاعتماد الصحيح.",
    );
    const completed = completeSession(session.id);
    expect(completed.status).toBe("completed");

    const stats = getDashboardStats(listSessions());
    expect(stats.total).toBe(1);
    expect(stats.completed).toBe(1);
    expect(stats.inProgress).toBe(0);
    expect(stats.averageScore).not.toBeNull();
  });
});
