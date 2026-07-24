import React, { useState, useEffect } from "react";
import { Calendar, Clock, Plus, Trash2, CheckCircle2, Bookmark, Flame, Zap, Award, BookOpen, AlertCircle } from "lucide-react";
import { Course } from "../types";

interface TrackSchedulerProps {
  courses: Course[];
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
  points: number;
  onAddPoints: (points: number) => void;
}

interface SavedTrack {
  id: string;
  trackName: string;
  courseId: string;
  targetMinutes: number;
  selectedDays: string[];
  reminderTime: string;
  targetDate: string;
  scheduledMilestones: {
    lessonId: string;
    lessonTitle: string;
    duration: number;
    assignedDay: string;
    isCompleted: boolean;
  }[];
}

const PRESET_TRACKS = [
  {
    id: "web-dev-101",
    name: "Full-Stack Web Architect",
    tagline: "Master full-stack architectures, API networks, and strict static typings.",
    icon: "Code",
    color: "from-blue-600 to-indigo-600",
  },
  {
    id: "astrophysics-201",
    name: "Stellar Astrophysicist Path",
    tagline: "Explore thermonuclear fusion systems and the gravitational anomalies of dark matter.",
    icon: "Orbit",
    color: "from-purple-600 to-fuchsia-600",
  },
  {
    id: "machine-learning-301",
    name: "Deep Neural Scientist Track",
    tagline: "Formulate weights, activation limits, backpropagation calculus, and neural nets.",
    icon: "BrainCircuit",
    color: "from-rose-600 to-red-600",
  },
];

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function TrackScheduler({
  courses,
  completedLessons,
  onCompleteLesson,
  points,
  onAddPoints,
}: TrackSchedulerProps) {
  const [savedTracks, setSavedTracks] = useState<SavedTrack[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState(PRESET_TRACKS[0].id);
  const [studyMinutes, setStudyMinutes] = useState(30);
  const [chosenDays, setChosenDays] = useState<string[]>(["Monday", "Wednesday", "Friday"]);
  const [reminderTime, setReminderTime] = useState("19:00");
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14); // 2 weeks out default
    return d.toISOString().split("T")[0];
  });
  const [showNotification, setShowNotification] = useState("");

  // Load tracks from localStorage
  useEffect(() => {
    const loaded = localStorage.getItem("teaching_academy_tracks");
    if (loaded) {
      try {
        setSavedTracks(JSON.parse(loaded));
      } catch (e) {
        console.error("Failed to parse saved tracks", e);
      }
    }
  }, []);

  // Save tracks to localStorage
  const saveTracksToStorage = (tracks: SavedTrack[]) => {
    setSavedTracks(tracks);
    localStorage.setItem("teaching_academy_tracks", JSON.stringify(tracks));
  };

  const handleToggleDay = (day: string) => {
    if (chosenDays.includes(day)) {
      setChosenDays(chosenDays.filter((d) => d !== day));
    } else {
      setChosenDays([...chosenDays, day]);
    }
  };

  const handleGenerateTrack = () => {
    if (chosenDays.length === 0) {
      alert("Please select at least one study day per week.");
      return;
    }

    const matchedCourse = courses.find((c) => c.id === selectedPresetId);
    if (!matchedCourse) return;

    const presetInfo = PRESET_TRACKS.find((p) => p.id === selectedPresetId);
    const trackName = presetInfo ? presetInfo.name : matchedCourse.title;

    // Generate scheduled milestones
    const lessons = matchedCourse.lessons;
    const scheduledMilestones = lessons.map((lesson, idx) => {
      // Rotate through chosen days
      const assignedDay = chosenDays[idx % chosenDays.length];
      const isCompleted = completedLessons.includes(lesson.id);
      return {
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        duration: lesson.duration,
        assignedDay,
        isCompleted,
      };
    });

    const newTrack: SavedTrack = {
      id: `track-${Date.now()}`,
      trackName,
      courseId: selectedPresetId,
      targetMinutes: studyMinutes,
      selectedDays: chosenDays,
      reminderTime,
      targetDate,
      scheduledMilestones,
    };

    const updatedTracks = [...savedTracks, newTrack];
    saveTracksToStorage(updatedTracks);
    setShowNotification(`Successfully enrolled and scheduled "${trackName}"!`);
    onAddPoints(50); // bonus points for scheduling a track!

    setTimeout(() => {
      setShowNotification("");
    }, 4000);
  };

  const handleDeleteTrack = (id: string) => {
    const updated = savedTracks.filter((t) => t.id !== id);
    saveTracksToStorage(updated);
  };

  const handleToggleMilestone = (trackId: string, lessonId: string) => {
    const updatedTracks = savedTracks.map((t) => {
      if (t.id === trackId) {
        const updatedMilestones = t.scheduledMilestones.map((milestone) => {
          if (milestone.lessonId === lessonId) {
            const nextState = !milestone.isCompleted;
            if (nextState) {
              onCompleteLesson(lessonId);
            }
            return { ...milestone, isCompleted: nextState };
          }
          return milestone;
        });
        return { ...t, scheduledMilestones: updatedMilestones };
      }
      return t;
    });
    saveTracksToStorage(updatedTracks);
  };

  // Sync completion state from parent completedLessons lists
  useEffect(() => {
    if (savedTracks.length === 0) return;
    let modified = false;
    const updated = savedTracks.map((t) => {
      const updatedMilestones = t.scheduledMilestones.map((m) => {
        const isActuallyCompleted = completedLessons.includes(m.lessonId);
        if (m.isCompleted !== isActuallyCompleted) {
          modified = true;
          return { ...m, isCompleted: isActuallyCompleted };
        }
        return m;
      });
      return { ...t, scheduledMilestones: updatedMilestones };
    });

    if (modified) {
      setSavedTracks(updated);
      localStorage.setItem("teaching_academy_tracks", JSON.stringify(updated));
    }
  }, [completedLessons, savedTracks]);

  return (
    <div className="space-y-8 font-sans animate-fade-in text-slate-200">
      
      {/* Title block */}
      <div className="space-y-2">
        <h2 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center gap-2.5">
          <Calendar className="w-6 h-6 text-indigo-400" />
          <span>Syllabus Scheduling Tracks</span>
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
          Craft structured learning paths customized to your weekly availability. Commit to specific study days, receive notifications slots, and follow custom milestone roadmaps to speed up graduation.
        </p>
      </div>

      {/* Notifications bar */}
      {showNotification && (
        <div className="bg-emerald-950/40 border border-emerald-500/20 p-4 rounded-2xl flex items-center gap-3 animate-fade-in">
          <Zap className="w-5 h-5 text-emerald-400 animate-pulse shrink-0" />
          <div className="text-xs">
            <span className="font-bold text-white">Track Activated! </span>
            <span>{showNotification} You've been rewarded with <strong>+50 Study Points</strong>.</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Track Generator Form Panel */}
        <div className="lg:col-span-5 bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-xl space-y-6 self-start">
          <h3 className="font-display font-bold text-sm text-white flex items-center gap-2 border-b border-white/5 pb-3">
            <Plus className="w-4 h-4 text-indigo-400" />
            <span>Generate Customized Track Planner</span>
          </h3>

          {/* Preset Selectors */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
              1. Choose Curriculum Focus
            </label>
            <div className="space-y-2.5">
              {PRESET_TRACKS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-1 cursor-pointer ${
                    selectedPresetId === preset.id
                      ? "bg-indigo-950/40 border-indigo-500 text-white shadow-md shadow-indigo-600/5"
                      : "bg-transparent border-white/5 text-slate-400 hover:bg-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-xs font-bold leading-none">{preset.name}</span>
                    <span className="text-[9px] uppercase font-bold tracking-wider bg-[#0D1117] border border-white/5 px-2 py-0.5 rounded-full text-indigo-400">
                      Syllabus
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal mt-1 font-medium">{preset.tagline}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Weekly Days selection */}
          <div className="space-y-2.5">
            <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
              2. Commitment Study Days
            </label>
            <div className="flex flex-wrap gap-1.5 py-1">
              {DAYS_OF_WEEK.map((day) => {
                const isSelected = chosenDays.includes(day);
                return (
                  <button
                    key={day}
                    onClick={() => handleToggleDay(day)}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600 border-transparent text-white shadow-md"
                        : "bg-[#0D1117] border-white/5 text-slate-400 hover:text-white"
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time & Dates Configuration Grid */}
          <div className="grid grid-cols-2 gap-4">
            
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                Target Minutes/Day
              </label>
              <select
                value={studyMinutes}
                onChange={(e) => setStudyMinutes(Number(e.target.value))}
                className="w-full bg-[#0D1117] border border-white/5 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={45}>45 Minutes</option>
                <option value={60}>60 Minutes</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                Daily Study Slot
              </label>
              <div className="relative">
                <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
              Graduation Target Date
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            onClick={handleGenerateTrack}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule Custom Track</span>
          </button>
        </div>

        {/* Saved Tracks Progress & Lists timeline */}
        <div className="lg:col-span-7 space-y-6">
          <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-indigo-400" />
            <span>Active Tracks & Reminders ({savedTracks.length})</span>
          </h3>

          {savedTracks.length === 0 ? (
            /* Empty State */
            <div className="p-8 text-center bg-[#161B22]/50 border border-dashed border-white/5 rounded-2xl space-y-3">
              <Calendar className="w-10 h-10 text-slate-600 mx-auto" />
              <div className="space-y-1">
                <p className="text-slate-300 font-bold text-xs">No Scheduled study tracks active</p>
                <p className="text-slate-500 text-[11px] leading-relaxed max-w-sm mx-auto">
                  Use the track compiler panel on the left to schedule lessons, choose target times, and outline an automated study sequence.
                </p>
              </div>
            </div>
          ) : (
            /* Scheduled Tracks Timeline */
            <div className="space-y-6">
              {savedTracks.map((track) => {
                const totalMilestones = track.scheduledMilestones.length;
                const completedCount = track.scheduledMilestones.filter((m) => m.isCompleted).length;
                const percentage = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0;
                
                return (
                  <div
                    key={track.id}
                    className="bg-[#161B22] border border-white/5 rounded-2xl p-5 shadow-md space-y-4 animate-fade-in"
                  >
                    
                    {/* Header Info */}
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase font-bold tracking-wider bg-indigo-950/50 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full">
                          Enrolled Track
                        </span>
                        <h4 className="font-display font-bold text-sm text-white leading-tight">
                          {track.trackName}
                        </h4>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 font-medium">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-500" />
                            {track.targetMinutes}m / study day at {track.reminderTime}
                          </span>
                          <span className="text-slate-600">•</span>
                          <span>Target Graduation: {track.targetDate}</span>
                        </div>
                      </div>

                      {/* Delete / Clear button */}
                      <button
                        onClick={() => handleDeleteTrack(track.id)}
                        className="p-1.5 hover:bg-rose-950/20 text-slate-500 hover:text-rose-400 border border-transparent hover:border-rose-500/10 rounded-lg transition-all cursor-pointer"
                        title="Remove Track"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Progress slider bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[11px] font-bold">
                        <span className="text-slate-400">Track Progress</span>
                        <span className="text-indigo-400">{percentage}% ({completedCount}/{totalMilestones} Completed)</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#0D1117] overflow-hidden">
                        <div
                          style={{ width: `${percentage}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                        ></div>
                      </div>
                    </div>

                    {/* Milestones Checklist Timeline */}
                    <div className="space-y-2.5">
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                        Syllabus Milestones Checklist
                      </p>
                      
                      <div className="space-y-2">
                        {track.scheduledMilestones.map((milestone) => (
                          <div
                            key={milestone.lessonId}
                            onClick={() => handleToggleMilestone(track.id, milestone.lessonId)}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                              milestone.isCompleted
                                ? "bg-[#0D1117]/40 border-emerald-500/20 text-slate-400"
                                : "bg-[#0D1117]/20 border-white/5 text-white hover:border-white/10"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 transition-colors ${
                                  milestone.isCompleted ? "text-emerald-500" : "text-slate-600"
                                }`}
                              />
                              <div className="min-w-0">
                                <p className={`text-xs font-semibold leading-tight truncate ${
                                  milestone.isCompleted ? "line-through text-slate-500" : ""
                                }`}>
                                  {milestone.lessonTitle}
                                </p>
                                <span className="text-[10px] text-slate-400 font-medium">
                                  Scheduled on: {milestone.assignedDay}
                                </span>
                              </div>
                            </div>

                            <span className="text-[9px] font-mono text-slate-500 shrink-0 bg-[#0D1117] px-2 py-0.5 border border-white/5 rounded">
                              {milestone.duration}s
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Honor pledge */}
                    <div className="bg-[#0D1117]/30 border border-white/5 rounded-xl p-3 flex items-start gap-2 text-[10px] text-slate-400">
                      <Flame className="w-3.5 h-3.5 text-orange-500 mt-0.5 shrink-0 animate-pulse" />
                      <p className="leading-normal">
                        <strong>Daily Commitment:</strong> Review this syllabus slot at {track.reminderTime}. Keeping to study days enhances streak modifiers.
                      </p>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
