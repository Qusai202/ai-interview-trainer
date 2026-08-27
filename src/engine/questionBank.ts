import type { BankQuestion, ExperienceLevel, Track } from "./types";

export const QUESTION_BANK: BankQuestion[] = [
  {
    id: "fe-1",
    track: "frontend",
    levels: ["junior", "mid", "senior"],
    text: "اشرح الفرق بين state و props في React، ومتى ترفع الحالة إلى مكوّن أعلى؟",
    keywords: ["state", "props", "lifting", "unidirectional", "حالة", "خصائص"],
    hints: ["اربط الإجابة بتدفق البيانات من الأب إلى الابن ومشكلة تكرار الحالة."],
  },
  {
    id: "fe-2",
    track: "frontend",
    levels: ["junior", "mid", "senior"],
    text: "متى تستخدم useEffect، وما الأخطاء الشائعة في مصفوفة الاعتماديات؟",
    keywords: ["useeffect", "dependency", "cleanup", "infinite", "اعتماد"],
    hints: ["اذكر تنظيف الاشتراكات وتجنب الحلقة اللانهائية."],
  },
  {
    id: "fe-3",
    track: "frontend",
    levels: ["mid", "senior"],
    text: "كيف تحسّن أداء قائمة طويلة في React دون كسر الوصولية؟",
    keywords: ["memo", "virtual", "key", "rerender", "virtualization", "useMemo"],
    hints: ["فرّر بين memoization وvirtualization، واذكر الحفاظ على التركيز."],
  },
  {
    id: "fe-4",
    track: "frontend",
    levels: ["junior", "mid"],
    text: "ما الفرق بين controlled و uncontrolled inputs، وأيّهما تفضل في نموذج مقابلة؟",
    keywords: ["controlled", "uncontrolled", "ref", "value", "onChange"],
    hints: ["controlled أوضح للتحقق من الصحة وعرض الأخطاء بجانب الحقل."],
  },
  {
    id: "fe-5",
    track: "frontend",
    levels: ["mid", "senior"],
    text: "كيف تصمم واجهة RTL دون كسر المحاذاة على الجوال؟",
    keywords: ["rtl", "logical", "margin-inline", "dir", "start", "end"],
    hints: ["استخدم الخصائص المنطقية بدل left/right الثابتة."],
  },
  {
    id: "fe-6",
    track: "frontend",
    levels: ["junior", "mid", "senior"],
    text: "كيف تتعامل مع حالة التحميل والخطأ والفراغ في شاشة لوحة بيانات؟",
    keywords: ["loading", "empty", "error", "skeleton", "feedback"],
    hints: ["كل حالة تحتاج واجهة واضحة، لا تترك الشاشة صامتة."],
  },
  {
    id: "fe-7",
    track: "frontend",
    levels: ["mid", "senior"],
    text: "اشرح كيف تدير حالة عامة: متى Context يكفي ومتى تحتاج مكتبة مثل TanStack Query؟",
    keywords: ["context", "query", "cache", "server state", "client state"],
    hints: ["فرّق حالة الخادم عن حالة الواجهة."],
  },
  {
    id: "fe-8",
    track: "frontend",
    levels: ["senior"],
    text: "كيف تبني مسار حماية للصفحات مع جلسة مستخدم دون وميض محتوى محمي؟",
    keywords: ["auth", "loading", "redirect", "protected", "session"],
    hints: ["اعرض حالة تحميل قبل التوجيه، ولا تعرض البيانات قبل التحقق."],
  },
  {
    id: "be-1",
    track: "backend",
    levels: ["junior", "mid", "senior"],
    text: "ما الفرق بين REST وRPC في تصميم API، ومتى تختار كل أسلوب؟",
    keywords: ["rest", "rpc", "resource", "http", "idempotent"],
    hints: ["REST للموارد، RPC للإجراءات المعقّدة."],
  },
  {
    id: "be-2",
    track: "backend",
    levels: ["junior", "mid"],
    text: "كيف تتحقق من مدخلات طلب في Spring Boot قبل الوصول لقاعدة البيانات؟",
    keywords: ["validation", "dto", "bean", "@valid", "controller"],
    hints: ["تحقق في الطبقة الخارجية وأرجع أخطاء واضحة."],
  },
  {
    id: "be-3",
    track: "backend",
    levels: ["mid", "senior"],
    text: "اشرح كيف تصمم معاملات قاعدة البيانات عند إنشاء طلب يحتوي عناصر متعددة.",
    keywords: ["transaction", "atomicity", "rollback", "consistency"],
    hints: ["كل العناصر تنجح معاً أو تفشل معاً."],
  },
  {
    id: "be-4",
    track: "backend",
    levels: ["mid", "senior"],
    text: "كيف تمنع مشاكل N+1 عند جلب مستخدم مع قائمة جلساته؟",
    keywords: ["join", "fetch", "n+1", "eager", "query"],
    hints: ["اجلب البيانات المرتبطة دفعة واحدة أو بتجميع واضح."],
  },
  {
    id: "be-5",
    track: "backend",
    levels: ["junior", "mid", "senior"],
    text: "ما الذي تضعه في رسالة خطأ API للمستخدم، وما الذي يبقى في السجلات فقط؟",
    keywords: ["error", "leak", "stack", "status", "message"],
    hints: ["لا تسرّب تفاصيل داخلية، استخدم رموز حالة صحيحة."],
  },
  {
    id: "be-6",
    track: "backend",
    levels: ["mid", "senior"],
    text: "كيف تؤمّن مفتاح API في خدمة تقييم إجابات؟",
    keywords: ["secret", "env", "server", "gateway", "key"],
    hints: ["المفتاح على الخادم فقط، وليس في الواجهة أو Git."],
  },
  {
    id: "be-7",
    track: "backend",
    levels: ["senior"],
    text: "كيف تصمم طابور مهام لتقييم إجابات طويل دون حجب طلب HTTP؟",
    keywords: ["queue", "async", "timeout", "worker", "job"],
    hints: ["افصل الطلب السريع عن العمل الثقيل مع تتبع الحالة."],
  },
  {
    id: "be-8",
    track: "backend",
    levels: ["junior", "mid"],
    text: "اشرح الفرق بين المصادقة والتفويض بمثال من نظام مقابلات.",
    keywords: ["authentication", "authorization", "jwt", "role", "rls"],
    hints: ["المصادقة: من أنت. التفويض: ماذا يحق لك."],
  },
  {
    id: "ge-1",
    track: "general",
    levels: ["junior", "mid", "senior"],
    text: "صف مشروعاً واجهت فيه خطأ صعباً. كيف شخّصته وما الذي تغيّر بعدها؟",
    keywords: ["debug", "log", "reproduce", "root", "fix", "تشخيص"],
    hints: ["اربط الخطوات: إعادة الإنتاج، الفرضية، التحقق، منع التكرار."],
  },
  {
    id: "ge-2",
    track: "general",
    levels: ["junior", "mid", "senior"],
    text: "كيف ترتّب أولويات مهمة عاجلة مقابل دين تقني يؤثر على الجودة؟",
    keywords: ["priority", "debt", "risk", "impact", "deadline"],
    hints: ["وازن أثر المستخدم والمخاطر الزمنية."],
  },
  {
    id: "ge-3",
    track: "general",
    levels: ["mid", "senior"],
    text: "كيف تشرح قراراً تقنياً لمهندس أول ولمدير منتج غير تقني؟",
    keywords: ["communicate", "trade-off", "audience", "cost", "benefit"],
    hints: ["نفس القرار، لغتان: مخاطر/تكلفة للمنتج، قيود تقنية للمهندس."],
  },
  {
    id: "ge-4",
    track: "general",
    levels: ["junior", "mid"],
    text: "ماذا تفعل إذا لم تعرف إجابة سؤال في مقابلة؟",
    keywords: ["honest", "clarify", "assumption", "ask", "think aloud"],
    hints: ["وضّح الافتراض، فكّر بصوت عالٍ، ولا تختلق خبرة."],
  },
  {
    id: "ge-5",
    track: "general",
    levels: ["mid", "senior"],
    text: "كيف تقيس أن ميزة جديدة نجحت بعد الإطلاق؟",
    keywords: ["metric", "kpi", "baseline", "experiment", "feedback"],
    hints: ["حدّد مقياساً قبل الإطلاق وقارن بخط أساس."],
  },
  {
    id: "ge-6",
    track: "general",
    levels: ["junior", "mid", "senior"],
    text: "اشرح مفهوم التعقيد الزمني بمثال تبحث فيه عن عنصر في قائمة.",
    keywords: ["o(n)", "complexity", "linear", "binary", "big-o"],
    hints: ["اربط عدد الخطوات بحجم المدخل."],
  },
  {
    id: "ge-7",
    track: "general",
    levels: ["senior"],
    text: "كيف تقود مراجعة كود لفريق مختلط الخبرة دون إحراج صاحب الطلب؟",
    keywords: ["review", "feedback", "standards", "kind", "blocking"],
    hints: ["افصل الملاحظات الحاجبة عن الاقتراحات، وعلّل بمعيار مشترك."],
  },
  {
    id: "ge-8",
    track: "general",
    levels: ["mid", "senior"],
    text: "متى تبني حلاً محلياً بسيطاً بدل الاعتماد على خدمة سحابية خارجية؟",
    keywords: ["local", "vendor", "cost", "offline", "fallback"],
    hints: ["العرض التجريبي، التكلفة، الخصوصية، وقابلية التشغيل دون مفاتيح."],
  },
];

export function detectTrack(role: string, technology: string): Track {
  const blob = `${role} ${technology}`.toLowerCase();
  if (/react|frontend|front|ui|css|javascript|typescript|vue|angular/.test(blob)) return "frontend";
  if (/java|spring|backend|back|api|sql|node|django|kotlin/.test(blob)) return "backend";
  return "general";
}

export function pickQuestions(
  track: Track,
  level: ExperienceLevel,
  count: number,
  usedBankIds: string[] = [],
): BankQuestion[] {
  const preferred = QUESTION_BANK.filter(
    (item) => item.track === track && item.levels.includes(level) && !usedBankIds.includes(item.id),
  );
  const fallback = QUESTION_BANK.filter(
    (item) => item.track === track && !usedBankIds.includes(item.id) && !preferred.includes(item),
  );
  const general = QUESTION_BANK.filter(
    (item) => item.track === "general" && item.levels.includes(level) && !usedBankIds.includes(item.id),
  );

  const pool = [...preferred, ...fallback, ...general];
  const unique: BankQuestion[] = [];
  const seen = new Set<string>();
  for (const item of pool) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    unique.push(item);
    if (unique.length >= count) break;
  }
  return unique;
}
