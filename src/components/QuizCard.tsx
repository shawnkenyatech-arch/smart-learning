import React, { useState } from "react";
import { QuizQuestion } from "../types";
import { HelpCircle, CheckCircle, XCircle, Sparkles, AlertCircle, RefreshCw, GraduationCap, ChevronRight } from "lucide-react";

interface QuizCardProps {
  questions: QuizQuestion[];
  courseTitle: string;
  onComplete: (score: number) => void;
  onClose?: () => void;
  isTimestampQuiz?: boolean;
}

export default function QuizCard({ questions, courseTitle, onComplete, onClose, isTimestampQuiz = false }: QuizCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [aiExplanation, setAiExplanation] = useState<string>("");
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const currentQuestion = questions[currentIndex];

  if (!currentQuestion) {
    return null;
  }

  const handleSelectOption = (index: number) => {
    if (isSubmitted) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isSubmitted) return;

    setIsSubmitted(true);
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    if (isCorrect) {
      setCorrectAnswersCount((prev) => prev + 1);
    }
  };

  const handleAskAiExplanation = async () => {
    if (selectedOption === null) return;
    setIsLoadingAi(true);
    setAiExplanation("");

    try {
      const response = await fetch("/api/explain-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion.question,
          options: currentQuestion.options,
          selectedAnswer: currentQuestion.options[selectedOption],
          correctAnswer: currentQuestion.options[currentQuestion.correctIndex],
          courseTitle,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setAiExplanation(data.explanation);
      } else {
        setAiExplanation("Sorry, I encountered an issue while formulating the explanation. Please try again.");
      }
    } catch (error) {
      console.error("Error fetching AI explanation:", error);
      setAiExplanation("Unable to connect to the AI Teacher. Please check your network or secrets configuration.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleNext = () => {
    // Save current states and move forward
    const nextIndex = currentIndex + 1;
    setSelectedOption(null);
    setIsSubmitted(false);
    setAiExplanation("");

    if (nextIndex < questions.length) {
      setCurrentIndex(nextIndex);
    } else {
      // Finished all questions!
      const total = questions.length;
      const finalScore = Math.round((correctAnswersCount / total) * 100);
      onComplete(finalScore);
    }
  };

  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="bg-[#161B22] rounded-2xl border border-white/5 overflow-hidden shadow-md flex flex-col h-full animate-fade-in">
      {/* Header Info */}
      <div className="bg-[#0D1117] border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-400 animate-pulse" />
          <span className="font-display font-bold text-sm text-white">
            {isTimestampQuiz ? "Concept Checkpoint" : `AI Quiz: Question ${currentIndex + 1} of ${questions.length}`}
          </span>
        </div>
        <div className="bg-indigo-950/40 text-indigo-300 border border-indigo-500/20 text-xs font-bold px-2.5 py-1 rounded-full">
          {Math.round(((currentIndex) / questions.length) * 100)}% Complete
        </div>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-6">
        {/* Question Text */}
        <h4 className="text-white font-semibold text-base leading-snug">
          {currentQuestion.question}
        </h4>

        {/* Options List */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedOption === index;
            const isCorrect = currentQuestion.correctIndex === index;
            
            let cardStyle = "border-white/10 hover:bg-[#1f2631]/60 hover:border-white/20 text-slate-300";
            let indicator = null;

            if (isSelected && !isSubmitted) {
              cardStyle = "border-indigo-500 bg-indigo-950/40 text-indigo-200";
            } else if (isSubmitted) {
              if (isCorrect) {
                cardStyle = "border-emerald-500 bg-emerald-950/40 text-emerald-200 font-medium";
                indicator = <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />;
              } else if (isSelected && !isCorrect) {
                cardStyle = "border-rose-500 bg-rose-950/40 text-rose-200";
                indicator = <XCircle className="w-4 h-4 text-rose-400 shrink-0" />;
              } else {
                cardStyle = "border-white/5 opacity-40 bg-transparent text-slate-500";
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleSelectOption(index)}
                disabled={isSubmitted}
                className={`w-full text-left p-4 rounded-xl border text-xs leading-relaxed transition-all flex items-center justify-between gap-3 cursor-pointer ${cardStyle}`}
              >
                <span>{option}</span>
                {indicator}
              </button>
            );
          })}
        </div>

        {/* Instant Teacher Explanations */}
        {isSubmitted && (
          <div className="mt-4 p-4 rounded-xl bg-[#0D1117]/60 border border-white/5 text-xs text-slate-400 leading-relaxed space-y-3">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-200">Explanation: </span>
                {currentQuestion.explanation}
              </div>
            </div>

            {/* Ask AI Teacher Button */}
            {!aiExplanation && (
              <button
                onClick={handleAskAiExplanation}
                disabled={isLoadingAi}
                className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] transition-all cursor-pointer border border-transparent disabled:opacity-50"
              >
                {isLoadingAi ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Professor is writing explanation...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI Professor for a deep explanation</span>
                  </>
                )}
              </button>
            )}

            {/* Render AI Detailed response */}
            {aiExplanation && (
              <div className="mt-3 p-3.5 rounded-xl bg-indigo-950/20 border border-indigo-500/20 text-[11px] text-slate-300 space-y-2 relative">
                <div className="flex items-center gap-1.5 font-bold text-indigo-300 text-xs border-b border-indigo-500/20 pb-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Deep Insight by Professor Vance</span>
                </div>
                <div className="whitespace-pre-line leading-relaxed italic text-slate-400">
                  {aiExplanation}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons Footer */}
      <div className="bg-[#0D1117] border-t border-white/5 px-6 py-4 flex items-center justify-end gap-3">
        {onClose && (
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:bg-white/5 transition-all cursor-pointer"
          >
            Skip Quiz
          </button>
        )}

        {!isSubmitted ? (
          <button
            onClick={handleSubmitAnswer}
            disabled={selectedOption === null}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800/60 text-white font-bold text-xs shadow-md shadow-indigo-600/10 transition-all cursor-pointer disabled:text-slate-600 disabled:shadow-none"
          >
            Submit Answer
          </button>
        ) : (
          <button
            onClick={isTimestampQuiz ? () => onComplete(selectedOption === currentQuestion.correctIndex ? 100 : 0) : handleNext}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-500/10 transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>{isTimestampQuiz ? "Resume Lesson" : isLastQuestion ? "Submit Quiz" : "Next Question"}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
