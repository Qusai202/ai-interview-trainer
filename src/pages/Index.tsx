import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Brain, ArrowRight, Zap, Target, MessageSquare } from "lucide-react";

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (!loading && user) {
    navigate("/dashboard", { replace: true });
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="animate-fade-in">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary shadow-glow animate-pulse-glow">
            <Brain className="h-8 w-8 text-primary-foreground" />
          </div>

          <h1 className="mb-3 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            AI Interview <span className="text-gradient">Trainer</span>
          </h1>
          <p className="mx-auto mb-8 max-w-md text-lg text-muted-foreground">
            Practice technical interviews with AI-powered questions and real-time feedback. Get better, faster.
          </p>

          <Button
            onClick={() => navigate("/auth")}
            className="gradient-primary text-primary-foreground font-semibold px-8 h-12 text-base hover:opacity-90 transition-opacity shadow-glow"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>

        {/* Features */}
        <div className="mt-20 grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { icon: Zap, title: "AI Questions", desc: "Generated for your role, level & tech stack" },
            { icon: Target, title: "Smart Scoring", desc: "0–10 scores with actionable feedback" },
            { icon: MessageSquare, title: "Unlimited Practice", desc: "As many sessions as you need" },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-xl border border-border bg-card p-5 text-left animate-slide-up"
            >
              <Icon className="mb-3 h-5 w-5 text-primary" />
              <h3 className="mb-1 font-semibold text-foreground text-sm">{title}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground">
        Built with AI · Practice makes perfect
      </footer>
    </div>
  );
}
