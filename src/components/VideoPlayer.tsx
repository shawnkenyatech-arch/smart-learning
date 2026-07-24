import React, { useRef, useState, useEffect } from "react";
import { VideoLesson, TimestampQuiz } from "../types";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, CheckCircle2 } from "lucide-react";
import QuizCard from "./QuizCard";

interface VideoPlayerProps {
  lesson: VideoLesson;
  courseTitle: string;
  completedQuizzes: string[];
  onCompleteQuiz: (quizId: string, score: number) => void;
  onCompleteLesson: () => void;
  onActiveTimeChange: (seconds: number) => void;
}

export default function VideoPlayer({
  lesson,
  courseTitle,
  completedQuizzes,
  onCompleteQuiz,
  onCompleteLesson,
  onActiveTimeChange,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [activeQuiz, setActiveQuiz] = useState<TimestampQuiz | null>(null);
  const [quizHistory, setQuizHistory] = useState<string[]>([]);
  const [lessonFinished, setLessonFinished] = useState(false);

  // Sync lesson switching
  useEffect(() => {
    setActiveQuiz(null);
    setLessonFinished(false);
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [lesson]);

  // Handle playing state
  const handlePlayPause = () => {
    if (!videoRef.current || activeQuiz) return;

    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch((err) => console.log("Video play error:", err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    setCurrentTime(current);
    onActiveTimeChange(current);

    // Look for a quiz scheduled at this integer second that hasn't been triggered yet
    const currentSec = Math.floor(current);
    const quizToTrigger = lesson.timestampQuizzes.find(
      (quiz) => Math.abs(quiz.timestamp - currentSec) <= 1 && !quizHistory.includes(quiz.id) && !completedQuizzes.includes(quiz.id)
    );

    if (quizToTrigger) {
      // Pause video immediately
      videoRef.current.pause();
      setIsPlaying(false);
      setActiveQuiz(quizToTrigger);
      // Log to avoid double triggers
      setQuizHistory((prev) => [...prev, quizToTrigger.id]);
    }
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration || lesson.duration);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    setIsMuted(vol === 0);
    if (videoRef.current) {
      videoRef.current.volume = vol;
      videoRef.current.muted = vol === 0;
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    videoRef.current.muted = nextMute;
    if (nextMute) {
      videoRef.current.volume = 0;
    } else {
      videoRef.current.volume = volume;
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekTime = parseFloat(e.target.value);
    videoRef.current.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const handleRestart = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    setCurrentTime(0);
    setQuizHistory([]);
    setLessonFinished(false);
    videoRef.current.play().catch(() => {});
    setIsPlaying(true);
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setLessonFinished(true);
    onCompleteLesson();
  };

  const handleQuizComplete = (score: number) => {
    if (activeQuiz) {
      onCompleteQuiz(activeQuiz.id, score);
      setActiveQuiz(null);
      // Resume play automatically
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  // Format seconds to mm:ss
  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  return (
    <div className="space-y-4">
      {/* Immersive Video Stage */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-900 shadow-xl aspect-video group">
        {activeQuiz ? (
          /* Quiz Overlay */
          <div className="absolute inset-0 z-30 bg-slate-900/40 backdrop-blur-md p-4 md:p-8 flex items-center justify-center">
            <div className="w-full max-w-lg h-full max-h-[90%] overflow-hidden">
              <QuizCard
                questions={[
                  {
                    question: activeQuiz.question,
                    options: activeQuiz.options,
                    correctIndex: activeQuiz.correctIndex,
                    explanation: activeQuiz.explanation,
                  },
                ]}
                courseTitle={courseTitle}
                isTimestampQuiz={true}
                onComplete={handleQuizComplete}
                onClose={() => {
                  setActiveQuiz(null);
                  if (videoRef.current) {
                    videoRef.current.play().catch(() => {});
                    setIsPlaying(true);
                  }
                }}
              />
            </div>
          </div>
        ) : lessonFinished ? (
          /* Finished Overlay */
          <div className="absolute inset-0 z-20 bg-indigo-950/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 space-y-4 text-white animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display font-bold text-xl md:text-2xl">Lesson Completed!</h3>
              <p className="text-indigo-200 text-xs md:text-sm max-w-sm">
                Amazing effort! You have unlocked points and completed another step towards your course certification.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleRestart}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Lesson</span>
              </button>
            </div>
          </div>
        ) : null}

        {/* HTML5 video element */}
        <video
          ref={videoRef}
          src={lesson.videoUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnded}
          onClick={handlePlayPause}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover cursor-pointer z-10"
        />

        {/* Video Controls Panel */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col gap-3 z-20 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300">
          
          {/* Progress Seek Bar with interactive quiz dots */}
          <div className="relative flex items-center group/slider">
            {/* Visual Quiz Markers */}
            {lesson.timestampQuizzes.map((quiz) => {
              const quizPercent = (quiz.timestamp / (duration || lesson.duration)) * 100;
              const isPassed = completedQuizzes.includes(quiz.id) || quizHistory.includes(quiz.id);
              return (
                <div
                  key={quiz.id}
                  style={{ left: `${quizPercent}%` }}
                  className="absolute bottom-1/2 translate-y-1/2 z-20 group/marker cursor-pointer"
                >
                  <div
                    className={`w-3 h-3 rounded-full border-2 transition-all scale-100 group-hover/marker:scale-125 shadow-md ${
                      isPassed
                        ? "bg-emerald-500 border-white"
                        : "bg-amber-400 border-white animate-pulse"
                    }`}
                  />
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/marker:block bg-slate-900 border border-slate-700 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap z-50">
                    <div className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>{formatTime(quiz.timestamp)} - Quiz Checkpoint</span>
                    </div>
                  </div>
                </div>
              );
            })}

            <input
              type="range"
              min={0}
              max={duration || lesson.duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1.5 rounded-lg bg-white/20 accent-indigo-500 cursor-pointer focus:outline-none transition-all group-hover/slider:h-2"
            />
          </div>

          <div className="flex items-center justify-between text-white text-xs">
            {/* Play/Pause & Time */}
            <div className="flex items-center gap-4">
              <button
                onClick={handlePlayPause}
                disabled={!!activeQuiz}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
              </button>

              <button
                onClick={handleRestart}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
                title="Restart"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <span className="font-mono text-xs">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Volume and Rates */}
            <div className="flex items-center gap-4">
              {/* Playback speed selector */}
              <div className="flex items-center gap-1.5 border border-white/10 bg-black/40 rounded-lg p-0.5">
                {[1, 1.25, 1.5, 2].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => handleRateChange(rate)}
                    className={`px-2 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                      playbackRate === rate ? "bg-indigo-600 text-white" : "text-white/60 hover:text-white"
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              {/* Volume Slider */}
              <div className="flex items-center gap-2">
                <button onClick={toggleMute} className="text-white/80 hover:text-white transition-colors cursor-pointer">
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-16 h-1 accent-indigo-500 rounded bg-white/20 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Details Title Card */}
      <div className="bg-[#161B22] border border-white/5 rounded-2xl p-5 shadow-sm space-y-2">
        <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-white leading-tight">
              {lesson.title}
            </h2>
            <p className="text-xs text-indigo-400 font-semibold">{courseTitle}</p>
          </div>
          <div className="text-slate-400 font-mono text-[11px] self-start sm:self-center bg-[#0D1117] border border-white/5 px-2.5 py-1 rounded-full">
            Duration: {formatTime(lesson.duration)}
          </div>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          {lesson.description}
        </p>
      </div>
    </div>
  );
}
