import { describe, expect, it } from "vitest";
import { averageScore, evaluateAnswer } from "../engine/evaluate";
import { detectTrack, pickQuestions } from "../engine/questionBank";

describe("local interview engine", () => {
  it("scores a short answer low", () => {
    const result = evaluateAnswer(
      {
        id: "q1",
        bankId: "fe-1",
        questionText: "state vs props",
        orderInSession: 1,
        keywords: ["state", "props"],
        hints: ["اشرح التدفق"],
      },
      "لا أعرف",
    );
    expect(result.score).toBeLessThan(4);
  });

  it("rewards structured technical answers", () => {
    const result = evaluateAnswer(
      {
        id: "q1",
        bankId: "fe-1",
        questionText: "state vs props",
        orderInSession: 1,
        keywords: ["state", "props", "lifting"],
        hints: ["اشرح التدفق"],
      },
      "props بيانات من الأب، state حالة داخل المكوّن. مثلاً نرفع الحالة عبر lifting عندما يحتاج شقيقان نفس القيمة because التدفق أحادي الاتجاه.",
    );
    expect(result.score).toBeGreaterThanOrEqual(6);
    expect(result.feedback.length).toBeGreaterThan(10);
  });

  it("picks frontend questions for React roles", () => {
    expect(detectTrack("مطوّر واجهات", "React")).toBe("frontend");
    const questions = pickQuestions("frontend", "mid", 3);
    expect(questions.length).toBe(3);
    expect(questions.every((item) => item.track === "frontend")).toBe(true);
  });

  it("averages completed scores", () => {
    expect(averageScore([8, 6, 7])).toBe(7);
    expect(averageScore([])).toBeNull();
  });
});
