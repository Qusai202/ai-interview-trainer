import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import { getDashboardStats, listSessions } from "../engine/storage";
import { averageScore } from "../engine/evaluate";
import { formatDate, LEVEL_LABELS, TRACK_LABELS } from "../lib/labels";

export default function Dashboard() {
  const [sessions, setSessions] = useState(() => listSessions());

  useEffect(() => {
    setSessions(listSessions());
  }, []);

  const stats = useMemo(() => getDashboardStats(sessions), [sessions]);

  return (
    <AppShell
      actions={
        <Link to="/interview" className="primary-btn">
          مقابلة جديدة
        </Link>
      }
    >
      <section className="hero mb-8 mt-10">
        <p className="eyebrow">لوحة التقدم</p>
        <h2 className="hero-title">جلساتك محفوظة على هذا الجهاز.</h2>
        <p className="hero-copy">المتوسط يُحسب من الجلسات المكتملة فقط، حتى لا تختلط المحاولات الناقصة.</p>
      </section>

      <section className="stats-grid mb-6">
        <article className="glass-card p-5">
          <p className="muted-copy text-sm">كل الجلسات</p>
          <p className="mt-2 text-3xl font-extrabold">{stats.total}</p>
        </article>
        <article className="glass-card p-5">
          <p className="muted-copy text-sm">قيد التنفيذ</p>
          <p className="mt-2 text-3xl font-extrabold">{stats.inProgress}</p>
        </article>
        <article className="glass-card p-5">
          <p className="muted-copy text-sm">مكتمل / المتوسط</p>
          <p className="mt-2 text-3xl font-extrabold">
            {stats.completed}
            <span className="muted-copy ms-2 text-base font-semibold">
              {stats.averageScore === null ? "لا درجة بعد" : `${stats.averageScore} / 10`}
            </span>
          </p>
        </article>
      </section>

      <section className="glass-card p-5 sm:p-6">
        <h3 className="mb-4 text-lg font-bold">الجلسات الأخيرة</h3>
        {sessions.length === 0 ? (
          <div className="empty-state">
            <p className="font-bold">ما في جلسات بعد.</p>
            <p className="muted-copy">ابدأ مقابلة تجريبية لتشوف التقييم والتاريخ هنا.</p>
            <Link to="/interview" className="primary-btn mt-2 w-auto px-6">
              ابدأ الآن
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {sessions.map((session) => {
              const avg = averageScore(session.answers.map((answer) => answer.score));
              const href =
                session.status === "completed"
                  ? `/interview/${session.id}/result`
                  : `/interview/${session.id}`;
              return (
                <li key={session.id}>
                  <Link to={href} className="session-row">
                    <div>
                      <p className="font-bold">
                        {session.role} · {session.technology}
                      </p>
                      <p className="muted-copy mt-1 text-sm">
                        {LEVEL_LABELS[session.level]} · {TRACK_LABELS[session.track]} · {formatDate(session.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {avg !== null && <span className="score-accent text-sm">{avg}/10</span>}
                      <span className={session.status === "completed" ? "chip chip-good" : "chip chip-warn"}>
                        {session.status === "completed" ? "مكتمل" : "قيد التنفيذ"}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
