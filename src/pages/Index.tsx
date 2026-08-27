import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import { ChartIcon, SparkIcon, TargetIcon } from "../components/Icons";

const features = [
  {
    icon: SparkIcon,
    title: "أسئلة حسب دورك",
    text: "واجهة، خادم، أو مسار عام وفق المستوى والتقنية.",
  },
  {
    icon: TargetIcon,
    title: "تقييم فوري",
    text: "درجة من 10 مع ملاحظة عملية بعد كل إجابة.",
  },
  {
    icon: ChartIcon,
    title: "تتبع التقدم",
    text: "جلسات مكتملة ومتوسط واضح في لوحة واحدة.",
  },
];

export default function Index() {
  return (
    <AppShell>
      <section className="hero">
        <p className="eyebrow">تدريب تقني • تقييم فوري • بدون مفاتيح</p>
        <h2 className="hero-title">تدرّب على المقابلة قبل ما تدخل القاعة.</h2>
        <p className="hero-copy">
          ابدأ كضيف، اختر الدور والمستوى، وأجب على أسئلة عربية يقيّمها محرك محلي. التطبيق يشتغل مباشرة بعد التشغيل دون Lovable أو تسجيل.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/interview" className="primary-btn px-8">
            ابدأ مقابلة تجريبية
          </Link>
          <Link to="/dashboard" className="ghost-btn">
            لوحة التقدم
          </Link>
        </div>
      </section>

      <section className="feature-grid">
        {features.map(({ icon: Icon, title, text }) => (
          <article key={title} className="glass-card p-5">
            <span className="icon-badge mb-4">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="muted-copy mt-2">{text}</p>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
