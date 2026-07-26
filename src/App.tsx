import React, { useState, useEffect, useRef } from "react";
import { Course, StudentProgress, QuizQuestion, Badge } from "./types";
import { COURSES_DATA, ACHIEVEMENT_BADGES } from "./data/courses";
import CourseSelector from "./components/CourseSelector";
import KenyanCurriculumSelector from "./components/KenyanCurriculumSelector";
import { getKenyanCourseFor } from "./data/kenyanSyllabus";
import VideoPlayer from "./components/VideoPlayer";
import ChatPanel from "./components/ChatPanel";
import Dashboard from "./components/Dashboard";
import QuizCard from "./components/QuizCard";
import AuthPortal from "./components/AuthPortal";
import LiveClassroom from "./components/LiveClassroom";
import TrackScheduler from "./components/TrackScheduler";
import TeacherLiveControl from "./components/TeacherLiveControl";
import TeacherProfileSettings from "./components/TeacherProfileSettings";
import AdminSettings from "./components/AdminSettings";
import DeveloperPortal from "./components/DeveloperPortal";
import LatestClasses from "./components/LatestClasses";
import { GraduationCap, Award, BookOpen, Flame, Cpu, Layout, Sparkles, CheckCircle, RefreshCw, HelpCircle, ArrowRight, Calendar, LogOut, MessageSquare, Video, User, ShieldCheck, Download } from "lucide-react";
import { authAPI, progressAPI, quizAPI, chatAPI, liveAPI, coursesAPI, createWebSocketConnection } from "./utils/api";

interface AuthUser {
  name: string;
  phone: string;
  avatar: string;
  role: "student" | "teacher" | "admin" | "developer";
  isLoggedIn: boolean;
  studentClass?: string;
  subjectCombination?: string[];
  grade?: string;
  curriculum?: string;
}

const INITIAL_PROGRESS: StudentProgress = {
  userId: "student-1",
  userName: "Scholar",
  currentStreak: 3,
  points: 150,
  completedLessons: [],
  completedQuizzes: {},
  passedCourses: [],
  dailyStudyTime: {},
  badges: ["first_step"],
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"learn" | "live" | "dashboard" | "teacher-live" | "teacher-profile" | "admin-settings" | "developer-portal">("learn");
  const [selectedGradeId, setSelectedGradeId] = useState<string>("grade-10");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("mathematics");
  const [isLiveActive, setIsLiveActive] = useState<boolean>(true);
  const [liveTitle, setLiveTitle] = useState<string>("Software Architectures & React Lifecycles");
  const [activePoll, setActivePoll] = useState<any>(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [activeCourseId, setActiveCourseId] = useState<string>("");
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(0);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [paymentSummary, setPaymentSummary] = useState<any>(null);

  // Load authenticated user state
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("teaching_academy_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error reading authenticated user:", e);
      }
    }
    return null;
  });

  // Computed active course
  const activeCourse = courses.find(c => c.id === activeCourseId) || courses[0];
  const activeLesson = activeCourse?.lessons?.[activeLessonIndex];

  // Fetch courses from Django backend
  useEffect(() => {
    setCoursesLoading(true);

    const fetchCourses = async () => {
      try {
        // Fetch courses filtered by curriculum and grade if available
        const data = await coursesAPI.list({
          curriculum: user?.curriculum,
          grade: user?.grade
        });

        if (data && data.length > 0) {
          // Convert Django course format to frontend format
          const formattedCourses = data.map((c: any) => ({
            id: String(c.id),
            title: c.title,
            category: c.category,
            difficulty: 'Intermediate',
            instructor: c.instructor,
            thumbnail: c.thumbnail || 'from-blue-600 to-indigo-900',
            description: c.description,
            totalDuration: `${c.lessons?.reduce((acc: number, l: any) => acc + l.duration, 0) || 0} secs`,
            lessons: c.lessons?.map((l: any) => ({
              id: String(l.id),
              title: l.title,
              description: l.description,
              videoUrl: l.video_url,
              duration: l.duration,
              timestampQuizzes: l.quizzes?.map((q: any) => ({
                id: String(q.id),
                timestamp: q.timestamp,
                question: q.question,
                options: q.options,
                correctIndex: q.correct_index,
                explanation: q.explanation
              })) || []
            })) || []
          }));

          setCourses(formattedCourses);

          // Set first course as active if none selected
          if (!activeCourseId && formattedCourses.length > 0) {
            setActiveCourseId(formattedCourses[0].id);
          }
        } else {
          // Fallback to local demo data if backend has no courses
          const initialKenyan = getKenyanCourseFor(selectedGradeId, selectedSubjectId);
          setCourses([initialKenyan, ...COURSES_DATA]);
          if (!activeCourseId) {
            setActiveCourseId(initialKenyan.id);
          }
        }
      } catch (error) {
        console.error("Error fetching courses from backend:", error);
        // Fallback to local demo data on error
        const initialKenyan = getKenyanCourseFor(selectedGradeId, selectedSubjectId);
        setCourses([initialKenyan, ...COURSES_DATA]);
        if (!activeCourseId) {
          setActiveCourseId(initialKenyan.id);
        }
      } finally {
        setCoursesLoading(false);
      }
    };

    fetchCourses();
  }, [user?.curriculum, user?.grade]);

  useEffect(() => {
    if (user?.role === "student" && user.grade) {
      setSelectedGradeId(user.grade);
    }
  }, [user?.role, user?.grade]);

  useEffect(() => {
    if (!user?.phone) return;

    const fetchPaymentSummary = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/classes/classes/payment_summary/`, {
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          setPaymentSummary(data);
        }
      } catch (error) {
        console.error("Error loading payment summary:", error);
      }
    };

    fetchPaymentSummary();
  }, [user?.phone, user?.role]);

  // Load progress from LocalStorage or fallback to initial
  const [progress, setProgress] = useState<StudentProgress>(() => {
    const saved = localStorage.getItem("edulearn_progress_v1");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed;
      } catch (e) {
        console.error("Error reading progress:", e);
      }
    }
    return INITIAL_PROGRESS;
  });

  // Load progress from server when user changes
  useEffect(() => {
    if (user && user.phone) {
      progressAPI.getUserProgress()
        .then((data) => {
          if (data && data.length > 0) {
            // Convert Django progress format to frontend format
            const serverProgress = data[0];
            setProgress((prev) => ({
              ...prev,
              userId: String(serverProgress.user),
              userName: user.name,
              completedLessons: serverProgress.completed_lessons.map(String),
              completedQuizzes: Object.fromEntries(
                Object.entries(serverProgress.quiz_scores || {}).map(([k, v]) => [String(k), v])
              ),
              points: serverProgress.user?.mastery_points || prev.points,
              currentStreak: serverProgress.user?.study_streak || prev.currentStreak,
            }));
          }
        })
        .catch((e) => console.error("Error loading server progress:", e));
    }
  }, [user]);

  // Keep progress user name synchronized with user state if logged in
  useEffect(() => {
    if (user && progress.userName !== user.name) {
      setProgress((prev) => ({ ...prev, userName: user.name }));
    }
  }, [user]);


  // Track active player playing coordinates for Live Q&A sync
  const [currentTime, setCurrentTime] = useState(0);

  // AI Generated Custom Quiz state
  const [generatedQuizQuestions, setGeneratedQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizError, setQuizError] = useState("");
  const saveProgressTimerRef = useRef<number | null>(null);

  // Persist progress changes to localStorage and Server database with a small debounce
  useEffect(() => {
    localStorage.setItem("edulearn_progress_v1", JSON.stringify(progress));

    if (saveProgressTimerRef.current) {
      window.clearTimeout(saveProgressTimerRef.current);
    }

    if (!user || !user.phone || !activeCourseId) {
      return;
    }

    saveProgressTimerRef.current = window.setTimeout(() => {
      progressAPI.update(parseInt(activeCourseId), {
        completed_lessons: progress.completedLessons.map(id => parseInt(id)),
        completed_quizzes: progress.completedQuizzes ? Object.keys(progress.completedQuizzes).map(id => parseInt(id)) : [],
        quiz_scores: progress.completedQuizzes ? Object.fromEntries(
          Object.entries(progress.completedQuizzes).map(([k, v]) => [parseInt(k), v as number])
        ) : {},
        last_position: currentTime,
      }).catch((e) => console.error("Error saving progress to server:", e));
    }, 600);

    return () => {
      if (saveProgressTimerRef.current) {
        window.clearTimeout(saveProgressTimerRef.current);
      }
    };
  }, [progress, user, activeCourseId, currentTime]);

  const handleSelectCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    setActiveLessonIndex(0);
    setGeneratedQuizQuestions(null);
    setQuizError("");
  };

  const handleActiveTimeChange = (seconds: number) => {
    setCurrentTime(seconds);
  };

  // Triggers when a student successfully answers a checkpoint pop-up quiz
  const handleCompleteQuiz = (quizId: string, score: number) => {
    setProgress((prev) => {
      const updatedQuizzes = { ...prev.completedQuizzes, [quizId]: score };
      let newPoints = prev.points + 40; // award points for answering interactive quiz
      const newBadges = [...prev.badges];

      // Perfect Score Badge check
      if (score === 100 && !newBadges.includes("quiz_master")) {
        newBadges.push("quiz_master");
        newPoints += 100;
      }

      return {
        ...prev,
        completedQuizzes: updatedQuizzes,
        points: newPoints,
        badges: newBadges,
      };
    });
  };

  // Triggers when the active video finishes
  const handleCompleteLesson = () => {
    const lessonId = activeLesson.id;
    if (progress.completedLessons.includes(lessonId)) return;

    setProgress((prev) => {
      const updatedLessons = [...prev.completedLessons, lessonId];
      let newPoints = prev.points + 100; // Lesson finished points
      const newBadges = [...prev.badges];

      // Check if this is the first complete lesson
      if (updatedLessons.length === 1 && !newBadges.includes("first_step")) {
        newBadges.push("first_step");
        newPoints += 50;
      }

      // Check for Course Graduation badges
      const checkCourseGraduation = (courseId: string, badgeId: string) => {
        const course = courses.find((c) => c.id === courseId);
        if (course && !newBadges.includes(badgeId)) {
          const finishedAll = course.lessons.every((lesson) => updatedLessons.includes(lesson.id));
          if (finishedAll) {
            newBadges.push(badgeId);
          }
        }
      };

      checkCourseGraduation("web-dev-101", "course_grad_web");
      checkCourseGraduation("astrophysics-201", "course_grad_astro");
      checkCourseGraduation("machine-learning-301", "course_grad_ml");

      return {
        ...prev,
        completedLessons: updatedLessons,
        points: newPoints,
        badges: newBadges,
      };
    });
  };

  // Trigger dynamic AI Quiz generation using Gemini 3.5-flash
  const handleGenerateAiQuiz = async () => {
    setIsGeneratingQuiz(true);
    setQuizError("");
    setGeneratedQuizQuestions(null);

    try {
      const data = await quizAPI.generate(
        activeCourse.title,
        activeLesson.title,
        activeLesson.description,
        5
      );

      if (data.questions && data.questions.length > 0) {
        setGeneratedQuizQuestions(data.questions);

        // Award points for generating/interacting with AI Q&A
        setProgress((prev) => {
          const newBadges = [...prev.badges];
          let addedPoints = 20;
          if (!newBadges.includes("ai_learner")) {
            newBadges.push("ai_learner");
            addedPoints += 100;
          }
          return {
            ...prev,
            points: prev.points + addedPoints,
            badges: newBadges,
          };
        });
      } else {
        setQuizError(data.error || "The Professor could not assemble the curriculum questions at this time. Check server status.");
      }
    } catch (e) {
      console.error("AI Quiz generation error:", e);
      setQuizError("Connection failure: Could not reach the server AI module.");
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleCompleteAiGeneratedQuiz = (score: number) => {
    setProgress((prev) => {
      const newBadges = [...prev.badges];
      let bonusPoints = score >= 80 ? 100 : 40;

      // perfect score bonus
      if (score === 100 && !newBadges.includes("quiz_master")) {
        newBadges.push("quiz_master");
        bonusPoints += 100;
      }

      return {
        ...prev,
        points: prev.points + bonusPoints,
        badges: newBadges,
      };
    });

    // Close generated quiz
    alert(`AI Curriculum Quiz Completed! You scored ${score}%. Points have been added to your profile!`);
    setGeneratedQuizQuestions(null);
  };

  const handleUpdateUserName = (newName: string) => {
    setProgress((prev) => ({ ...prev, userName: newName }));
    if (user) {
      const updatedUser = { ...user, name: newName };
      setUser(updatedUser);
      localStorage.setItem("teaching_academy_user", JSON.stringify(updatedUser));
    }
  };

  const handleLoginSuccess = (
    userName: string,
    userPhone: string,
    userAvatar: string,
    userRole: "student" | "teacher" | "admin" | "developer",
    studentClass?: string,
    subjectCombination?: string[]
  ) => {
    setActiveTab("learn");

    const resolvedGrade = studentClass || "grade-10";
    const resolvedCurriculum = resolvedGrade.startsWith("grade-") ? "cbc" : "8-4-4";

    const newUser: AuthUser = {
      name: userName,
      phone: userPhone,
      avatar: userAvatar,
      role: userRole,
      isLoggedIn: true,
      studentClass,
      subjectCombination,
      grade: resolvedGrade,
      curriculum: userRole === "student" ? resolvedCurriculum : undefined,
    };
    setUser(newUser);
    localStorage.setItem("teaching_academy_user", JSON.stringify(newUser));
    setProgress((prev) => {
      const updated = { ...prev, userName };
      return updated;
    });

    // Sync curriculum selector with student choice
    if (userRole === "student" && studentClass) {
      setSelectedGradeId(studentClass);
    }
    if (userRole === "student" && subjectCombination && subjectCombination.length > 0) {
      setSelectedSubjectId(subjectCombination[0]);
    }

    // Store in dynamic registered contacts database under registered_portal_users & on Server DB
    if (userRole === "student" || userRole === "teacher") {
      try {
        const stored = localStorage.getItem("registered_portal_users");
        const list = stored ? JSON.parse(stored) : [
          { id: "reg-1", name: "Dr. Evelyn Vance", phone: "+254 711 000111", role: "teacher", joined: "2026-01-12", status: "Active" },
          { id: "reg-2", name: "Sarah Mwangi", phone: "+254 722 555444", role: "learner", joined: "2026-03-05", status: "Active" },
          { id: "reg-3", name: "Liam Kiprop", phone: "+254 733 888999", role: "learner", joined: "2026-03-10", status: "Active" },
          { id: "reg-4", name: "Professor Kamau", phone: "+254 701 123456", role: "teacher", joined: "2026-02-18", status: "Active" },
          { id: "reg-5", name: "Amina Omondi", phone: "+254 712 987654", role: "learner", joined: "2026-04-01", status: "Suspended" },
        ];
        const exists = list.some((u: any) => u.phone === userPhone);
        if (!exists) {
          list.push({
            id: `reg-${Date.now()}`,
            name: userName,
            phone: userPhone,
            role: userRole === "student" ? "learner" : "teacher",
            joined: new Date().toISOString().split('T')[0],
            status: "Active",
            studentClass,
            subjectCombination
          });
          localStorage.setItem("registered_portal_users", JSON.stringify(list));
        }
      } catch (e) {
        console.error("Error storing registered contact locally:", e);
      }

      // Sync register with persistent backend API
      fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userName,
          phone: userPhone,
          role: userRole,
          studentClass,
          subjectCombination
        })
      })
        .then(res => res.json())
        .catch(e => console.error("Error registering user to server DB:", e));
    }

    if (userRole === "admin") {
      setActiveTab("admin-settings");
    } else if (userRole === "developer") {
      setActiveTab("developer-portal");
    } else {
      setActiveTab("learn");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("teaching_academy_user");
    setUser(null);
    setPaymentSummary(null);
    setActiveTab("learn");
  };

  const handleCompleteSpecificLesson = (lessonId: string) => {
    if (progress.completedLessons.includes(lessonId)) return;

    setProgress((prev) => {
      const updatedLessons = [...prev.completedLessons, lessonId];
      let newPoints = prev.points + 100;
      const newBadges = [...prev.badges];

      if (updatedLessons.length === 1 && !newBadges.includes("first_step")) {
        newBadges.push("first_step");
        newPoints += 50;
      }

      const checkCourseGraduation = (courseId: string, badgeId: string) => {
        const course = courses.find((c) => c.id === courseId);
        if (course && !newBadges.includes(badgeId)) {
          const finishedAll = course.lessons.every((lesson) => updatedLessons.includes(lesson.id));
          if (finishedAll) {
            newBadges.push(badgeId);
          }
        }
      };

      checkCourseGraduation("web-dev-101", "course_grad_web");
      checkCourseGraduation("astrophysics-201", "course_grad_astro");
      checkCourseGraduation("machine-learning-301", "course_grad_ml");

      return {
        ...prev,
        completedLessons: updatedLessons,
        points: newPoints,
        badges: newBadges,
      };
    });
  };

  const handleAddPoints = (pts: number) => {
    setProgress((prev) => ({
      ...prev,
      points: prev.points + pts,
    }));
  };


  const handleResetProgress = () => {
    setProgress({
      ...INITIAL_PROGRESS,
      userName: progress.userName, // keep name
    });
    setGeneratedQuizQuestions(null);
    setQuizError("");
    setActiveLessonIndex(0);
    localStorage.removeItem("edulearn_progress_v1");
  };

  if (!user) {
    return <AuthPortal onLoginSuccess={handleLoginSuccess} />;
  }

  const userRole = user?.role ?? "student";
  const canAccessLiveClass = userRole !== "student" || !paymentSummary || paymentSummary.can_access_live !== false;

  return (
    <div className="min-h-screen bg-[#0B0C10] text-slate-300 pb-12 font-sans selection:bg-indigo-950 selection:text-indigo-200">
      {/* Primary Academy Header */}
      <header className="bg-[#0D1117] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/10">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-base tracking-tight text-white leading-none">
                Teaching Academy
              </h1>
              <p className="text-[10px] text-indigo-400/85 font-bold uppercase tracking-wider mt-0.5">AI-Powered Classrooms</p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-4">

            {/* View Switching tabs */}
            <div className="flex items-center gap-1 bg-[#161B22] border border-white/5 rounded-xl p-1">
              <button
                onClick={() => setActiveTab("learn")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === "learn" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                  }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Classroom</span>
              </button>

              <button
                onClick={() => setActiveTab("live")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === "live" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                  }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="flex items-center gap-1.5">
                  <span>Live Stream</span>
                  {isLiveActive && <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></span>}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("dashboard")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === "dashboard" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                  }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Study Tracker</span>
              </button>

              {user.role === "teacher" && (
                <>
                  <button
                    onClick={() => setActiveTab("teacher-live")}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border border-transparent hover:border-white/5 ${activeTab === "teacher-live" ? "bg-rose-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                      }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Live Controls</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("teacher-profile")}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border border-transparent hover:border-white/5 ${activeTab === "teacher-profile" ? "bg-rose-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                      }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Faculty Profile</span>
                  </button>
                </>
              )}

              {user.role === "admin" && (
                <button
                  onClick={() => setActiveTab("admin-settings")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border border-transparent hover:border-white/5 ${activeTab === "admin-settings" ? "bg-amber-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                    }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin Settings</span>
                </button>
              )}

              {user.role === "developer" && (
                <button
                  onClick={() => setActiveTab("developer-portal")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border border-transparent hover:border-white/5 ${activeTab === "developer-portal" ? "bg-emerald-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                    }`}
                >
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Developer Portal</span>
                </button>
              )}
            </div>

            {/* User profile stats & Logout */}
            <div className="flex items-center gap-3 pl-3 border-l border-white/5">

              {/* Streak */}
              <div className="hidden md:flex items-center gap-1 text-orange-500 font-bold text-xs" title="Study Streak">
                <Flame className="w-4 h-4 fill-orange-500" />
                <span>{progress.currentStreak}d</span>
              </div>

              {/* Points */}
              <div className="hidden sm:block bg-indigo-950/40 text-indigo-300 border border-indigo-500/20 font-bold text-xs px-2.5 py-1 rounded-full">
                {progress.points} PTS
              </div>

              {userRole === "student" && paymentSummary && (
                <div className={`hidden lg:flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-bold ${Number(paymentSummary.total_balance || 0) > 0 ? "border-amber-500/20 bg-amber-950/20 text-amber-300" : "border-emerald-500/20 bg-emerald-950/20 text-emerald-300"}`}>
                  <span>Class balance</span>
                  <span>KES {Number(paymentSummary.total_balance || 0).toFixed(2)}</span>
                </div>
              )}

              {/* Profile Avatar & Name */}
              <div className="flex items-center gap-2" title={user.phone}>
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full border border-white/10 shrink-0"
                />
                <div className="hidden lg:block text-left space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[11px] font-bold text-white leading-none">{user.name}</p>
                    <span className={`text-[8px] px-1 py-0.5 rounded font-extrabold tracking-wide uppercase leading-none border shrink-0 ${user.role === "teacher"
                      ? "bg-rose-500/10 text-rose-300 border-rose-500/20"
                      : "bg-indigo-500/10 text-indigo-300 border-indigo-500/20"
                      }`}>
                      {user.role}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-500 font-medium truncate max-w-[100px] leading-none">{user.phone}</p>
                </div>
              </div>

              {/* Sign out button */}
              <a
                href="/api/download-zip"
                download="EduLearn-Source-Code.zip"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 rounded-lg text-xs font-bold text-indigo-300 hover:text-white transition-all cursor-pointer"
                title="Download complete project source code (.ZIP archive)"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download Code</span>
              </a>

              <button
                onClick={handleLogout}
                className="p-1.5 hover:bg-white/5 border border-transparent hover:border-white/5 rounded-lg transition-all text-slate-400 hover:text-rose-400 cursor-pointer"
                title="Exit Portal (Sign Out)"
              >
                <LogOut className="w-4 h-4" />
              </button>

            </div>

          </div>
        </div>
      </header>

      {/* Main Container Stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {activeTab === "learn" && (
          /* IMMERSIVE LEARN SCREEN */
          <div className="space-y-8 animate-fade-in">
            {/* NEW Kenyan CBC & 8-4-4 Subject and Grade Selector */}
            <KenyanCurriculumSelector
              selectedGradeId={selectedGradeId}
              setSelectedGradeId={setSelectedGradeId}
              selectedSubjectId={selectedSubjectId}
              setSelectedSubjectId={setSelectedSubjectId}
              userRole={userRole}
              userGrade={user?.grade}
            />

            {/* Course Selector Rack */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <h2 className="font-display font-extrabold text-lg text-white leading-tight">
                  Curriculum Catalog
                </h2>
                <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Select a subject</span>
              </div>
              <CourseSelector
                courses={courses}
                activeCourseId={activeCourseId}
                onSelectCourse={handleSelectCourse}
              />
            </div>

            {/* Latest Classes Section */}
            <LatestClasses userGrade={user?.grade} userRole={userRole} />

            {/* Interactive Player Grid Section */}
            {activeCourse && activeLesson ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                {/* Left Column: Player & AI custom generator */}
                <div className="lg:col-span-2 space-y-6">
                  <VideoPlayer
                    lesson={activeLesson}
                    courseTitle={activeCourse.title}
                    completedQuizzes={Object.keys(progress.completedQuizzes)}
                    onCompleteQuiz={handleCompleteQuiz}
                    onCompleteLesson={handleCompleteLesson}
                    onActiveTimeChange={handleActiveTimeChange}
                  />

                  {/* AI generated custom quiz zone */}
                  <div className="bg-gradient-to-br from-[#161B22] to-[#0D1117] border border-white/5 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute right-0 top-0 p-6 opacity-5">
                      <Cpu className="w-32 h-32" />
                    </div>

                    <div className="relative z-10 space-y-4">
                      <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                          <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                          <span>Powered by Gemini 3.5-Flash</span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-white">AI Curriculum Quiz Generator</h3>
                        <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                          Ready to prove absolute expertise? Ask our AI Professor to generate a bespoke 3-question multiple-choice quiz based on the key takeaways of this lesson segment.
                        </p>
                      </div>

                      {quizError && (
                        <p className="text-rose-400 text-xs font-semibold bg-rose-950/30 p-3 rounded-xl border border-rose-500/20">
                          {quizError}
                        </p>
                      )}

                      {!generatedQuizQuestions ? (
                        <button
                          onClick={handleGenerateAiQuiz}
                          disabled={isGeneratingQuiz}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isGeneratingQuiz ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin text-white" />
                              <span>Formulating bespoke quiz...</span>
                            </>
                          ) : (
                            <>
                              <Cpu className="w-4 h-4 text-white" />
                              <span>Generate Custom Quiz</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <div className="space-y-4 pt-4 border-t border-white/5">
                          <div className="flex justify-between items-center">
                            <p className="text-xs font-bold text-amber-400">Custom Quiz Ready!</p>
                            <button
                              onClick={() => setGeneratedQuizQuestions(null)}
                              className="text-[10px] text-slate-400 hover:text-white underline cursor-pointer"
                            >
                              Dismiss
                            </button>
                          </div>
                          <QuizCard
                            questions={generatedQuizQuestions}
                            courseTitle={activeCourse.title}
                            onComplete={handleCompleteAiGeneratedQuiz}
                            onClose={() => setGeneratedQuizQuestions(null)}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Q&A panel & syllabus rack */}
                <div className="space-y-6">

                  {/* Live Chat Panel */}
                  {activeCourse && activeLesson && (
                    <ChatPanel
                      lesson={activeLesson}
                      courseTitle={activeCourse.title}
                      currentTime={currentTime}
                    />
                  )}

                  {/* Course Syllabus timeline list */}
                  {activeCourse && (
                    <div className="bg-[#161B22] border border-white/5 rounded-2xl p-5 shadow-sm space-y-4">
                      <div>
                        <h3 className="font-display font-bold text-[10px] text-indigo-400 uppercase tracking-widest">Lesson Syllabus</h3>
                        <p className="text-xs text-white font-bold mt-0.5">{activeCourse.title}</p>
                      </div>

                      <div className="space-y-2">
                        {activeCourse.lessons.map((lesson, idx) => {
                          const isActive = idx === activeLessonIndex;
                          const isCompleted = progress.completedLessons.includes(lesson.id);
                          return (
                            <div
                              key={lesson.id}
                              onClick={() => {
                                setActiveLessonIndex(idx);
                                setGeneratedQuizQuestions(null);
                                setQuizError("");
                              }}
                              className={`group w-full p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${isActive
                                ? "bg-indigo-950/40 border-indigo-500/50 shadow-sm"
                                : "bg-[#1f2631]/30 border-white/5 hover:bg-[#1f2631]/60 hover:border-white/10"
                                }`}
                            >
                              <div className="min-w-0">
                                <h4 className={`text-xs font-bold truncate ${isActive ? "text-white" : "text-slate-300"}`}>
                                  {lesson.title}
                                </h4>
                                <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                                  {Math.floor(lesson.duration)} seconds • {lesson.timestampQuizzes.length} checkpoints
                                </p>
                              </div>

                              {isCompleted ? (
                                <div className="w-5 h-5 rounded-full bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center shrink-0">
                                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                </div>
                              ) : (
                                <div className="w-5 h-5 rounded-full border border-white/10 flex items-center justify-center text-slate-500 text-[10px] font-bold shrink-0 group-hover:border-indigo-500/50 group-hover:text-indigo-400">
                                  {idx + 1}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-400">No course selected or no lessons available</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "live" && (
          /* THE NEW INTERACTIVE LIVE CLASSROOM FEED */
          <div className="space-y-6 animate-fade-in">
            {userRole === "student" && paymentSummary && paymentSummary.can_access_live === false ? (
              <div className="rounded-2xl border border-amber-500/20 bg-amber-950/20 p-6 text-amber-200 shadow-sm">
                <h3 className="font-display text-lg font-bold text-white">Live class access is locked</h3>
                <p className="mt-2 text-sm text-amber-100/90">
                  Your class balance is still outstanding. Please complete your payment to join the live classroom.
                </p>
                <p className="mt-3 text-sm font-semibold text-amber-300">
                  Outstanding balance: KES {Number(paymentSummary.total_balance || 0).toFixed(2)}
                </p>
              </div>
            ) : (
              <LiveClassroom
                isLiveActive={isLiveActive}
                liveTitle={liveTitle}
                activePoll={activePoll}
                user={user}
              />
            )}
          </div>
        )}

        {activeTab === "dashboard" && (
          /* THE COMBINED STUDY TRACKS SCHEDULER & STUDENT CERTIFICATE DASHBOARD */
          <div className="space-y-12 animate-fade-in">

            {/* 1. Track Planner Scheduler Module */}
            <TrackScheduler
              courses={courses}
              completedLessons={progress.completedLessons}
              onCompleteLesson={handleCompleteSpecificLesson}
              points={progress.points}
              onAddPoints={handleAddPoints}
            />

            {/* Separator Line */}
            <div className="border-t border-white/5 py-2"></div>

            {/* 2. Traditional Achievements and PDF Certs Vault Dashboard */}
            <Dashboard
              progress={progress}
              courses={courses}
              onUpdateUserName={handleUpdateUserName}
              onResetProgress={handleResetProgress}
              user={user}
            />
          </div>
        )}

        {activeTab === "teacher-live" && user.role === "teacher" && (
          /* TEACHER SESSION CONTROL AND LIVE POLL STREAM LAUNCHER */
          <div className="space-y-6 animate-fade-in">
            <TeacherLiveControl
              isLiveActive={isLiveActive}
              setIsLiveActive={setIsLiveActive}
              liveTitle={liveTitle}
              setLiveTitle={setLiveTitle}
              activePoll={activePoll}
              setActivePoll={setActivePoll}
              user={user}
            />
          </div>
        )}

        {activeTab === "teacher-profile" && user.role === "teacher" && (
          /* TEACHER PROFILE SETTINGS PANEL */
          <div className="space-y-6 animate-fade-in">
            <TeacherProfileSettings
              user={user}
              onUpdateProfile={(name, avatar) => {
                const updatedUser = { ...user, name, avatar };
                setUser(updatedUser);
                localStorage.setItem("teaching_academy_user", JSON.stringify(updatedUser));
              }}
            />
          </div>
        )}

        {activeTab === "admin-settings" && user.role === "admin" && (
          /* ADMIN SETTINGS PANEL */
          <div className="space-y-6 animate-fade-in">
            <AdminSettings />
          </div>
        )}

        {activeTab === "developer-portal" && user.role === "developer" && (
          /* DEVELOPER PORTAL PANEL */
          <div className="space-y-6 animate-fade-in">
            <DeveloperPortal />
          </div>
        )}
      </main>
    </div>
  );
}
