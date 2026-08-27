import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import { AlertIcon, ArrowIcon } from "../components/Icons";
import { advanceQuestion, completeSession, createSession, submitAnswer } from "../engine/interview";
import { getSession } from "../engine/storage";
import type { ExperienceLevel, InterviewSession } from "../engine/types";
import { LEVEL_LABELS } from "../lib/labels";

export default function InterviewPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<InterviewSession | null>(() =>
    sessionId ? getSession(sessionId) ?? null : null,
  );
  const [role, setRole] = useState("مطوّر واجهات");
  const [level, setLevel] = useState<ExperienceLevel>("mid");
  const [technology, setTechnology] = useState("React");
  const [questionCount, setQuestionCount] = useState(5);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      setSession(null);
      return;
    }
    const loaded = getSession(sessionId);
    if (!loaded) {
      navigate("/dashboard", { replace: true });
      return;
    }
    if (loaded.status === "completed") {
      navigate(`/interview/${loaded.id}/result`, { replace: true });
      return;
    }
    setSession(loaded);
  }, [sessionId, navigate]);

  const currentQuestion = session?.questions[session.questions.length - 1];
  const currentAnswer = currentQuestion
    ? session.answers.find((item) => item.questionId === currentQuestion.id)
    : undefined;
  const progress = useMemo(() => {
    if (!session) return 0;
    return Math.round((session.answers.length / session.questionCount) * 100);
  }, [session]);

  const start = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!role.trim() || !technology.trim()) {
      setError("أدخل الدور والتقنية قبل البدء.");
      return;
    }
    setBusy(true);
    try {
      const created = createSession({ role, level, technology, questionCount });
      navigate(`/interview/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر إنشاء الجلسة.");
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = () => {
    if (!session || !answer.trim()) {
      setError("اكتب إجابة قبل الإرسال.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const updated = submitAnswer(session.id, answer);
      setSession({ ...updated });
      setAnswer("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تقييم الإجابة.");
    } finally {
      setBusy(false);
    }
  };

  const onNext = () => {
    if (!session) return;
    setBusy(true);
    try {
      const updated = advanceQuestion(session.id);
      if (updated.status === "completed") {
        navigate(`/interview/${updated.id}/result`);
        return;
      }
      setSession({ ...updated });
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر الانتقال للسؤال التالي.");
    } finally {
      setBusy(false);
    }
  };

  const onEnd = () => {
    if (!session) return;
    const updated = completeSession(session.id);
    navigate(`/interview/${updated.id}/result`);
  };

  if (!sessionId) {
    return (
      <AppShell
        actions={
          <Link to="/dashboard" className="ghost-btn">
            <ArrowIcon className="h-4 w-4" />
            اللوحة
          </Link>
        }
      >
        <section className="mx-auto mt-10 max-w-xl">
          <p className="eyebrow">إعداد المقابلة</p>
          <h2 className="mt-2 text-3xl font-extrabold">حدّد الإطار ثم ابدأ.</h2>
          <p className="muted-copy mt-2">المحرك يختار أسئلة عربية حسب الدور والمستوى، بدون اتصال سحابي.</p>

          <form className="glass-card mt-6 space-y-4 p-5 sm:p-6" onSubmit={start}>
            {error && (
              <p className="error-banner" role="alert">
                <AlertIcon className="h-5 w-5" />
                {error}
              </p>
            )}
            <div>
              <label className="field-label" htmlFor="role">
                الدور المستهدف
              </label>
              <input
                id="role"
                className="field"
                value={role}
                maxLength={80}
                onChange={(event) => setRole(event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="level">
                المستوى
              </label>
              <select
                id="level"
                className="select"
                value={level}
                onChange={(event) => setLevel(event.target.value as ExperienceLevel)}
              >
                <option value="junior">{LEVEL_LABELS.junior}</option>
                <option value="mid">{LEVEL_LABELS.mid}</option>
                <option value="senior">{LEVEL_LABELS.senior}</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="technology">
                التقنية أو المحور
              </label>
              <input
                id="technology"
                className="field"
                value={technology}
                maxLength={80}
                onChange={(event) => setTechnology(event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="count">
                عدد الأسئلة
              </label>
              <select
                id="count"
                className="select"
                value={questionCount}
                onChange={(event) => setQuestionCount(Number(event.target.value))}
              >
                {[3, 4, 5, 6, 7, 8].map((value) => (
                  <option key={value} value={value}>
                    {value} أسئلة
                  </option>
                ))}
              </select>
            </div>
            <button className="primary-btn w-full" type="submit" disabled={busy}>
              {busy ? "جاري التحضير..." : "ابدأ المقابلة"}
            </button>
          </form>
        </section>
      </AppShell>
    );
  }

  if (!session || !currentQuestion) {
    return (
      <AppShell>
        <p className="muted-copy mt-16 text-center">جاري فتح الجلسة...</p>
      </AppShell>
    );
  }

  return (
    <AppShell
      badge={`سؤال ${session.questions.length} من ${session.questionCount}`}
      actions={
        <button type="button" className="ghost-btn" onClick={onEnd}>
          إنهاء الجلسة
        </button>
      }
    >
      <section className="mx-auto mt-8 max-w-3xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">
              {session.role} · {session.technology} · {LEVEL_LABELS[session.level]}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold">المقابلة جارية</h2>
          </div>
          <Link to="/dashboard" className="ghost-btn">
            اللوحة
          </Link>
        </div>

        <div className="progress-track mb-5" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="sr-only">التقدم {progress} بالمئة</p>

        {error && (
          <p className="error-banner mb-4" role="alert">
            <AlertIcon className="h-5 w-5" />
            {error}
          </p>
        )}

        <article className="glass-card p-5 sm:p-6">
          {session.questions.slice(0, -1).map((question) => {
            const previous = session.answers.find((item) => item.questionId === question.id);
            return (
              <div key={question.id} className="qa-item">
                <p className="muted-copy text-sm font-bold">سؤال {question.orderInSession}</p>
                <p className="mt-1 font-semibold">{question.questionText}</p>
                {previous && (
                  <p className="muted-copy mt-2 text-sm">
                    درجتك {previous.score}/10 · {previous.answerText}
                  </p>
                )}
              </div>
            );
          })}

          <div className={session.questions.length > 1 ? "qa-item" : ""}>
            <p className="score-accent text-sm">السؤال الحالي</p>
            <h3 className="mt-2 text-xl font-extrabold leading-8">{currentQuestion.questionText}</h3>

            {currentAnswer ? (
              <div className="mt-5 space-y-3">
                <div className="answer-block">
                  <p className="muted-copy text-sm font-bold">إجابتك</p>
                  <p className="mt-2 whitespace-pre-wrap">{currentAnswer.answerText}</p>
                </div>
                <div className="feedback-block">
                  <p className="text-sm font-bold">
                    الدرجة {currentAnswer.score}/10
                  </p>
                  <p className="mt-2">{currentAnswer.feedback}</p>
                </div>
                <button type="button" className="primary-btn w-full" onClick={onNext} disabled={busy}>
                  {session.questions.length >= session.questionCount ? "إنهاء وعرض الملخص" : "السؤال التالي"}
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <label className="field-label" htmlFor="answer">
                  إجابتك
                </label>
                <textarea
                  id="answer"
                  className="field"
                  value={answer}
                  maxLength={5000}
                  placeholder="اشرح الفكرة، السبب، ومثالاً قصيراً..."
                  onChange={(event) => setAnswer(event.target.value)}
                />
                <button type="button" className="primary-btn w-full" onClick={onSubmit} disabled={busy}>
                  {busy ? "جاري التقييم..." : "إرسال للإقييم"}
                </button>
              </div>
            )}
          </div>
        </article>
      </section>
    </AppShell>
  );
}
