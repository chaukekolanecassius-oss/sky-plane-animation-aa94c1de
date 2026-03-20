import { useState } from "react";
import { Plane, Trophy, CheckCircle, XCircle, ArrowRight, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCountryInfo } from "@/lib/country-data";
import type { QuizQuestion } from "@/hooks/useFlightState";

interface TravelQuizProps {
  destination: string;
  origin: string;
  questions: QuizQuestion[];
  onComplete: (correctCount: number, totalQuestions: number) => void;
  onNewJourney: () => void;
  onRetry: () => void;
  totalScore: number;
}

export function TravelQuiz({ destination, origin, questions, onComplete, onNewJourney, onRetry, totalScore }: TravelQuizProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const destInfo = getCountryInfo(destination);
  const question = questions[currentQ];

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelectedAnswer(idx);
    setAnswered(true);
    if (idx === question.correctIndex) {
      setCorrectCount(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= questions.length) {
      // Use the latest correctCount including the current answer
      const lastWasCorrect = selectedAnswer === question.correctIndex;
      const finalCorrect = lastWasCorrect ? correctCount : correctCount;
      onComplete(correctCount, questions.length);
      setShowResults(true);
    } else {
      setCurrentQ(prev => prev + 1);
      setSelectedAnswer(null);
      setAnswered(false);
    }
  };

  if (showResults) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background/85 backdrop-blur-lg animate-fade-in overflow-y-auto py-6" style={{ zIndex: 9999 }}>
        <div className="surface-elevated rounded-2xl p-6 md:p-8 max-w-md w-full mx-4 space-y-5 animate-scale-in">
          <div className="text-center space-y-3">
            <div className="relative inline-flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-gold/15 flex items-center justify-center border-2 border-gold/30">
                <Trophy className="w-8 h-8 text-gold" />
              </div>
              <Sparkles className="absolute -top-2 -right-2 w-5 h-5 text-gold animate-bounce" />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-gold to-accent bg-clip-text text-transparent">
              Welcome to {destination}! {destInfo.flag}
            </h2>
            <p className="text-sm text-muted-foreground">{destInfo.shortDescription}</p>
          </div>

          <div className="surface rounded-xl p-4 border border-gold/20 text-center space-y-2">
            <p className="text-base font-bold text-primary">🧠 Quiz Results</p>
            <p className="text-3xl font-bold font-mono-game text-foreground">
              {correctCount} / {questions.length}
            </p>
            <p className="text-sm text-muted-foreground">
              {correctCount === questions.length
                ? "Perfect score! You're moving to the next level! 🌟"
                : "You need a perfect score to advance. Try again! 🔄"}
            </p>
          </div>

          <div className="flex justify-center gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-gold">
                <Trophy className="w-3.5 h-3.5" />
                <span className="text-lg font-bold font-mono-game">{totalScore + correctCount * 100}</span>
              </div>
              <span className="text-[11px] text-muted-foreground">Total Points</span>
            </div>
            <div className="text-center">
              <span className="text-lg font-bold font-mono-game text-primary">+{correctCount * 100}</span>
              <p className="text-[11px] text-muted-foreground">This Quiz</p>
            </div>
          </div>

          {correctCount === questions.length ? (
            <Button onClick={onNewJourney} size="lg" className="w-full rounded-xl text-sm font-semibold">
              <Plane className="w-4 h-4 mr-2" />
              Fly to Next Destination 🚀
            </Button>
          ) : (
            <Button onClick={onRetry} size="lg" className="w-full rounded-xl text-sm font-semibold bg-destructive hover:bg-destructive/90">
              <Plane className="w-4 h-4 mr-2" />
              Try Again 🔄
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background/85 backdrop-blur-lg animate-fade-in overflow-y-auto py-6" style={{ zIndex: 9999 }}>
      <div className="surface-elevated rounded-2xl p-6 md:p-8 max-w-lg w-full mx-4 space-y-5 animate-scale-in">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Travel Quiz</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            How well did you listen to the pilot? 🎧
          </p>
          <div className="flex items-center justify-center gap-2">
            <span className="badge-pill text-xs">
              Question {currentQ + 1} of {questions.length}
            </span>
            <span className="badge-pill text-xs text-success">
              ✓ {correctCount} correct
            </span>
          </div>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-1.5">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                i === currentQ
                  ? "bg-primary scale-110"
                  : i < currentQ
                  ? "bg-primary/40"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Question */}
        <div className="surface rounded-xl p-5 text-center">
          <p className="text-lg font-bold text-foreground leading-relaxed">
            {question.question}
          </p>
        </div>

        {/* Options */}
        <div className="space-y-2.5">
          {question.options.map((option, idx) => {
            let style = "surface border border-border hover:border-primary/50 hover:bg-primary/5 cursor-pointer";
            if (answered) {
              if (idx === question.correctIndex) {
                style = "surface border-2 border-success bg-success/10";
              } else if (idx === selectedAnswer && idx !== question.correctIndex) {
                style = "surface border-2 border-destructive bg-destructive/10";
              } else {
                style = "surface border border-border opacity-50";
              }
            } else if (idx === selectedAnswer) {
              style = "surface border-2 border-primary bg-primary/10";
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                disabled={answered}
                className={`w-full rounded-xl p-3.5 text-left text-sm font-medium transition-all ${style}`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-foreground/90 leading-snug">{option}</span>
                  {answered && idx === question.correctIndex && (
                    <CheckCircle className="w-5 h-5 text-success ml-auto shrink-0" />
                  )}
                  {answered && idx === selectedAnswer && idx !== question.correctIndex && (
                    <XCircle className="w-5 h-5 text-destructive ml-auto shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Next button */}
        {answered && (
          <Button onClick={handleNext} size="lg" className="w-full rounded-xl animate-fade-in">
            {currentQ + 1 >= questions.length ? "See Results" : "Next Question"}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}
