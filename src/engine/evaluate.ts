import type { Evaluation, InterviewQuestion } from "./types";

const STRUCTURE_MARKERS = [
  "مثلا",
  "مثال",
  "لأن",
  "لذلك",
  "لكن",
  "أما",
  "أولا",
  "ثانيا",
  "trade-off",
  "tradeoff",
  "because",
  "for example",
  "however",
  "instead",
  "مثل",
];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function includesAny(text: string, items: string[]) {
  return items.filter((item) => text.includes(item.toLowerCase()));
}

export function evaluateAnswer(question: InterviewQuestion, rawAnswer: string): Evaluation {
  const answer = rawAnswer.trim();
  const lower = answer.toLowerCase();
  const strengths: string[] = [];
  const gaps: string[] = [];

  if (answer.length < 24) {
    return {
      score: 2,
      feedback:
        "الإجابة قصيرة جداً لمقابلة تقنية. اشرح الفكرة، لماذا تختارها، وأضف مثالاً عملياً من تجربة أو سيناريو.",
      strengths: [],
      gaps: ["التوسع في الشرح", "مثال عملي", "تغطية الكلمات الأساسية للموضوع"],
    };
  }

  let score = 4;

  if (answer.length >= 90) {
    score += 1;
    strengths.push("حجم إجابة مناسب لمقابلة");
  }
  if (answer.length >= 180) {
    score += 1;
  }
  if (answer.length > 1400) {
    score -= 1;
    gaps.push("الاختصار: الإجابة طويلة وقد تُفقد التركيز");
  }

  const keywordHits = includesAny(lower, question.keywords);
  score += Math.min(3, keywordHits.length);
  if (keywordHits.length >= 2) {
    strengths.push("استخدمت مصطلحات تقنية مرتبطة بالسؤال");
  } else {
    gaps.push("ذكر مفاهيم أدق مرتبطة بالسؤال");
  }

  const structureHits = includesAny(lower, STRUCTURE_MARKERS);
  if (structureHits.length > 0) {
    score += 1;
    strengths.push("بنيت الإجابة بسبب/مثال/مقارنة");
  } else {
    gaps.push("إضافة مثال أو سبب واضح للاختيار");
  }

  score = clamp(Math.round(score), 0, 10);

  const hintLine = question.hints[0] ? ` نقطة يمكن تقويتها: ${question.hints[0]}` : "";
  let feedback: string;
  if (score >= 8) {
    feedback = `إجابة قوية وواضحة.${hintLine} حافظ على نفس العمق مع ذكر قيد أو حالة فشل.`;
  } else if (score >= 6) {
    feedback = `أساس جيد، لكن ينقصه تفصيل يرفع الدرجة.${hintLine}`;
  } else if (score >= 4) {
    feedback = `الفكرة موجودة لكن غير مكتملة لمستوى المقابلة.${hintLine} اربط الإجابة بتجربة أو قرار تصميمي.`;
  } else {
    feedback = `الإجابة لا تغطي جوهر السؤال بعد.${hintLine} أعد البناء: تعريف مختصر، آلية، ثم مثال.`;
  }

  if (strengths.length === 0) strengths.push("بدأت بالإجابة وهذا أساس يمكن البناء عليه");
  if (gaps.length === 0) gaps.push("أضف قيداً أو حالة حدّية لزيادة الثقة");

  return { score, feedback, strengths, gaps };
}

export function averageScore(scores: number[]): number | null {
  if (scores.length === 0) return null;
  const sum = scores.reduce((acc, value) => acc + value, 0);
  return Math.round((sum / scores.length) * 10) / 10;
}
