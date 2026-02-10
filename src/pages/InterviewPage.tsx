import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Brain, ArrowLeft, Send, Loader2, Star, ChevronRight } from "lucide-react";

interface Question {
  id: string;
  question_text: string;
  order_in_session: number;
}

interface Answer {
  id: string;
  question_id: string;
  answer_text: string;
  score: number;
  feedback: string;
}

export default function InterviewPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  // Setup state
  const [role, setRole] = useState("Frontend Developer");
  const [level, setLevel] = useState("Mid-level");
  const [technology, setTechnology] = useState("React");

  // Session state
  const [currentSessionId, setCurrentSessionId] = useState(sessionId || "");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(!!sessionId);
  const [sessionMeta, setSessionMeta] = useState<{ role: string; level: string; technology: string } | null>(null);

  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId);
    }
  }, [sessionId]);

  const loadSession = async (id: string) => {
    const { data: session } = await supabase
      .from("interview_sessions")
      .select("*")
      .eq("id", id)
      .single();

    if (!session) {
      navigate("/dashboard");
      return;
    }

    setSessionMeta({ role: session.role, level: session.level, technology: session.technology });
    setCurrentSessionId(id);
    setSessionStarted(true);

    const { data: qs } = await supabase
      .from("interview_questions")
      .select("*")
      .eq("session_id", id)
      .order("order_in_session");

    if (qs) setQuestions(qs);

    const { data: ans } = await supabase
      .from("user_answers")
      .select("*")
      .eq("session_id", id);

    if (ans) setAnswers(ans);
  };

  const startSession = async () => {
    if (!user) return;
    setLoadingQuestion(true);

    try {
      const { data: session, error: sessionError } = await supabase
        .from("interview_sessions")
        .insert({ user_id: user.id, role, level, technology })
        .select()
        .single();

      if (sessionError || !session) {
        toast({ title: "Error", description: "Failed to create session.", variant: "destructive" });
        setLoadingQuestion(false);
        return;
      }

      setCurrentSessionId(session.id);
      setSessionMeta({ role, level, technology });
      setSessionStarted(true);

      await generateQuestion(session.id, role, level, technology);
    } catch {
      toast({ title: "Error", description: "Something went wrong.", variant: "destructive" });
      setLoadingQuestion(false);
    }
  };

  const generateQuestion = async (sid: string, r: string, l: string, t: string) => {
    setLoadingQuestion(true);
    try {
      const { data, error } = await supabase.functions.invoke("interview-ai", {
        body: { action: "generate_question", session_id: sid, role: r, level: l, technology: t },
      });

      if (error || data?.error) {
        toast({
          title: "AI Error",
          description: data?.error || "Failed to generate question.",
          variant: "destructive",
        });
        return;
      }

      if (data?.question) {
        setQuestions((prev) => [...prev, data.question]);
      }
    } catch {
      toast({ title: "Error", description: "Failed to connect to AI service.", variant: "destructive" });
    } finally {
      setLoadingQuestion(false);
    }
  };

  const submitAnswer = async () => {
    const currentQuestion = questions[questions.length - 1];
    if (!currentQuestion || !currentAnswer.trim()) return;

    setLoadingAnswer(true);
    try {
      const { data, error } = await supabase.functions.invoke("interview-ai", {
        body: {
          action: "evaluate_answer",
          question_id: currentQuestion.id,
          session_id: currentSessionId,
          answer_text: currentAnswer.trim(),
        },
      });

      if (error || data?.error) {
        toast({
          title: "Evaluation Error",
          description: data?.error || "Failed to evaluate answer.",
          variant: "destructive",
        });
        return;
      }

      if (data?.answer) {
        setAnswers((prev) => [...prev, data.answer]);
        setCurrentAnswer("");
      }
    } catch {
      toast({ title: "Error", description: "Failed to submit answer.", variant: "destructive" });
    } finally {
      setLoadingAnswer(false);
    }
  };

  const nextQuestion = () => {
    if (sessionMeta) {
      generateQuestion(currentSessionId, sessionMeta.role, sessionMeta.level, sessionMeta.technology);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-success";
    if (score >= 6) return "text-primary";
    if (score >= 4) return "text-warning";
    return "text-destructive";
  };

  const currentQuestion = questions[questions.length - 1];
  const currentQuestionAnswer = currentQuestion
    ? answers.find((a) => a.question_id === currentQuestion.id)
    : null;

  // Setup screen
  if (!sessionStarted) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border">
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-6 py-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">New Interview</span>
          </div>
        </header>

        <main className="mx-auto max-w-lg px-6 py-12">
          <div className="animate-fade-in">
            <h1 className="mb-2 text-2xl font-bold text-foreground">Configure Your Interview</h1>
            <p className="mb-8 text-muted-foreground">Set the role, level, and technology for your practice session.</p>

            <div className="space-y-5">
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Target Role</Label>
                <Input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className="bg-muted border-border"
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Experience Level</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger className="bg-muted border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Junior">Junior</SelectItem>
                    <SelectItem value="Mid-level">Mid-level</SelectItem>
                    <SelectItem value="Senior">Senior</SelectItem>
                    <SelectItem value="Lead">Lead</SelectItem>
                    <SelectItem value="Principal">Principal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Technology Focus</Label>
                <Input
                  value={technology}
                  onChange={(e) => setTechnology(e.target.value)}
                  placeholder="e.g. React, Python, System Design"
                  className="bg-muted border-border"
                  maxLength={100}
                />
              </div>

              <Button
                onClick={startSession}
                disabled={loadingQuestion || !role.trim() || !technology.trim()}
                className="w-full gradient-primary text-primary-foreground font-semibold h-11 hover:opacity-90 transition-opacity"
              >
                {loadingQuestion ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating question...
                  </>
                ) : (
                  <>
                    Start Interview
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Interview screen
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-sm text-muted-foreground">
              {sessionMeta?.role} · {sessionMeta?.technology} · {sessionMeta?.level}
            </span>
          </div>
          <span className="text-xs font-mono text-muted-foreground">Q{questions.length}</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        {/* Previous Q&A */}
        {questions.slice(0, -1).map((q) => {
          const ans = answers.find((a) => a.question_id === q.id);
          return (
            <div key={q.id} className="mb-6 rounded-xl border border-border bg-card p-5 opacity-60">
              <p className="text-xs font-mono text-muted-foreground mb-2">Question {q.order_in_session}</p>
              <p className="text-foreground mb-3">{q.question_text}</p>
              {ans && (
                <div className="border-t border-border pt-3 mt-3">
                  <p className="text-sm text-muted-foreground mb-1">Your answer:</p>
                  <p className="text-sm text-foreground mb-2">{ans.answer_text}</p>
                  <div className="flex items-center gap-2">
                    <Star className={`h-4 w-4 ${getScoreColor(ans.score)}`} />
                    <span className={`text-sm font-bold ${getScoreColor(ans.score)}`}>{ans.score}/10</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Current Question */}
        {currentQuestion && (
          <div className="animate-slide-up">
            <div className="mb-6 rounded-xl border border-primary/20 bg-card p-6 shadow-glow">
              <p className="text-xs font-mono text-primary mb-3">
                Question {currentQuestion.order_in_session}
              </p>
              <p className="text-lg font-medium text-foreground leading-relaxed">
                {currentQuestion.question_text}
              </p>
            </div>

            {/* Answer / Feedback */}
            {currentQuestionAnswer ? (
              <div className="animate-fade-in space-y-4">
                <div className="rounded-xl border border-border bg-card p-5">
                  <p className="text-xs text-muted-foreground mb-2">Your Answer</p>
                  <p className="text-sm text-foreground">{currentQuestionAnswer.answer_text}</p>
                </div>

                <div className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-muted`}>
                      <span className={`text-xl font-bold font-mono ${getScoreColor(currentQuestionAnswer.score)}`}>
                        {currentQuestionAnswer.score}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Score</p>
                      <p className="text-xs text-muted-foreground">out of 10</p>
                    </div>
                  </div>
                  <div className="border-t border-border pt-3">
                    <p className="text-xs text-muted-foreground mb-2">AI Feedback</p>
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                      {currentQuestionAnswer.feedback}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={nextQuestion}
                  disabled={loadingQuestion}
                  className="w-full gradient-primary text-primary-foreground font-semibold h-11 hover:opacity-90 transition-opacity"
                >
                  {loadingQuestion ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating next question...
                    </>
                  ) : (
                    <>
                      Next Question
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Textarea
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  className="min-h-[160px] bg-muted border-border resize-none text-foreground"
                  maxLength={5000}
                />
                <Button
                  onClick={submitAnswer}
                  disabled={loadingAnswer || !currentAnswer.trim()}
                  className="w-full gradient-primary text-primary-foreground font-semibold h-11 hover:opacity-90 transition-opacity"
                >
                  {loadingAnswer ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      Submit Answer
                      <Send className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        )}

        {loadingQuestion && questions.length === 0 && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
      </main>
    </div>
  );
}
