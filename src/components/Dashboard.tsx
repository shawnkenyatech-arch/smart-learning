import React, { useState, useEffect } from "react";
import { StudentProgress, Course, Badge } from "../types";
import { ACHIEVEMENT_BADGES } from "../data/courses";
import { GRADE_OPTIONS, SUBJECT_OPTIONS } from "../data/kenyanSyllabus";
import { Award, Flame, Calendar, Clock, Trophy, BookOpen, GraduationCap, CheckCircle2, User, Printer, Sparkles, CheckSquare, ListTodo, Wallet, AlertCircle } from "lucide-react";

interface DashboardProps {
  progress: StudentProgress;
  courses: Course[];
  onUpdateUserName: (name: string) => void;
  onResetProgress: () => void;
  user: any;
}

export default function Dashboard({ progress, courses, onUpdateUserName, onResetProgress, user }: DashboardProps) {
  const [userNameInput, setUserNameInput] = useState(progress.userName);
  const [selectedCertificateCourse, setSelectedCertificateCourse] = useState<string | null>(null);
  const [paymentSummary, setPaymentSummary] = useState<any>(null);
  const [loadingPayments, setLoadingPayments] = useState(false);

  useEffect(() => {
    // Fetch payment summary for students
    if (user?.role === 'student') {
      const fetchPaymentSummary = async () => {
        setLoadingPayments(true);
        try {
          const response = await fetch('http://127.0.0.1:8000/api/admin/profile/payment_summary/', {
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
          });
          if (response.ok) {
            const data = await response.json();
            setPaymentSummary(data);
          }
        } catch (error) {
          console.error('Error fetching payment summary:', error);
        } finally {
          setLoadingPayments(false);
        }
      };
      fetchPaymentSummary();
    }
  }, [user]);

  const handleNameChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userNameInput.trim()) {
      onUpdateUserName(userNameInput.trim());
    }
  };

  // Find courses that are 100% completed by checking if all their lesson IDs are in progress.
  const completedCourses = courses.filter((course) => {
    return course.lessons.every((lesson) => progress.completedLessons.includes(lesson.id));
  });

  const getCourseProgressPercentage = (course: Course) => {
    const total = course.lessons.length;
    if (total === 0) return 0;
    const completed = course.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
    return Math.round((completed / total) * 100);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Upper Grid: Statistics and Profile edit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Profile Card */}
        <div className="bg-[#161B22] border border-white/5 p-6 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-700 flex items-center justify-center font-display font-bold text-white text-lg shadow-md shadow-indigo-500/10">
                <User className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Student Profile</span>
                <h3 className="font-display font-bold text-white text-base leading-tight">
                  {progress.userName || "Scholar"}
                </h3>
                {user?.studentClass && (
                  <p className="text-[10px] text-indigo-400 font-semibold mt-0.5">
                    Class: {GRADE_OPTIONS.find(g => g.id === user.studentClass)?.label || user.studentClass}
                  </p>
                )}
              </div>
            </div>

            {user?.subjectCombination && user.subjectCombination.length > 0 && (
              <div className="bg-[#0D1117]/60 border border-white/5 rounded-xl p-3 space-y-1.5">
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Subject Combination</p>
                <div className="flex flex-wrap gap-1">
                  {user.subjectCombination.map((subId: string) => {
                    const label = SUBJECT_OPTIONS.find(s => s.id === subId)?.label || subId;
                    return (
                      <span key={subId} className="bg-indigo-950/40 text-indigo-300 border border-indigo-500/10 px-2 py-0.5 rounded-md text-[9px] font-medium">
                        {label.split(" (")[0]}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-slate-400 text-xs leading-relaxed">
              Define your custom name below to display on certified PDFs and academic course achievements.
            </p>
          </div>

          <form onSubmit={handleNameChangeSubmit} className="flex gap-2">
            <input
              type="text"
              value={userNameInput}
              onChange={(e) => setUserNameInput(e.target.value)}
              placeholder="e.g. Evelyn Carter"
              className="flex-1 bg-[#0D1117] border border-white/5 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-500/10 cursor-pointer shrink-0"
            >
              Update
            </button>
          </form>
        </div>

        {/* Stats Grid */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">

          {/* Flame Streak */}
          <div className="bg-[#161B22] border border-white/5 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-orange-950/30 border border-orange-500/20 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <div className="mt-4">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Study Streak</p>
              <p className="text-2xl font-display font-bold text-white">{progress.currentStreak} Days</p>
            </div>
          </div>

          {/* Points / Exp */}
          <div className="bg-[#161B22] border border-white/5 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-indigo-950/30 border border-indigo-500/20 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="mt-4">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Mastery Points</p>
              <p className="text-2xl font-display font-bold text-white">{progress.points} PTS</p>
            </div>
          </div>

          {/* Payment Balance (for students) */}
          {user?.role === 'student' && (
            <div className="bg-[#161B22] border border-white/5 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="mt-4">
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Payment Balance</p>
                {loadingPayments ? (
                  <p className="text-lg font-display font-bold text-slate-400">Loading...</p>
                ) : paymentSummary ? (
                  <div>
                    <p className="text-2xl font-display font-bold text-white">
                      KES {paymentSummary.total_balance?.toFixed(2) || '0.00'}
                    </p>
                    {paymentSummary.pending_payment_classes > 0 && (
                      <p className="text-[9px] text-amber-400 font-semibold mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {paymentSummary.pending_payment_classes} pending
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-2xl font-display font-bold text-white">KES 0.00</p>
                )}
              </div>
            </div>
          )}

          {/* Lessons completed */}
          <div className="bg-[#161B22] border border-white/5 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-blue-950/30 border border-blue-500/20 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-blue-400" />
            </div>
            <div className="mt-4">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Completed Lessons</p>
              <p className="text-2xl font-display font-bold text-white">
                {progress.completedLessons.length} / {courses.flatMap((c) => c.lessons).length}
              </p>
            </div>
          </div>

          {/* Badges Count */}
          <div className="bg-[#161B22] border border-white/5 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-950/30 border border-amber-500/20 flex items-center justify-center">
              <Award className="w-5 h-5 text-amber-400" />
            </div>
            <div className="mt-4">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Badges Earned</p>
              <p className="text-2xl font-display font-bold text-white">
                {progress.badges.length} / {ACHIEVEMENT_BADGES.length}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Main Core Dashboard Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Course Progress list and Study Goals */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#161B22] border border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-display font-bold text-white text-sm flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              <span>Registered Subject Progress</span>
            </h3>

            <div className="space-y-4">
              {courses.map((course) => {
                const percentage = getCourseProgressPercentage(course);
                const isFinished = percentage === 100;
                return (
                  <div key={course.id} className="border border-white/5 bg-[#0D1117]/30 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-bold text-white leading-tight">{course.title}</h4>
                        <span className="text-[10px] text-slate-400 font-medium">{course.category}</span>
                      </div>
                      <span className={`text-[11px] font-bold ${isFinished ? "text-emerald-400" : "text-indigo-400"}`}>
                        {percentage}%
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-[#0D1117] overflow-hidden">
                      <div
                        style={{ width: `${percentage}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${isFinished ? "bg-emerald-500" : "bg-indigo-600"
                          }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Goals Checkoff */}
          <div className="bg-[#161B22] border border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-display font-bold text-white text-sm flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-indigo-400" />
              <span>Interactive Study Checklist</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3 bg-[#0D1117]/30 border border-white/5 rounded-xl text-xs">
                <CheckSquare className={`w-4 h-4 shrink-0 ${progress.completedLessons.length > 0 ? "text-emerald-500" : "text-slate-600"}`} />
                <div>
                  <p className="font-bold text-slate-200">Attend a Lecture</p>
                  <p className="text-[10px] text-slate-500">Complete any video lesson</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-[#0D1117]/30 border border-white/5 rounded-xl text-xs">
                <CheckSquare className={`w-4 h-4 shrink-0 ${progress.badges.includes("ai_learner") ? "text-emerald-500" : "text-slate-600"}`} />
                <div>
                  <p className="font-bold text-slate-200">Q&A Dialogue</p>
                  <p className="text-[10px] text-slate-500">Ask the Professor questions</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-[#0D1117]/30 border border-white/5 rounded-xl text-xs">
                <CheckSquare className={`w-4 h-4 shrink-0 ${progress.badges.includes("quiz_master") ? "text-emerald-500" : "text-slate-600"}`} />
                <div>
                  <p className="font-bold text-slate-200">Perfect Score Badge</p>
                  <p className="text-[10px] text-slate-500">Achieve 100% on any interactive quiz</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-[#0D1117]/30 border border-white/5 rounded-xl text-xs">
                <CheckSquare className={`w-4 h-4 shrink-0 ${completedCourses.length > 0 ? "text-emerald-500" : "text-slate-600"}`} />
                <div>
                  <p className="font-bold text-slate-200">Earn a Graduation Certificate</p>
                  <p className="text-[10px] text-slate-500">Complete all courses in a curriculum</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Achievements / Badges List */}
        <div className="space-y-6">
          <div className="bg-[#161B22] border border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-display font-bold text-white text-sm flex items-center gap-2">
              <Trophy className="w-5 h-5 text-indigo-400" />
              <span>Achievement Badges</span>
            </h3>

            <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
              {ACHIEVEMENT_BADGES.map((badge) => {
                const isEarned = progress.badges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`flex items-center gap-3.5 p-3 rounded-xl border transition-all ${isEarned
                      ? "bg-[#0D1117]/30 border-white/5"
                      : "bg-transparent border-white/5 opacity-40"
                      }`}
                  >
                    {/* Badge Icon Circle */}
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm bg-gradient-to-tr ${isEarned ? badge.color : "from-slate-700 to-slate-800"
                        }`}
                    >
                      <Award className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold ${isEarned ? "text-slate-200" : "text-slate-500"}`}>
                          {badge.title}
                        </span>
                        {isEarned && (
                          <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold text-[8px] px-1.5 py-0.5 rounded-full uppercase">
                            Earned
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal line-clamp-2">
                        {badge.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reset Progress utility */}
          <div className="p-4 bg-[#0D1117]/40 border border-white/5 rounded-2xl flex flex-col justify-between gap-3 text-center">
            <p className="text-[11px] text-slate-400 leading-normal">
              Want to start your academic path fresh? This clears your stored video logs, streak trackers, and achievement files.
            </p>
            <button
              onClick={() => {
                if (confirm("Are you sure you want to reset your academic progress? This cannot be undone.")) {
                  onResetProgress();
                }
              }}
              className="w-full text-xs font-semibold py-2 rounded-xl bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 border border-rose-500/20 transition-colors cursor-pointer"
            >
              Reset All Study Progress
            </button>
          </div>
        </div>
      </div>

      {/* Graduation Certificates Hub */}
      <div className="bg-[#161B22] border border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-display font-bold text-white text-sm flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-400 animate-bounce" />
          <span>Graduation Certificate Vault</span>
        </h3>

        {completedCourses.length > 0 ? (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {completedCourses.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCertificateCourse(c.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${selectedCertificateCourse === c.id
                    ? "bg-indigo-600 text-white border-transparent shadow-md"
                    : "bg-indigo-950/30 text-indigo-300 border border-indigo-500/20 hover:bg-indigo-950/60"
                    }`}
                >
                  {c.title}
                </button>
              ))}
            </div>

            {/* Render Certificate */}
            {selectedCertificateCourse && (
              (() => {
                const activeCourse = courses.find((c) => c.id === selectedCertificateCourse);
                if (!activeCourse) return null;
                return (
                  <div className="space-y-4">
                    {/* Visual Printable Certificate container */}
                    <div
                      id="printable-certificate"
                      className="border-[14px] border-double border-amber-800 p-8 md:p-12 rounded-lg bg-amber-50/20 shadow-inner max-w-4xl mx-auto flex flex-col justify-between text-center relative overflow-hidden"
                    >
                      {/* Artistic certificate watermarks */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
                        <GraduationCap className="w-96 h-96 text-amber-900" />
                      </div>

                      <div className="space-y-4 relative z-10">
                        {/* Academy Title Header */}
                        <div className="space-y-1">
                          <h2 className="font-display font-bold text-amber-900 text-lg uppercase tracking-wider">
                            Interactive Video Teaching Academy
                          </h2>
                          <div className="h-[2px] w-48 bg-amber-800 mx-auto" />
                          <p className="text-[10px] text-amber-800/80 uppercase font-semibold">Verified AI Scholar Curriculum</p>
                        </div>

                        {/* Certificate Main Title */}
                        <div className="space-y-2">
                          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
                            CERTIFICATE OF ACHIEVEMENT
                          </h1>
                          <p className="text-xs text-slate-500 italic">This is proud academic honor presented to</p>
                        </div>

                        {/* Scholar's name */}
                        <div className="py-2">
                          <span className="font-display text-xl md:text-2xl font-bold text-amber-950 border-b-2 border-amber-900 pb-1 px-8">
                            {progress.userName || "Distinguished Scholar"}
                          </span>
                        </div>

                        {/* Completion message */}
                        <div className="max-w-md mx-auto space-y-1">
                          <p className="text-xs text-slate-600 leading-relaxed">
                            for demonstrating absolute conceptual mastery and successfully completing all rigorous video-modules and interactive checks in the curriculum:
                          </p>
                          <p className="font-display text-base font-bold text-slate-900">
                            {activeCourse.title}
                          </p>
                        </div>

                        {/* Bottom Signatures */}
                        <div className="grid grid-cols-2 gap-8 pt-6 text-xs max-w-xl mx-auto">
                          <div className="flex flex-col items-center justify-end">
                            <span className="font-serif italic text-sm text-slate-700">Dr. Evelyn Vance</span>
                            <div className="w-36 h-[1px] bg-slate-300 mt-1 mb-1" />
                            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Chief Academic Officer</span>
                          </div>

                          <div className="flex flex-col items-center justify-end">
                            <span className="font-serif italic text-sm text-slate-700">System AI Vance</span>
                            <div className="w-36 h-[1px] bg-slate-300 mt-1 mb-1" />
                            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Verified Blockchain Auditor</span>
                          </div>
                        </div>

                        {/* Official Seal badge */}
                        <div className="flex justify-center pt-4">
                          <div className="w-14 h-14 rounded-full border-4 border-amber-600 bg-amber-500 text-amber-50 flex items-center justify-center shadow-md select-none transform rotate-12">
                            <Sparkles className="w-7 h-7" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <button
                        onClick={handlePrint}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-750 text-white font-bold text-xs shadow-md shadow-amber-500/10 transition-all cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print or Save as PDF Certificate</span>
                      </button>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        ) : (
          <div className="py-8 text-center bg-[#0D1117]/30 border border-dashed border-white/5 rounded-2xl p-6">
            <GraduationCap className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 font-medium text-xs leading-normal">
              No graduation certificates unlocked yet. <br />
              <span className="text-indigo-400 font-semibold">Finish 100% of the lessons</span> in any course to unlock your official verified certificate!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
