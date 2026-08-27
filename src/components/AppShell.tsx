import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { LogoIcon } from "./Icons";

interface Props {
  children: ReactNode;
  badge?: string;
  actions?: ReactNode;
}

export default function AppShell({ children, badge = "وضع ضيف • محرك محلي", actions }: Props) {
  return (
    <div className="page-shell">
      <div className="wrap">
        <header className="topbar">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <LogoIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="brand-kicker">AI Interview Trainer</p>
              <h1 className="text-lg font-extrabold sm:text-xl">مدرّب المقابلات</h1>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <p className="status-pill">{badge}</p>
            {actions}
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
