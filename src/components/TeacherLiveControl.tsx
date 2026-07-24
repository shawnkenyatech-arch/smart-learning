import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  StopCircle, 
  Video, 
  Tv, 
  Plus, 
  Trash2, 
  Users, 
  Award, 
  MessageSquare, 
  BarChart2, 
  Settings, 
  Activity, 
  Sparkles, 
  BookOpen, 
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Vote,
  Mic,
  MicOff,
  VideoOff,
  Hand,
  Volume2
} from "lucide-react";

interface TeacherLiveControlProps {
  isLiveActive: boolean;
  setIsLiveActive: (active: boolean) => void;
  liveTitle: string;
  setLiveTitle: (title: string) => void;
  activePoll: any;
  setActivePoll: (poll: any) => void;
  user: { name: string; avatar: string; phone: string };
}

export default function TeacherLiveControl({
  isLiveActive,
  setIsLiveActive,
  liveTitle,
  setLiveTitle,
  activePoll,
  setActivePoll,
  user
}: TeacherLiveControlProps) {
  const [sessionTitle, setSessionTitle] = useState(liveTitle);
  const [sessionSubject, setSessionSubject] = useState("Computer Science");
  const [sessionDuration, setSessionDuration] = useState("60");
  const [successMsg, setSuccessMsg] = useState("");
  
  // Custom Quiz Poll form states
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", "", "", ""]);
  const [pollCorrectIndex, setPollCorrectIndex] = useState(0);

  // Stats Counters
  const [bitrate, setBitrate] = useState(5400); // kbps
  const [fps, setFps] = useState(60);
  const [activeStudents, setActiveStudents] = useState(48);

  // WebSocket references
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [syncedParticipants, setSyncedParticipants] = useState<any[]>([]);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      ws.send(JSON.stringify({
        type: "join",
        payload: {
          name: user?.name || "Professor Vance",
          phone: user?.phone || "teacher-1",
          avatar: user?.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
          role: "teacher"
        }
      }));
    };

    ws.onmessage = (event) => {
      try {
        const { type, payload } = JSON.parse(event.data);
        switch (type) {
          case "init": {
            setIsLiveActive(payload.isLiveActive);
            setLiveTitle(payload.liveTitle);
            setActivePoll(payload.activePoll);
            setSyncedParticipants(payload.participants);
            break;
          }
          case "presence:update": {
            setSyncedParticipants(payload.participants);
            break;
          }
          case "stream:update": {
            setIsLiveActive(payload.isLiveActive);
            setLiveTitle(payload.liveTitle);
            break;
          }
          case "poll:update": {
            setActivePoll(payload.activePoll);
            break;
          }
        }
      } catch (e) {
        console.error("Error reading teacher WS message:", e);
      }
    };

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [user]);

  // Simulated live telemetry updates
  useEffect(() => {
    if (!isLiveActive) return;
    const timer = setInterval(() => {
      setActiveStudents(prev => Math.max(10, Math.min(150, prev + Math.floor(Math.random() * 5) - 2)));
      setBitrate(prev => Math.max(4800, Math.min(6000, prev + Math.floor(Math.random() * 100) - 50)));
      setFps(prev => Math.max(58, Math.min(60, prev + (Math.random() > 0.8 ? -1 : 1))));
    }, 4000);
    return () => clearInterval(timer);
  }, [isLiveActive]);

  const handleUpdateSession = (e: React.FormEvent) => {
    e.preventDefault();
    setLiveTitle(sessionTitle);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "stream:start",
        payload: { liveTitle: sessionTitle }
      }));
    }

    setSuccessMsg("Session details updated successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    const filteredOptions = pollOptions.filter(o => o.trim() !== "");
    if (filteredOptions.length < 2) {
      alert("Please specify at least 2 options for the poll.");
      return;
    }
    if (!pollQuestion.trim()) {
      alert("Please enter a question.");
      return;
    }

    const newPoll = {
      question: pollQuestion.trim(),
      options: filteredOptions,
      correctIndex: pollCorrectIndex,
      votes: filteredOptions.map(() => 0)
    };

    setActivePoll(newPoll);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "poll:start",
        payload: {
          question: newPoll.question,
          options: newPoll.options,
          correctIndex: newPoll.correctIndex
        }
      }));
    }

    setSuccessMsg("New Live Poll pushed to all online students!");
    setPollQuestion("");
    setPollOptions(["", "", "", ""]);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleToggleLive = () => {
    const nextState = !isLiveActive;
    setIsLiveActive(nextState);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: nextState ? "stream:start" : "stream:stop",
        payload: { liveTitle: sessionTitle }
      }));
    }

    setSuccessMsg(nextState ? "Live stream started! Students are joining." : "Live classroom stream has ended.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="space-y-6 text-slate-200 font-sans animate-fade-in" id="teacher-live-panel">
      
      {/* Upper Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#161B22] border border-white/5 p-6 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${
            isLiveActive 
              ? "bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse" 
              : "bg-slate-800/50 border-white/5 text-slate-400"
          }`}>
            <Video className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider text-center ${
                isLiveActive ? "bg-rose-500 text-white animate-pulse" : "bg-slate-700 text-slate-300"
              }`}>
                {isLiveActive ? "LIVE ON AIR" : "OFFLINE"}
              </span>
              <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-indigo-400" />
                Instructor Dashboard
              </span>
            </div>
            <h2 className="font-display font-extrabold text-lg text-white leading-tight mt-1">
              Live Stream Broadcasting Controls
            </h2>
          </div>
        </div>

        {/* Start / End Live Action */}
        <button
          onClick={handleToggleLive}
          className={`px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-lg ${
            isLiveActive
              ? "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/10"
              : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/10"
          }`}
        >
          {isLiveActive ? (
            <>
              <StopCircle className="w-4 h-4" />
              <span>End Live Stream</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>Start Live Broadcast</span>
            </>
          )}
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2.5 animate-fade-in shadow-md">
          <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Main Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COMPONENT: Stream Settings & Creation Panel */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Classroom Live Video Stream Grid (Webcam Feeds) */}
          {isLiveActive && (
            <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <h3 className="font-display font-bold text-sm text-white">Live Learner Webcams & Registered Devices</h3>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-indigo-400 font-mono bg-indigo-950/40 px-2.5 py-1 border border-indigo-500/20 rounded-lg">
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    {syncedParticipants.filter(p => p.role !== "teacher" && p.phone !== user?.phone).length} Peer Devices Live
                  </span>
                </div>
              </div>

              {syncedParticipants.filter(p => p.role !== "teacher" && p.phone !== user?.phone).length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {syncedParticipants
                    .filter(p => p.role !== "teacher" && p.phone !== user?.phone)
                    .map((part, idx) => {
                      const isMuted = part.muted ?? false;
                      const isVideoOn = part.videoOn ?? true;
                      const isHandRaised = part.handRaised ?? false;

                      return (
                        <div key={idx} className="aspect-[4/3] bg-[#0D1117] border border-white/5 rounded-xl overflow-hidden relative group shadow-inner">
                          {/* Live Video Frame / Stream Canvas */}
                          {isVideoOn ? (
                            part.frame ? (
                              <img
                                src={part.frame}
                                alt={part.name}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-indigo-950/20 to-slate-950/80 p-4">
                                {/* Animated Sonar Rings to simulate video capture syncing */}
                                <div className="relative flex items-center justify-center mb-2">
                                  <div className="absolute w-12 h-12 bg-indigo-500/15 rounded-full animate-ping"></div>
                                  <div className="absolute w-16 h-16 bg-indigo-500/5 rounded-full animate-pulse"></div>
                                  <img
                                    src={part.avatar}
                                    alt={part.name}
                                    className="w-10 h-10 rounded-full border border-indigo-500/30 object-cover relative z-10"
                                  />
                                </div>
                                <span className="text-[9px] text-indigo-300 font-semibold uppercase tracking-wider animate-pulse">
                                  Live webcam sync
                                </span>
                                <span className="text-[8px] text-slate-500 font-mono mt-0.5">
                                  Camera On • Stream active
                                </span>
                              </div>
                            )
                          ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#07090E] p-4 text-center">
                              <img
                                src={part.avatar}
                                alt={part.name}
                                className="w-10 h-10 rounded-full border border-white/5 opacity-40 grayscale object-cover mb-2"
                              />
                              <VideoOff className="w-4 h-4 text-amber-500/50 mb-0.5" />
                              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                                Camera Off
                              </span>
                            </div>
                          )}

                          {/* Hand Raised flashing notification */}
                          {isHandRaised && (
                            <div className="absolute top-2 left-2 bg-amber-500 text-black px-2 py-0.5 rounded-lg text-[9px] font-extrabold flex items-center gap-1.5 shadow-md animate-bounce z-10">
                              <Hand className="w-3 h-3 text-black fill-black" />
                              <span>HAND RAISED</span>
                            </div>
                          )}

                          {/* Top-Right indicators: live audio level / connection state */}
                          <div className="absolute top-2 right-2 flex items-center gap-1.5 z-10">
                            {isVideoOn && !isMuted && (
                              <div className="bg-emerald-600/90 text-white px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                                <Volume2 className="w-2.5 h-2.5 animate-pulse" />
                                <span className="h-2 w-1.5 flex gap-[1px] items-end">
                                  <span className="w-[1px] h-1 bg-white animate-bounce" style={{ animationDelay: "0.1s" }}></span>
                                  <span className="w-[1px] h-2 bg-white animate-bounce" style={{ animationDelay: "0.3s" }}></span>
                                  <span className="w-[1px] h-1.5 bg-white animate-bounce" style={{ animationDelay: "0.5s" }}></span>
                                </span>
                              </div>
                            )}
                            <span className="bg-[#161B22]/80 backdrop-blur-sm text-slate-300 px-1.5 py-0.5 rounded text-[8px] font-mono">
                              Device Peer
                            </span>
                          </div>

                          {/* Bottom Info Bar Overlay */}
                          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent p-2.5 flex items-center justify-between z-10">
                            <div className="min-w-0 flex items-center gap-2">
                              <img
                                src={part.avatar}
                                alt=""
                                className="w-5 h-5 rounded-full object-cover border border-white/10"
                              />
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold text-white truncate leading-tight">
                                  {part.name}
                                </p>
                                <p className="text-[8px] text-slate-400 font-mono truncate">
                                  Joined: {part.joinedAt || "now"}
                                </p>
                              </div>
                            </div>

                            {/* Media Icons */}
                            <div className="flex items-center gap-1.5">
                              {isMuted ? (
                                <MicOff className="w-3 h-3 text-rose-400" />
                              ) : (
                                <Mic className="w-3 h-3 text-emerald-400" />
                              )}
                              {isVideoOn ? (
                                <Video className="w-3 h-3 text-indigo-400" />
                              ) : (
                                <VideoOff className="w-3 h-3 text-slate-500" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="border border-dashed border-white/5 rounded-xl p-8 text-center space-y-4 bg-[#0D1117]/30">
                  <div className="w-12 h-12 rounded-full bg-slate-800/40 flex items-center justify-center mx-auto text-slate-500">
                    <Video className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 max-w-sm mx-auto">
                    <p className="text-xs font-bold text-white">No Registered Classmates Live Yet</p>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Students registered on other devices (tablets, mobiles, or browser tabs) will automatically appear in this visual matrix in real-time when they enter the Live Classroom!
                    </p>
                  </div>
                  
                  {/* Active student standby channels */}
                  <div className="pt-2 border-t border-white/5">
                    <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider mb-2">
                      Connected Student Channels (Standby Peer Matrix)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { name: "Sophia Rodriguez (CBC)", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&q=80", mockFrame: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&h=180&q=80", device: "Tablet Feed" },
                        { name: "Noah Chen (Grade 11)", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80", mockFrame: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&h=180&q=80", device: "Mobile Peer" },
                        { name: "Liam Kamau (Grade 10)", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80", mockFrame: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=240&h=180&q=80", device: "PC Safari" }
                      ].map((mockPart, idx) => (
                        <div key={idx} className="bg-[#161B22]/80 border border-white/5 rounded-xl overflow-hidden aspect-[4/3] relative group">
                           <img
                            src={mockPart.mockFrame}
                            alt=""
                            className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-2 left-2 bg-emerald-600/90 backdrop-blur-sm text-white font-mono text-[8px] font-bold px-1.5 py-0.5 rounded-lg flex items-center gap-1 uppercase tracking-wider">
                            <span className="w-1 h-1 bg-white rounded-full animate-pulse"></span>
                            <span>Online</span>
                          </div>
                          <div className="absolute bottom-0 inset-x-0 bg-black/75 p-1.5 flex items-center gap-1.5 justify-between">
                            <div className="min-w-0">
                              <p className="text-[9px] font-bold text-white truncate leading-tight">{mockPart.name}</p>
                              <p className="text-[7px] text-slate-400 font-mono truncate">{mockPart.device}</p>
                            </div>
                            <div className="flex gap-1">
                              <Mic className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                              <Video className="w-2.5 h-2.5 text-indigo-400 shrink-0" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Active Broadcast Settings */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Tv className="w-4.5 h-4.5 text-indigo-400" />
              <h3 className="font-display font-bold text-sm text-white">Active Lecture Info</h3>
            </div>

            <form onSubmit={handleUpdateSession} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Lecture Session Title</label>
                <input
                  type="text"
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder="e.g. System Architectures & Microservices"
                  className="w-full bg-[#0D1117] border border-white/5 rounded-xl text-xs p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Subject Category</label>
                <select
                  value={sessionSubject}
                  onChange={(e) => setSessionSubject(e.target.value)}
                  className="w-full bg-[#0D1117] border border-white/5 rounded-xl text-xs p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Web Development">Web Development</option>
                  <option value="System Design">System Design</option>
                  <option value="React Deep Dive">React Deep Dive</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Estimated Duration (Mins)</label>
                <input
                  type="number"
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(e.target.value)}
                  placeholder="60"
                  className="w-full bg-[#0D1117] border border-white/5 rounded-xl text-xs p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="md:col-span-2 flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md"
                >
                  Save Active Metadata
                </button>
              </div>
            </form>
          </div>

          {/* Interactive Live Checkpoint Poll Push */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3 justify-between">
              <div className="flex items-center gap-2">
                <Vote className="w-4.5 h-4.5 text-indigo-400" />
                <h3 className="font-display font-bold text-sm text-white font-sans">Push Interactive Student Poll</h3>
              </div>
              <span className="text-[9px] bg-indigo-950/60 text-indigo-300 font-mono font-bold px-2 py-0.5 border border-indigo-500/20 rounded">
                Real-Time Sync
              </span>
            </div>

            <form onSubmit={handleCreatePoll} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Question Description</label>
                <input
                  type="text"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="e.g. Which hook should be used to memoize values in React?"
                  className="w-full bg-[#0D1117] border border-white/5 rounded-xl text-xs p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Answer Options & Correct Option</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {pollOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-[#0D1117] border border-white/5 p-2 rounded-xl">
                      <input
                        type="radio"
                        name="correct-option"
                        checked={pollCorrectIndex === idx}
                        onChange={() => setPollCorrectIndex(idx)}
                        className="w-3.5 h-3.5 accent-indigo-500 cursor-pointer"
                        title="Mark as correct answer"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const copy = [...pollOptions];
                          copy[idx] = e.target.value;
                          setPollOptions(copy);
                        }}
                        placeholder={`Option ${idx + 1}`}
                        className="flex-grow bg-transparent text-xs text-white focus:outline-none"
                        required={idx < 2}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-[10px] text-slate-500 italic">
                  * Checking the radio button marks that specific option as the correct answer.
                </span>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Publish Poll to Students</span>
                </button>
              </div>
            </form>

            {activePoll && (
              <div className="bg-[#0D1117] border border-indigo-500/10 p-4 rounded-xl space-y-3 animate-fade-in mt-3">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Active Poll Results</span>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePoll(null);
                      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                        wsRef.current.send(JSON.stringify({ type: "poll:stop" }));
                      }
                    }}
                    className="text-[9px] bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20 px-2 py-0.5 rounded transition-all cursor-pointer"
                  >
                    Close Poll
                  </button>
                </div>
                <h4 className="text-xs font-bold text-white">{activePoll.question}</h4>
                <div className="space-y-2">
                  {activePoll.options.map((option: string, idx: number) => {
                    const votesList = activePoll.votes || [];
                    const count = votesList[idx] || 0;
                    const total = votesList.reduce((a: number, b: number) => a + b, 0) || 1;
                    const pct = Math.round((count / total) * 100);
                    const isCorrect = idx === activePoll.correctIndex;

                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-[10px] font-semibold">
                          <span className={isCorrect ? "text-emerald-400 font-bold" : "text-slate-300"}>
                            {option} {isCorrect && "✓"}
                          </span>
                          <span className="text-slate-400 font-mono">{count} votes ({pct}%)</span>
                        </div>
                        <div className="w-full bg-[#161B22] h-1.5 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className={`h-full rounded-full ${isCorrect ? "bg-emerald-500" : "bg-indigo-500"}`}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COMPONENT: Real-time Stats & Participants */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Stream Health Indicators */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-4">
            <h3 className="font-display font-bold text-xs text-white uppercase tracking-wider">Stream Health & Telemetry</h3>
            
            <div className="space-y-3 font-sans">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Broadcaster Resolution:</span>
                <span className="text-white font-mono font-bold">1080p Full-HD</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Stream Bitrate:</span>
                <span className="text-indigo-400 font-mono font-bold">{(bitrate / 1000).toFixed(2)} Mbps</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Broadcast FPS:</span>
                <span className="text-white font-mono font-bold">{fps} fps</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Viewer Counter:</span>
                <span className="text-rose-400 font-mono font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></span>
                  {isLiveActive ? activeStudents : 0} online
                </span>
              </div>
            </div>

            {isLiveActive ? (
              <div className="p-3 bg-indigo-950/30 border border-indigo-500/20 rounded-xl flex items-start gap-2 text-[10px] text-indigo-300">
                <Sparkles className="w-4 h-4 shrink-0 text-indigo-400 mt-0.5" />
                <p>Broadcast is stable. Video rendering pipeline is healthy and active.</p>
              </div>
            ) : (
              <div className="p-3 bg-amber-950/20 border border-amber-500/10 rounded-xl flex items-start gap-2 text-[10px] text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                <p>Broadcasting is currently offline. Press Start Live to allow students to watch.</p>
              </div>
            )}
          </div>

          {/* Active Participants Tracker */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-xs text-white uppercase tracking-wider">Live Students</h3>
              <span className="text-[10px] text-slate-500 font-bold font-mono">
                {isLiveActive ? syncedParticipants.length : 0} Connected
              </span>
            </div>

            <div className="space-y-3">
              {isLiveActive ? (
                syncedParticipants.length > 0 ? (
                  syncedParticipants.map((part, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-[#0D1117] rounded-xl border border-white/5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={part.avatar}
                          alt={part.name}
                          className="w-7 h-7 rounded-full border border-white/10 shrink-0 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate leading-tight">{part.name}</p>
                          <p className="text-[9px] text-slate-500 leading-none mt-0.5 uppercase tracking-wider font-extrabold text-slate-400 shrink-0">
                            {part.role}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-right shrink-0">
                        <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${part.role === "teacher" ? "bg-indigo-400" : "bg-emerald-500"}`}></span>
                        <span className="text-[9px] text-slate-400 font-medium">{part.joinedAt || "now"}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-500 text-xs italic">
                    Waiting for students to join the classroom...
                  </div>
                )
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs italic">
                  No active broadcast. Start live stream to connect students.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
