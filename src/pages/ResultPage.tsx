import { Link, Navigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import ScoreRing from "../components/ScoreRing";
import { averageScore } from "../engine/evaluate";
import { getSession } from "../engine/storage";
import { formatDate, LEVEL_LABELS } from "../lib/labels";

export default function ResultPage() {
  const { sessionId } = useParams();
  const session = sessionId ? getSession(sessionId) : undefined;

  if (!session) return <Navigate to="/dashboard" replace />;
  if (session.status !== "completed") return <Navigate to={`/interview/${session.id}`} replace />;

  const avg = averageScore(session.answers.map((answer) => answer.score)) ?? 0;
  const strengths = [...new Set(session.answers.flatMap((answer) => answer.strengths))].slice(0, 3);
  const gaps = [...new Set(session.answers.flatMap((answer) => answer.gaps))].slice(0, 3);
  const tone = avg >= 8 ? "good" : avg >= 6 ? "mid" : "low";

  return (
    <AppShell
      badge="جلسة مكتملة"
      actions={
        <Link to="/interview" className="primary-btn">
          مقابلة جديدة
        </Link>
      }
    >
      <section className="mt-10">
        <p className="eyebrow">ملخص الجلسة</p>
        <h2 className="mt-2 text-3xl font-extrabold">
          {session.role} · {session.technology}
        </h2>
        <p className="muted-copy mt-2">
          {LEVEL_LABELS[session.level]} · {formatDate(session.createdAt)} · {session.answers.length} إجابات
        </p>
      </section>

      <section className="result-grid mt-6">
        <article className="glass-card flex flex-col items-center p-6">
          <ScoreRing score={avg} label="المتوسط الكلي" tone={tone} />
        </article>
        <article className="glass-card space-y-4 p-6">
          <div>
            <h3 className="font-bold">نقاط القوة</h3>
            <ul className="muted-copy mt-2 list-disc pr-5">
              {strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold">ما يحتاج تقوية</h3>
            <ul className="muted-copy mt-2 list-disc pr-5">
              {gaps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <Link to="/dashboard" className="ghost-btn">
            العودة للوحة
          </Link>
        </article>
      </section>

      <section className="glass-card mt-6 p-5 sm:p-6">
        <h3 className="mb-4 text-lg font-bold">تفصيل الأسئلة</h3>
        {session.questions.map((question) => {
          const answer = session.answers.find((item) => item.questionId === question.id);
          return (
            <article key={question.id} className="qa-item">
              <p className="muted-copy text-sm font-bold">سؤال {question.orderInSession}</p>
              <p className="mt-1 font-semibold">{question.questionText}</p>
              {answer ? (
                <>
                  <div className="answer-block mt-3">
                    <p className="muted-copy text-sm font-bold">إجابتك · {answer.score}/10</p>
                    <p className="mt-2 whitespace-pre-wrap">{answer.answerText}</p>
                  </div>
                  <p className="muted-copy mt-3">{answer.feedback}</p>
                </>
              ) : (
                <p className="muted-copy mt-2">لم تُرسل إجابة لهذا السؤال.</p>
              )}
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
