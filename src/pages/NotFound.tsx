import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";

export default function NotFound() {
  return (
    <AppShell>
      <section className="mx-auto mt-20 max-w-lg text-center">
        <p className="eyebrow">404</p>
        <h2 className="mt-3 text-3xl font-extrabold">الصفحة غير موجودة.</h2>
        <p className="muted-copy mt-3">ارجع للهبوط أو لوحة التقدم لمتابعة التدريب.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="primary-btn px-6">
            الصفحة الرئيسية
          </Link>
          <Link to="/dashboard" className="ghost-btn">
            اللوحة
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
