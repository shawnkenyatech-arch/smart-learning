import React, { useState } from "react";
import { GRADE_OPTIONS, SUBJECT_OPTIONS } from "../data/kenyanSyllabus";
import {
  GraduationCap,
  BookOpen,
  Languages,
  Zap,
  FlaskConical,
  Sprout,
  Dna,
  Library,
  Globe,
  Heart,
  Moon,
  Laptop,
  TrendingUp,
  Music,
  Palette,
  Calculator,
  Compass,
  CheckCircle,
  Sparkles,
  Award
} from "lucide-react";

// Helper to match icon string to Lucide component
const renderSubjectIcon = (iconName: string, className: string = "w-4 h-4") => {
  switch (iconName) {
    case "Calculator": return <Calculator className={className} />;
    case "Languages": return <Languages className={className} />;
    case "Zap": return <Zap className={className} />;
    case "BookOpen": return <BookOpen className={className} />;
    case "FlaskConical": return <FlaskConical className={className} />;
    case "Sprout": return <Sprout className={className} />;
    case "Dna": return <Dna className={className} />;
    case "Library": return <Library className={className} />;
    case "Globe": return <Globe className={className} />;
    case "Heart": return <Heart className={className} />;
    case "Moon": return <Moon className={className} />;
    case "Laptop": return <Laptop className={className} />;
    case "TrendingUp": return <TrendingUp className={className} />;
    case "Music": return <Music className={className} />;
    case "Palette": return <Palette className={className} />;
    default: return <BookOpen className={className} />;
  }
};

interface KenyanCurriculumSelectorProps {
  selectedGradeId: string;
  setSelectedGradeId: (gradeId: string) => void;
  selectedSubjectId: string;
  setSelectedSubjectId: (subjectId: string) => void;
  userRole?: string;
  userGrade?: string;
}

export default function KenyanCurriculumSelector({
  selectedGradeId,
  setSelectedGradeId,
  selectedSubjectId,
  setSelectedSubjectId,
  userRole,
  userGrade,
}: KenyanCurriculumSelectorProps) {
  // Tab for controlling whether the user is focusing on Classes or Subjects in the quick-selection layout
  const [activeSelectorView, setActiveSelectorView] = useState<"grades" | "subjects">("grades");

  // Students cannot change their grade - it's locked to their assigned grade
  const isGradeLocked = userRole === 'student' && userGrade;

  const activeGradeObj = GRADE_OPTIONS.find((g) => g.id === selectedGradeId);
  const activeSubjectObj = SUBJECT_OPTIONS.find((s) => s.id === selectedSubjectId);

  return (
    <div id="kenyan-curriculum-portal" className="bg-[#161B22] border border-white/5 p-6 rounded-2xl space-y-6 shadow-xl">
      {/* Header section with badge */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>KICD National Curriculum Portal (Kenya)</span>
          </div>
          <h2 className="font-display font-extrabold text-lg text-white leading-tight">
            CBC & 8-4-4 Digital Academy
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Choose your learning path by class grade level or specialized subject.
          </p>
        </div>

        {/* Selected status summary badge */}
        <div className="flex flex-wrap gap-2">
          <div className="bg-[#0D1117] border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs text-indigo-400 font-bold shadow-md">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span>Grade: {activeGradeObj ? activeGradeObj.label.split(" (")[0] : "Grade 10"}</span>
          </div>
          <div className="bg-[#0D1117] border border-white/10 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs text-rose-400 font-bold shadow-md">
            {activeSubjectObj && renderSubjectIcon(activeSubjectObj.icon, "w-3.5 h-3.5")}
            <span>Subject: {activeSubjectObj ? activeSubjectObj.label.split(" (")[0] : "Mathematics"}</span>
          </div>
        </div>
      </div>

      {/* Selector Tabs: Toggle between Grades/Classes and Subjects selection views */}
      <div className="flex border-b border-white/5 p-1 bg-[#0D1117] rounded-xl max-w-md">
        <button
          onClick={() => setActiveSelectorView("grades")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeSelectorView === "grades"
            ? "bg-indigo-600 text-white shadow-md"
            : "text-slate-400 hover:text-white"
            }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Choose Class / Grade</span>
        </button>
        <button
          onClick={() => setActiveSelectorView("subjects")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeSelectorView === "subjects"
            ? "bg-indigo-600 text-white shadow-md"
            : "text-slate-400 hover:text-white"
            }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Choose Learning Subject</span>
        </button>
      </div>

      {/* Grid of Choices based on selected selector view */}
      {activeSelectorView === "grades" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 animate-fade-in">
          {isGradeLocked ? (
            // Show only the student's locked grade
            <div className="col-span-full">
              <div className="bg-indigo-950/40 border border-indigo-500 ring-1 ring-indigo-500 shadow-lg p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  <div>
                    <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider mb-2 ${userGrade?.startsWith("grade") ? "bg-teal-500/20 text-teal-300" : "bg-purple-500/20 text-purple-300"
                      }`}>
                      {userGrade?.startsWith("grade") ? "CBC" : "8-4-4"}
                    </span>
                    <p className="text-sm font-bold font-display text-white">
                      {GRADE_OPTIONS.find(g => g.id === userGrade)?.label || userGrade}
                    </p>
                    <p className="text-xs text-indigo-300 mt-1">Your assigned grade (locked)</p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-indigo-400 ml-auto" />
                </div>
              </div>
            </div>
          ) : (
            // Show all grades for non-students
            GRADE_OPTIONS.map((grade) => {
              const isSelected = selectedGradeId === grade.id;
              const isCBC = grade.id.startsWith("grade");
              return (
                <button
                  key={grade.id}
                  onClick={() => setSelectedGradeId(grade.id)}
                  className={`relative flex flex-col justify-between p-3.5 rounded-xl border text-left transition-all duration-300 hover:border-indigo-500/40 cursor-pointer ${isSelected
                    ? "bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500 shadow-lg text-white"
                    : "bg-[#0D1117] border-white/5 text-slate-300 hover:text-white"
                    }`}
                >
                  <div>
                    <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider mb-2 ${isCBC ? "bg-teal-500/20 text-teal-300" : "bg-purple-500/20 text-purple-300"
                      }`}>
                      {isCBC ? "CBC" : "8-4-4"}
                    </span>
                    <p className="text-xs font-bold font-display">{grade.label}</p>
                  </div>
                  {isSelected && (
                    <div className="absolute bottom-2.5 right-2.5">
                      <CheckCircle className="w-4 h-4 text-indigo-400" />
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 animate-fade-in">
          {SUBJECT_OPTIONS.map((sub) => {
            const isSelected = selectedSubjectId === sub.id;
            const isPriority = ["mathematics", "kiswahili", "physics", "english", "chemistry", "agriculture"].includes(sub.id);
            return (
              <button
                key={sub.id}
                onClick={() => setSelectedSubjectId(sub.id)}
                className={`relative flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-300 hover:border-indigo-500/40 cursor-pointer ${isSelected
                  ? "bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500 shadow-lg text-white"
                  : "bg-[#0D1117] border-white/5 text-slate-300 hover:text-white"
                  }`}
              >
                <div className={`p-2 rounded-lg ${isSelected ? "bg-indigo-600/30 text-indigo-300" : "bg-white/5 text-slate-400"
                  }`}>
                  {renderSubjectIcon(sub.icon, "w-4 h-4")}
                </div>
                <div className="pr-6">
                  <p className="text-xs font-bold leading-tight">{sub.label.split(" (")[0]}</p>
                  {isPriority && (
                    <span className="text-[8px] text-amber-400 font-semibold font-mono uppercase tracking-wider">
                      Core Syllabus
                    </span>
                  )}
                </div>
                {isSelected && (
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Curriculum Verification Footnote */}
      <div className="bg-[#0D1117] border border-white/5 p-3 rounded-xl flex items-center justify-between text-[10px] text-slate-500">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Each selection dynamically customizes lesson topics, textbook resources, and interactive AI practice quizzes.</span>
        </div>
        <span className="font-mono text-[9px] uppercase font-bold tracking-wider text-slate-600 bg-white/5 px-2 py-0.5 rounded">
          Syllabus Match: Verified
        </span>
      </div>
    </div>
  );
}
