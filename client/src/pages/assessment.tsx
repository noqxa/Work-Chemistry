import { useState, useCallback } from "react";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { questions } from "@/lib/questions";
import { useAppStore } from "@/lib/store";
import type { Answer } from "@shared/schema";

export default function Assessment() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const isColleague = params.get("mode") === "colleague";
  const retakeId = params.get("retakeId");

  const { setUserAssessment, addColleague, updateColleague, colleagues } = useAppStore();

  const retakeColleague = retakeId ? colleagues.find((c) => c.id === retakeId) : null;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, "a" | "b" | "c">>({});
  const [userName, setUserName] = useState("");
  const [colleagueName, setColleagueName] = useState(retakeColleague?.name || "");
  const [colleagueRole, setColleagueRole] = useState(retakeColleague?.role || "");
  const [showNameStep, setShowNameStep] = useState(!retakeId);
  const [direction, setDirection] = useState(1);

  const currentQuestion = questions[currentIndex];
  const progress = (Object.keys(answers).length / questions.length) * 100;
  const allAnswered = Object.keys(answers).length === questions.length;

  const selectAnswer = useCallback((answer: "a" | "b" | "c") => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: answer }));
    if (currentIndex < questions.length - 1) {
      setTimeout(() => {
        setDirection(1);
        setCurrentIndex((i) => i + 1);
      }, 300);
    }
  }, [currentIndex, currentQuestion]);

  const goBack = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  const goForward = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setDirection(1);
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex]);

  const handleSubmit = useCallback(async () => {
    const answerArray: Answer[] = Object.entries(answers).map(([qId, ans]) => ({
      questionId: parseInt(qId),
      answer: ans,
    }));

    if (isColleague && retakeId) {
      const { calculateScores } = await import("@/lib/scoring");
      const newScores = calculateScores(answerArray);
      updateColleague(retakeId, { answers: answerArray, scores: newScores });
      navigate(`/colleagues/${retakeId}`);
    } else if (isColleague) {
      const colleague = addColleague(colleagueName, colleagueRole, answerArray);
      navigate(`/colleagues/${colleague.id}`);
    } else {
      setUserAssessment(answerArray, userName.trim() || "You");
      navigate("/results");
    }
  }, [answers, isColleague, retakeId, userName, colleagueName, colleagueRole, addColleague, updateColleague, setUserAssessment, navigate]);

  if (showNameStep) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(isColleague ? "/colleagues" : "/")}
            className="mb-6"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <Card className="p-8 sm:p-10 rounded-3xl">
            <h2 className="text-2xl font-bold mb-2">
              {isColleague ? "Assess a Colleague" : "Before We Begin"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {isColleague
                ? "Answer the 19 questions as they apply to your colleague."
                : "Enter your name so we can personalize your results and make it easy to compare with colleagues later."}
            </p>

            <div className="space-y-4">
              {isColleague ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="colleague-name">Colleague's Name</Label>
                    <Input
                      id="colleague-name"
                      placeholder="Enter their name"
                      value={colleagueName}
                      onChange={(e) => setColleagueName(e.target.value)}
                      data-testid="input-colleague-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="colleague-role">Role (optional)</Label>
                    <Input
                      id="colleague-role"
                      placeholder="e.g., Product Manager"
                      value={colleagueRole}
                      onChange={(e) => setColleagueRole(e.target.value)}
                      data-testid="input-colleague-role"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="user-name">Your Name</Label>
                  <Input
                    id="user-name"
                    placeholder="Enter your name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    data-testid="input-user-name"
                  />
                </div>
              )}
              <Button
                className="w-full mt-4"
                disabled={isColleague ? !colleagueName.trim() : !userName.trim()}
                onClick={() => setShowNameStep(false)}
                data-testid="button-begin-assessment"
              >
                Begin Assessment
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="sticky top-0 z-50 backdrop-blur-xl" style={{ background: "var(--glass-bg)", borderBottom: "1px solid var(--glass-border)" }}>
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4 mb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(isColleague ? "/colleagues" : "/")}
              data-testid="button-exit-assessment"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Exit
            </Button>
            <span className="text-sm text-muted-foreground">
              {isColleague
                ? `${retakeId ? "Retaking" : "Assessing"}: ${colleagueName}`
                : `${userName}'s Assessment`}
            </span>
            <span className="text-sm font-medium tabular-nums">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>
          <Progress value={progress} className="h-1.5" data-testid="progress-assessment" />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: direction * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -40 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              <div className="text-center mb-10">
                <span className="text-sm text-muted-foreground mb-2 block">
                  Question {currentQuestion.id}
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold leading-snug">
                  {currentQuestion.text}
                </h2>
              </div>

              <div className="space-y-3 max-w-xl mx-auto">
                <button
                  className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 ${
                    answers[currentQuestion.id] === "a"
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-card/50 text-foreground hover-elevate"
                  }`}
                  onClick={() => selectAnswer("a")}
                  data-testid={`button-option-a-q${currentQuestion.id}`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                        answers[currentQuestion.id] === "a"
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/30"
                      }`}
                    >
                      {answers[currentQuestion.id] === "a" ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <span className="text-sm text-muted-foreground">A</span>
                      )}
                    </div>
                    <span className="text-base leading-relaxed">{currentQuestion.optionA}</span>
                  </div>
                </button>

                <button
                  className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 ${
                    answers[currentQuestion.id] === "b"
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-card/50 text-foreground hover-elevate"
                  }`}
                  onClick={() => selectAnswer("b")}
                  data-testid={`button-option-b-q${currentQuestion.id}`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                        answers[currentQuestion.id] === "b"
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/30"
                      }`}
                    >
                      {answers[currentQuestion.id] === "b" ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <span className="text-sm text-muted-foreground">B</span>
                      )}
                    </div>
                    <span className="text-base leading-relaxed">{currentQuestion.optionB}</span>
                  </div>
                </button>

                <button
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 ${
                    answers[currentQuestion.id] === "c"
                      ? "border-muted-foreground/30 bg-muted/30 text-muted-foreground"
                      : "border-transparent bg-transparent text-muted-foreground hover-elevate"
                  }`}
                  onClick={() => selectAnswer("c")}
                  data-testid={`button-option-c-q${currentQuestion.id}`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                        answers[currentQuestion.id] === "c"
                          ? "border-muted-foreground/40 bg-muted"
                          : "border-muted-foreground/20"
                      }`}
                    >
                      <span className="text-xs text-muted-foreground">?</span>
                    </div>
                    <span className="text-sm">I do not know</span>
                  </div>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between mt-12 max-w-xl mx-auto">
            <Button
              variant="ghost"
              onClick={goBack}
              disabled={currentIndex === 0}
              data-testid="button-prev-question"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            {allAnswered ? (
              <Button
                onClick={handleSubmit}
                data-testid="button-submit-assessment"
              >
                <Check className="w-4 h-4 mr-2" />
                View Results
              </Button>
            ) : currentIndex < questions.length - 1 ? (
              <Button
                variant="ghost"
                onClick={goForward}
                disabled={!answers[currentQuestion.id]}
                data-testid="button-next-question"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <div className="text-sm text-muted-foreground">
                {questions.length - Object.keys(answers).length} remaining
              </div>
            )}
          </div>

          <div className="flex justify-center mt-8 gap-1.5 flex-wrap">
            {questions.map((q, i) => (
              <button
                key={q.id}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  i === currentIndex
                    ? "bg-primary scale-125"
                    : answers[q.id]
                    ? "bg-primary/40"
                    : "bg-muted"
                }`}
                onClick={() => {
                  setDirection(i > currentIndex ? 1 : -1);
                  setCurrentIndex(i);
                }}
                data-testid={`button-dot-q${q.id}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
