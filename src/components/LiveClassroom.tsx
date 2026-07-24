import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  Send, 
  Sparkles, 
  Flame, 
  Heart, 
  Award, 
  Users, 
  Mic, 
  MicOff,
  Video,
  VideoOff,
  Monitor,
  LayoutGrid,
  Smile,
  Hand,
  Lock,
  PhoneOff,
  HelpCircle, 
  MessageSquare, 
  StickyNote, 
  Plus, 
  AlertTriangle, 
  Zap,
  Volume2,
  VolumeX
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  avatar: string;
  timestamp: string;
  isTeacher?: boolean;
}

interface StickyCard {
  id: string;
  text: string;
  author: string;
  color: string;
}

interface FloatingEmoji {
  id: string;
  char: string;
  left: number;
}

interface LiveClassroomProps {
  isLiveActive?: boolean;
  liveTitle?: string;
  activePoll?: {
    question: string;
    options: string[];
    correctIndex: number;
    simulatedVotes: number[];
  };
  user?: {
    name: string;
    phone: string;
    avatar: string;
    role: "student" | "teacher";
  } | null;
}

interface LocalWebcamStreamProps {
  stream: MediaStream | null;
  className?: string;
  error?: string | null;
}

const LocalWebcamStream: React.FC<LocalWebcamStreamProps> = ({ stream, className, error }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  if (error) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-950/60 p-2 text-center border border-rose-500/20 rounded-xl z-10">
        <VideoOff className="w-5 h-5 text-rose-400 mb-1 animate-pulse" />
        <span className="text-[9px] text-rose-300 font-bold">Camera Error</span>
        <span className="text-[7px] text-rose-400 mt-0.5 max-w-[90px] leading-tight select-none">
          Click Allow Camera
        </span>
      </div>
    );
  }

  if (!stream) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-950/60 p-2 text-center border border-indigo-500/10 rounded-xl z-10">
        <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin mb-1"></div>
        <span className="text-[9px] text-indigo-300 font-bold">Starting...</span>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className={`w-full h-full object-cover rounded-xl ${className || ""}`}
    />
  );
};

export default function LiveClassroom({
  isLiveActive = true,
  liveTitle = "Software Architectures & React Lifecycles",
  activePoll,
  user
}: LiveClassroomProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: "Noah Chen",
      text: "Is the server-side API proxy strictly required for hiding Gemini credentials?",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80",
      timestamp: "10:41 AM",
    },
    {
      id: "2",
      sender: "Professor Evelyn Vance",
      text: "Yes, Noah! Browser clients are completely public. Any keys stored in the frontend can be extracted easily via dev tools, so standardizing server-side API pathways is vital.",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
      timestamp: "10:42 AM",
      isTeacher: true,
    },
    {
      id: "3",
      sender: "Sophia Rodriguez",
      text: "Got it! That makes so much sense. I'm adding an Express middleware now.",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=80&q=80",
      timestamp: "10:43 AM",
    },
  ]);
  const [inputChat, setInputChat] = useState("");
  const [stickyNotes, setStickyNotes] = useState<StickyCard[]>([
    { id: "s1", text: "Store API keys server side ALWAYS!", author: "Professor Vance", color: "bg-amber-950/40 border-amber-500/30 text-amber-300" },
    { id: "s2", text: "React state schedules virtual DOM updates. It does not trigger immediately on the same line.", author: "Noah", color: "bg-indigo-950/40 border-indigo-500/30 text-indigo-300" },
    { id: "s3", text: "TypeScript is design-time and compile-time only.", author: "Sophia", color: "bg-emerald-950/40 border-emerald-500/30 text-emerald-300" },
  ]);
  const [newStickyText, setNewStickyText] = useState("");
  const [newStickyColor, setNewStickyColor] = useState("bg-indigo-950/40 border-indigo-500/30 text-indigo-300");
  const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);
  const [activeQuizAnswer, setActiveQuizAnswer] = useState<number | null>(null);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [viewerCount, setViewerCount] = useState(48);

  // Zoom Live Stream State
  const [zoomMuted, setZoomMuted] = useState(false);
  const [zoomVideoOn, setZoomVideoOn] = useState(true);
  const [zoomScreenSharing, setZoomScreenSharing] = useState(false);
  const [zoomHandRaised, setZoomHandRaised] = useState(false);
  const [zoomViewMode, setZoomViewMode] = useState<"speaker" | "gallery">("speaker");
  const [zoomRecordingTime, setZoomRecordingTime] = useState(124); // start at ~2 mins
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Real-time WebSocket support
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [participants, setParticipants] = useState<any[]>([]);
  const [syncedPoll, setSyncedPoll] = useState<any>(null);

  useEffect(() => {
    if (!isPlaying || !isLiveActive) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setConnected(false);
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      ws.send(JSON.stringify({
        type: "join",
        payload: {
          name: user?.name || "Alex Mercer",
          phone: user?.phone || `anon-${Date.now()}`,
          avatar: user?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80",
          role: user?.role || "student",
          muted: zoomMuted,
          videoOn: zoomVideoOn,
          handRaised: zoomHandRaised
        }
      }));
    };

    ws.onmessage = (event) => {
      try {
        const { type, payload } = JSON.parse(event.data);
        switch (type) {
          case "init": {
            if (payload.chatMessages && payload.chatMessages.length > 0) {
              setChatMessages(payload.chatMessages);
            }
            if (payload.stickyNotes) {
              setStickyNotes(payload.stickyNotes);
            }
            setParticipants(payload.participants);
            setSyncedPoll(payload.activePoll);
            break;
          }
          case "presence:update": {
            setParticipants(payload.participants);
            break;
          }
          case "chat:message": {
            setChatMessages((prev) => [...prev, payload.message]);
            break;
          }
          case "sticky:update": {
            setStickyNotes(payload.stickyNotes);
            break;
          }
          case "reaction:receive": {
            const id = `emoji-${Date.now()}-${Math.random()}`;
            setFloatingEmojis((prev) => [...prev, { id, char: payload.char, left: payload.left }]);
            setTimeout(() => {
              setFloatingEmojis((prev) => prev.filter((e) => e.id !== id));
            }, 3000);
            break;
          }
          case "poll:update": {
            setSyncedPoll(payload.activePoll);
            setIsQuizSubmitted(false);
            setActiveQuizAnswer(null);
            break;
          }
        }
      } catch (err) {
        console.error("Error parsing student WS message:", err);
      }
    };

    ws.onclose = () => {
      setConnected(false);
    };

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [isPlaying, isLiveActive, user]);

  // Synchronize presence changes with the server
  useEffect(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "presence:update",
        payload: {
          muted: zoomMuted,
          videoOn: zoomVideoOn,
          handRaised: zoomHandRaised
        }
      }));
    }
  }, [zoomMuted, zoomVideoOn, zoomHandRaised]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Laptop Camera Connection Manager
  useEffect(() => {
    let activeStream: MediaStream | null = null;

    async function startCamera() {
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user"
          },
          audio: false // Kept false to prevent echo and screeching feedback
        });
        activeStream = stream;
        setCameraStream(stream);
      } catch (err: any) {
        console.error("Failed to access laptop webcam:", err);
        setCameraError(err?.message || "Webcam access denied");
      }
    }

    function stopCamera() {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
        activeStream = null;
      }
      setCameraStream(null);
    }

    if (isPlaying && isLiveActive && zoomVideoOn) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isPlaying, isLiveActive, zoomVideoOn]);

  // Periodic frame capturer to send real webcam frames to the teacher
  useEffect(() => {
    if (!cameraStream || !zoomVideoOn) return;

    const videoEl = document.createElement("video");
    videoEl.srcObject = cameraStream;
    videoEl.muted = true;
    videoEl.playsInline = true;
    
    // Play with a safe catch
    videoEl.play().catch((e) => console.log("Silent placeholder play block", e));

    const canvasEl = document.createElement("canvas");
    canvasEl.width = 160;
    canvasEl.height = 120;
    const ctx = canvasEl.getContext("2d");

    const sendFrame = () => {
      if (videoEl.readyState >= 2) { // HAVE_CURRENT_DATA
        if (ctx) {
          ctx.drawImage(videoEl, 0, 0, 160, 120);
          try {
            const dataUrl = canvasEl.toDataURL("image/jpeg", 0.3); // 30% quality JPEG is extremely lightweight
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(JSON.stringify({
                type: "stream:frame",
                payload: { frame: dataUrl }
              }));
            }
          } catch (err) {
            console.error("Failed to extract frame:", err);
          }
        }
      }
    };

    // Initial delay and interval
    const timeoutId = setTimeout(sendFrame, 1200);
    const intervalId = setInterval(sendFrame, 2200);

    return () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
      videoEl.pause();
      try {
        videoEl.srcObject = null;
      } catch (e) {}
    };
  }, [cameraStream, zoomVideoOn]);

  // Increment live recording timer
  useEffect(() => {
    if (!isPlaying || !isLiveActive) return;
    const interval = setInterval(() => {
      setZoomRecordingTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, isLiveActive]);

  // Handle hand raised notification in chat
  useEffect(() => {
    if (zoomHandRaised) {
      const studentName = user?.name || "Alex Mercer";
      const handRaisedMsg: ChatMessage = {
        id: `hand-raised-${Date.now()}`,
        sender: "System Alert",
        text: `✋ ${studentName} raised their hand to ask a question!`,
        avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        // Broadcast hand raise to other students via chat messages
        wsRef.current.send(JSON.stringify({
          type: "chat:send",
          payload: { text: "✋ I raised my hand to ask a question!" }
        }));
      } else {
        setChatMessages((prev) => [...prev, handRaisedMsg]);
      }
    }
  }, [zoomHandRaised]);

  // Classroom Live Poll details
  const LIVE_QUIZ = {
    question: "Why should we avoid updating state variables directly (e.g. this.state.score = 5) in React?",
    options: [
      "It will trigger typescript compiler syntax errors instantly",
      "It does not trigger scheduled component re-renders, leaving the UI stale",
      "It permanently deletes elements inside the client-side localStorage keys",
      "It forces the browser to issue a complete website hard refresh"
    ],
    correctIndex: 1,
    simulatedVotes: [12, 78, 4, 6], // ratios
  };

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  useEffect(() => {
    setActiveQuizAnswer(null);
    setIsQuizSubmitted(false);
  }, [activePoll, syncedPoll]);

  const currentPoll = syncedPoll || activePoll || LIVE_QUIZ;

  // Simulate viewer fluctuation and incoming student messages
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      // If we are connected and have multiple participants, use real participants count
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && participants.length > 0) {
        setViewerCount(participants.length);
        return;
      }

      // Fluctuate viewers slightly
      setViewerCount((prev) => Math.max(30, Math.min(120, prev + Math.floor(Math.random() * 5) - 2)));

      // Occasional random classmate chat message
      const classmates = [
        { name: "Emily Cooper", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&q=80" },
        { name: "Liam Vance", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80" },
        { name: "Chloe Bennett", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=80&q=80" },
        { name: "James Miller", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80" },
      ];

      const statements = [
        "What is the maximum token limit for context blocks?",
        "Oh wow, the digital whiteboard is such an awesome visual tool!",
        "Is there a homework checklist for this track?",
        "Submitting my understanding signal now!",
        "I just checked off the Web dev track milestone!",
        "This interactive slide is super clean.",
      ];

      const chosenClassmate = classmates[Math.floor(Math.random() * classmates.length)];
      const chosenStatement = statements[Math.floor(Math.random() * statements.length)];

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      setChatMessages((prev) => [
        ...prev,
        {
          id: String(prev.length + 1),
          sender: chosenClassmate.name,
          text: chosenStatement,
          avatar: chosenClassmate.avatar,
          timestamp: timeStr,
        },
      ]);
    }, 7000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputChat.trim()) return;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "chat:send",
        payload: { text: inputChat.trim() }
      }));
      setInputChat("");
    } else {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const senderName = user ? `${user.name} (${user.role === "teacher" ? "Faculty" : "You"})` : "Alex Mercer (You)";
      const senderAvatar = user ? user.avatar : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80";
      const senderIsTeacher = user ? user.role === "teacher" : false;

      setChatMessages((prev) => [
        ...prev,
        {
          id: String(prev.length + 1),
          sender: senderName,
          text: inputChat.trim(),
          avatar: senderAvatar,
          timestamp: timeStr,
          isTeacher: senderIsTeacher,
        },
      ]);
      setInputChat("");

      // Instructors replies after 2 seconds (skip if sender is already a teacher)
      if (!senderIsTeacher) {
        setTimeout(() => {
          setChatMessages((prev) => [
            ...prev,
            {
              id: String(prev.length + 1),
              sender: "Professor Evelyn Vance",
              text: "Excellent contribution, Alex. Your point perfectly reinforces our core curriculum goal!",
              avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
              timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isTeacher: true,
            },
          ]);
        }, 2000);
      }
    }
  };

  const handleAddSticky = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStickyText.trim()) return;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "sticky:create",
        payload: {
          text: newStickyText.trim(),
          color: newStickyColor
        }
      }));
      setNewStickyText("");
    } else {
      const authorName = user ? user.name : "Alex (You)";

      const newSticky: StickyCard = {
        id: `s-${Date.now()}`,
        text: newStickyText.trim(),
        author: authorName,
        color: newStickyColor,
      };

      setStickyNotes([...stickyNotes, newSticky]);
      setNewStickyText("");
    }
  };

  const handleDeleteSticky = (noteId: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "sticky:delete",
        payload: { id: noteId }
      }));
    } else {
      setStickyNotes((prev) => prev.filter((s) => s.id !== noteId));
    }
  };

  const triggerReaction = (char: string) => {
    const id = `emoji-${Date.now()}-${Math.random()}`;
    const left = Math.floor(Math.random() * 80) + 10; // random 10% to 90% wide
    setFloatingEmojis((prev) => [...prev, { id, char, left }]);

    // auto cleanup emoji after 3 seconds
    setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((e) => e.id !== id));
    }, 3000);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "reaction:send",
        payload: { char }
      }));
    }
  };

  // Combine real participants and fallback mock participants to maintain a rich view,
  // but prioritize real active peers.
  const MOCK_PARTICIPANTS = [
    { name: "Dr. Evelyn Vance", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80", role: "teacher", muted: false, videoOn: true, handRaised: false, phone: "mock-1" },
    { name: "Sarah Mwangi", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&q=80", role: "student", muted: false, videoOn: true, handRaised: false, phone: "mock-2" },
    { name: "Liam Kiprop", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80", role: "student", muted: true, videoOn: true, handRaised: false, phone: "mock-3" },
    { name: "Kamau Njoroge", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80", role: "student", muted: true, videoOn: false, handRaised: false, phone: "mock-4" },
    { name: "Amina Omondi", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=80&q=80", role: "student", muted: true, videoOn: false, handRaised: false, phone: "mock-5" }
  ];

  const realOthers = participants.filter((p) => p.phone !== user?.phone);
  const displayedParticipants = [...realOthers];
  if (displayedParticipants.length < 5) {
    const mockToAdd = MOCK_PARTICIPANTS.filter(
      (m) => !realOthers.some((r) => r.phone === m.phone || r.name === m.name)
    );
    displayedParticipants.push(...mockToAdd.slice(0, 5 - displayedParticipants.length));
  }

  return (
    <div className="space-y-6 text-slate-200 font-sans animate-fade-in">
      
      {/* Top Session Title Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#161B22] border border-white/5 p-4 rounded-2xl shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center animate-pulse">
            <Mic className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] text-white font-bold px-1.5 py-0.5 rounded uppercase tracking-wider text-center ${
                isLiveActive ? "bg-rose-500 animate-pulse" : "bg-slate-700"
              }`}>
                {isLiveActive ? "Live Class" : "Stream Offline"}
              </span>
              <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-500" /> {isLiveActive ? viewerCount : 0} Scholars online
              </span>
            </div>
            <h2 className="font-display font-extrabold text-base text-white leading-tight">
              {liveTitle}
            </h2>
          </div>
        </div>
        
        {/* Toggle stream control */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          disabled={!isLiveActive}
          className={`text-xs font-bold px-4 py-2 rounded-xl border transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            isPlaying
              ? "bg-rose-950/20 text-rose-400 border-rose-500/20 hover:bg-rose-950/40"
              : "bg-indigo-600 text-white border-transparent hover:bg-indigo-500"
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Class Feed</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>Join Live Stream</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Interactive Lecture video and whiteboard */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Lecture Screen with Emojis reaction overlay */}
          <div className="relative aspect-video rounded-2xl bg-[#0D1117] border border-white/5 shadow-2xl overflow-hidden flex flex-col justify-between p-4 group">
            
            {/* Float Emoji Container */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
              {floatingEmojis.map((emoji) => (
                <span
                  key={emoji.id}
                  style={{ left: `${emoji.left}%` }}
                  className="absolute bottom-4 text-3xl animate-float-emoji pointer-events-none select-none filter drop-shadow-md"
                >
                  {emoji.char}
                </span>
              ))}
            </div>

            {/* Simulated Live Stream Feed Graphic */}
            <div className="absolute inset-0 flex items-center justify-center">
              {!isLiveActive ? (
                <div className="text-center space-y-3 p-6 max-w-md select-none bg-black/40 backdrop-blur-md rounded-2xl border border-white/5 shadow-2xl z-10">
                  <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto animate-pulse" />
                  <p className="text-sm text-white font-extrabold tracking-wide uppercase">Broadcasting is Offline</p>
                  <p className="text-xs text-slate-400">
                    The teaching faculty has ended this live broadcast session or has not started it yet. Please check back later.
                  </p>
                  <span className="inline-block text-[9px] bg-white/5 px-2 py-0.5 border border-white/5 rounded text-slate-500 font-mono">
                    STATUS: DISCONNECTED
                  </span>
                </div>
              ) : isPlaying ? (
                /* ZOOM MEETING ACTIVE GRID / VIEW */
                <div className="absolute inset-0 w-full h-full p-3 bg-[#080B10]">
                  {/* ZOOM WATERMARK / STATUS HEADER OVERLAY */}
                  <div className="absolute top-3 left-4 right-4 flex justify-between items-center z-10 pointer-events-none">
                    <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/5 shadow-md">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                      <span className="text-[10px] text-white font-extrabold uppercase tracking-widest font-mono">
                        🔴 LIVE • Zoom Classroom
                      </span>
                      <span className="text-white/30">|</span>
                      <span className="text-[9px] text-slate-300 font-bold font-mono">
                        REC {formatTime(zoomRecordingTime)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/5 text-[10px] text-emerald-400 font-bold shadow-md">
                      <Lock className="w-3 h-3 text-emerald-400" />
                      <span>Encrypted (KICD)</span>
                    </div>
                  </div>

                  {zoomScreenSharing ? (
                    /* SCREEN SHARE SIMULATED SCREEN */
                    <div className="absolute inset-0 w-full h-full bg-[#1e2530] flex flex-col items-center justify-center p-6 text-center select-none animate-fade-in z-0">
                      <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 animate-bounce">
                        <Monitor className="w-8 h-8" />
                      </div>
                      <h4 className="text-base font-extrabold text-white">You are sharing your screen</h4>
                      <p className="text-xs text-slate-400 max-w-sm mt-1">
                        Other students in the CBC & 8-4-4 Academy are viewing your active viewport. Press "Stop Share" below to return.
                      </p>
                      <button
                        onClick={() => setZoomScreenSharing(false)}
                        className="mt-4 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                      >
                        Stop Sharing Screen
                      </button>
                    </div>
                  ) : zoomViewMode === "speaker" ? (
                    /* SPEAKER VIEW: LECTURER BIG, STUDENTS FLOAT */
                    <div className="relative w-full h-full rounded-xl overflow-hidden z-0">
                      {/* MAIN SPEAKER: TEACHER */}
                      <video
                        src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover rounded-xl border border-white/5 bg-[#0D1117]"
                      />
                      {/* Teacher Overlay Name Card */}
                      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                        <span className="text-[10px] text-white font-bold">
                          {user && user.role === "teacher" ? user.name : "Dr. Evelyn Vance (Host)"}
                        </span>
                        <span className="bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[7px] font-bold px-1.5 py-0.2 rounded uppercase">
                          Lecturer
                        </span>
                      </div>

                      {/* FILMSTRIP OF FLOATING PARTICIPANTS ON TOP-RIGHT */}
                      <div className="absolute top-14 right-3 flex flex-col gap-2.5 max-w-[120px] w-full z-10 max-h-[70%] overflow-y-auto no-scrollbar">
                        {/* Tile 1: Student (You) */}
                        <div className="bg-[#0D1117]/90 border border-white/10 rounded-xl p-2 flex flex-col items-center justify-center aspect-video relative shadow-xl overflow-hidden group shrink-0">
                          {zoomVideoOn ? (
                            <div className="absolute inset-0">
                              <LocalWebcamStream stream={cameraStream} error={cameraError} />
                            </div>
                          ) : (
                            <img
                              src={user?.avatar || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=60&q=80"}
                              alt="You"
                              className="w-7 h-7 rounded-full object-cover border border-white/10"
                            />
                          )}
                          <div className="absolute bottom-1 left-1.5 right-1.5 flex justify-between items-center bg-black/40 px-1 py-0.5 rounded text-[8px] text-slate-300 truncate font-semibold">
                            <span className="truncate">You</span>
                            <span>{zoomMuted ? "🔇" : "🎙️"}</span>
                          </div>
                          {zoomHandRaised && (
                            <div className="absolute top-1 right-1 bg-amber-500 p-0.5 rounded-full z-10">
                              <Hand className="w-2.5 h-2.5 text-black" />
                            </div>
                          )}
                        </div>

                        {/* Real-time Dynamic Peers */}
                        {displayedParticipants.slice(0, 3).map((peer, i) => (
                          <div key={peer.phone || i} className={`bg-[#0D1117]/90 border ${peer.handRaised ? "border-amber-500 animate-pulse" : "border-white/10"} rounded-xl p-2 flex flex-col items-center justify-center aspect-video relative shadow-xl overflow-hidden shrink-0`}>
                            <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center">
                              {peer.avatar ? (
                                <img
                                  src={peer.avatar}
                                  alt={peer.name}
                                  className="w-7 h-7 rounded-full object-cover border border-white/10"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-indigo-900 border border-white/10 flex items-center justify-center text-[10px] font-extrabold text-indigo-300">
                                  {peer.name.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                            </div>
                            <div className="absolute bottom-1 left-1.5 right-1.5 flex justify-between items-center bg-black/40 px-1 py-0.5 rounded text-[8px] text-slate-300 truncate font-semibold">
                              <span className="truncate">{peer.name}</span>
                              <span>{peer.muted ? "🔇" : "🎙️"}</span>
                            </div>
                            {peer.handRaised && (
                              <div className="absolute top-1 right-1 bg-amber-500 p-0.5 rounded-full z-10">
                                <Hand className="w-2.5 h-2.5 text-black" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* GALLERY VIEW: 2x3 EQUAL SIZED MULTI-CAM GRID */
                    <div className="grid grid-cols-3 gap-3 w-full h-full pb-1 z-0 animate-fade-in">
                      {/* Tile 1: Instructor */}
                      <div className="bg-[#111622] border-2 border-emerald-500 rounded-xl relative overflow-hidden flex flex-col justify-between p-2">
                        <video
                          src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="absolute inset-0 w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-0 border-2 border-emerald-500 rounded-lg animate-pulse pointer-events-none"></div>
                        <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded text-[9px] font-bold text-white flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>{user && user.role === "teacher" ? user.name : "Dr. Evelyn Vance (Host)"}</span>
                        </div>
                        <span className="absolute top-2 right-2 bg-emerald-500 text-black text-[7px] font-extrabold px-1.5 py-0.5 rounded font-mono">
                          ACTIVE SPEAKER
                        </span>
                      </div>

                      {/* Tile 2: Student (You) */}
                      <div className={`border rounded-xl relative overflow-hidden flex flex-col items-center justify-center p-4 transition-all ${
                        zoomVideoOn ? "bg-gradient-to-br from-indigo-950 to-slate-900 border-indigo-500/50" : "bg-[#111622] border-white/5"
                      }`}>
                        {zoomVideoOn ? (
                          <div className="absolute inset-0">
                            <LocalWebcamStream stream={cameraStream} error={cameraError} />
                          </div>
                        ) : (
                          <div className="text-center space-y-2">
                            <div className="w-11 h-11 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center mx-auto text-xs font-bold text-slate-300">
                              {user?.name ? user.name.slice(0,2).toUpperCase() : "AM"}
                            </div>
                            <span className="text-[9px] text-slate-500 font-semibold block">Camera Off</span>
                          </div>
                        )}
                        {/* Name and mic status */}
                        <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[9px] text-slate-300 font-semibold flex items-center gap-1">
                          <span>You (Student)</span>
                          <span>{zoomMuted ? "🔇" : "🎙️"}</span>
                        </div>

                        {zoomHandRaised && (
                          <div className="absolute top-2 right-2 bg-amber-500 text-black text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 shadow-md">
                            <span>✋ Hand Raised</span>
                          </div>
                        )}
                      </div>

                      {/* Dynamically mapped peers */}
                      {displayedParticipants.slice(0, 4).map((peer, idx) => (
                        <div key={peer.phone || idx} className={`bg-[#111622] border ${peer.handRaised ? "border-amber-500/80" : "border-white/5"} rounded-xl relative overflow-hidden flex flex-col items-center justify-center p-3`}>
                          <div className="text-center space-y-2">
                            {peer.avatar ? (
                              <img
                                src={peer.avatar}
                                alt={peer.name}
                                className="w-11 h-11 rounded-full object-cover border border-white/10 mx-auto animate-fade-in"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-full bg-indigo-900 border border-white/10 flex items-center justify-center mx-auto text-xs font-extrabold text-indigo-300 animate-fade-in">
                                {peer.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <span className="text-[9px] text-slate-500 font-semibold block">
                              {peer.role === "teacher" ? "Lecturer" : "Connected"}
                            </span>
                          </div>
                          <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[9px] text-slate-300 font-semibold flex items-center gap-1 max-w-[90%]">
                            <span className="truncate">{peer.name}</span>
                            <span>{peer.muted ? "🔇" : "🎙️"}</span>
                          </div>
                          {peer.handRaised && (
                            <div className="absolute top-2 right-2 bg-amber-500 text-black text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 shadow-md">
                              <span>✋ Hand Raised</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* PAUSED STATE */
                <div className="text-center space-y-3 p-6 max-w-md select-none bg-black/40 backdrop-blur-md rounded-2xl border border-white/5 shadow-2xl z-10">
                  <Play className="w-10 h-10 text-indigo-500 mx-auto animate-bounce" />
                  <p className="text-xs text-slate-400 font-semibold">Lecture video stream is currently paused</p>
                  <p className="text-[10px] text-slate-500">Click Join Live Stream in the header or button below to start the classroom call.</p>
                </div>
              )}
            </div>

            {/* ZOOM INTERACTIVE BAR - FIXED TO THE BOTTOM (Z-INDEX 10) */}
            <div className="relative mt-auto z-10 bg-black/85 backdrop-blur-lg p-2 rounded-xl border border-white/10 flex items-center justify-between gap-2 shadow-2xl select-none">
              
              {/* Left group: Audio and Video */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setZoomMuted(!zoomMuted)}
                  disabled={!isPlaying}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center min-w-[50px] transition-all cursor-pointer ${
                    zoomMuted 
                      ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" 
                      : "bg-white/5 hover:bg-white/10 text-slate-200 border border-white/5"
                  }`}
                  title={zoomMuted ? "Unmute microphone" : "Mute microphone"}
                >
                  {zoomMuted ? <MicOff className="w-4 h-4 mb-0.5 text-rose-400" /> : <Mic className="w-4 h-4 mb-0.5 text-slate-300" />}
                  <span>{zoomMuted ? "Unmute" : "Mute"}</span>
                </button>

                <button
                  onClick={() => setZoomVideoOn(!zoomVideoOn)}
                  disabled={!isPlaying}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center min-w-[50px] transition-all cursor-pointer ${
                    !zoomVideoOn 
                      ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" 
                      : "bg-white/5 hover:bg-white/10 text-slate-200 border border-white/5"
                  }`}
                  title={zoomVideoOn ? "Stop webcam stream" : "Start webcam stream"}
                >
                  {zoomVideoOn ? <Video className="w-4 h-4 mb-0.5 text-indigo-400" /> : <VideoOff className="w-4 h-4 mb-0.5 text-rose-400" />}
                  <span>{zoomVideoOn ? "Stop Video" : "Start Video"}</span>
                </button>
              </div>

              {/* Middle group: Hand raised, screen share, layout view, reactions trigger */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setZoomHandRaised(!zoomHandRaised)}
                  disabled={!isPlaying}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                    zoomHandRaised
                      ? "bg-amber-500 text-black font-extrabold"
                      : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
                  }`}
                >
                  <Hand className={`w-3.5 h-3.5 mb-0.5 ${zoomHandRaised ? "text-black animate-bounce" : "text-amber-400"}`} />
                  <span>{zoomHandRaised ? "Lower" : "Raise Hand"}</span>
                </button>

                <button
                  onClick={() => setZoomScreenSharing(!zoomScreenSharing)}
                  disabled={!isPlaying}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                    zoomScreenSharing
                      ? "bg-indigo-600 text-white"
                      : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5 mb-0.5 text-indigo-400" />
                  <span>{zoomScreenSharing ? "Stop Share" : "Share Screen"}</span>
                </button>

                <button
                  onClick={() => setZoomViewMode(zoomViewMode === "speaker" ? "gallery" : "speaker")}
                  disabled={!isPlaying}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 flex flex-col items-center justify-center transition-all cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 mb-0.5 text-rose-400" />
                  <span>{zoomViewMode === "speaker" ? "Gallery View" : "Speaker View"}</span>
                </button>

                {/* Vertical Separator */}
                <span className="w-px h-6 bg-white/10 mx-1"></span>

                {/* Quick emojis bar right inside Zoom bar */}
                <div className="hidden sm:flex items-center gap-1">
                  {["❤️", "🔥", "👏", "🤯", "❓"].map((emo) => (
                    <button
                      key={emo}
                      onClick={() => triggerReaction(emo)}
                      disabled={!isPlaying}
                      className="w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center text-xs cursor-pointer active:scale-95 transition-all disabled:opacity-20"
                    >
                      {emo}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right group: End call */}
              <div className="flex items-center">
                <button
                  onClick={() => setIsPlaying(false)}
                  disabled={!isPlaying}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold flex flex-col items-center justify-center min-w-[50px] transition-all cursor-pointer disabled:opacity-40"
                  title="Leave this Zoom lecture call"
                >
                  <PhoneOff className="w-4 h-4 mb-0.5 text-white" />
                  <span>Leave</span>
                </button>
              </div>

            </div>

          </div>

          {/* DYNAMIC POPUP CLASSROOM QUIZ (Pushed by Professor Vance) */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex items-center gap-2 text-indigo-400">
              <Zap className="w-5 h-5 animate-bounce text-indigo-400 shrink-0" />
              <span className="text-xs font-display font-extrabold uppercase tracking-wider">
                {user && user.role === "teacher" ? user.name : "Professor Vance"}: Active Class Poll check-in
              </span>
            </div>

            <h3 className="font-semibold text-white text-sm leading-snug">
              {currentPoll.question}
            </h3>

            <div className="space-y-2">
              {currentPoll.options.map((option, idx) => {
                const isSelected = activeQuizAnswer === idx;
                const isCorrect = idx === currentPoll.correctIndex;
                
                // compute poll bar ratio
                const totalVotes = currentPoll.simulatedVotes.reduce((a, b) => a + b, 0);
                // add user vote if submitted
                const originalVotes = currentPoll.simulatedVotes[idx];
                const finalVotes = isQuizSubmitted && isSelected ? originalVotes + 1 : originalVotes;
                const finalTotal = isQuizSubmitted ? totalVotes + 1 : totalVotes;
                const ratio = Math.round((finalVotes / finalTotal) * 100);

                return (
                  <button
                    key={idx}
                    disabled={isQuizSubmitted}
                    onClick={() => setActiveQuizAnswer(idx)}
                    className={`w-full text-left relative overflow-hidden rounded-xl border transition-all p-3 flex justify-between items-center ${
                      isQuizSubmitted
                        ? isCorrect
                          ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-300"
                          : isSelected
                            ? "bg-rose-950/20 border-rose-500/20 text-rose-300"
                            : "bg-transparent border-white/5 text-slate-500 opacity-60"
                        : isSelected
                          ? "bg-indigo-950/40 border-indigo-500 text-white"
                          : "bg-transparent border-white/5 text-slate-300 hover:bg-white/5 hover:border-white/10"
                    }`}
                  >
                    {/* Simulated poll ratio bar background */}
                    {isQuizSubmitted && (
                      <div
                        style={{ width: `${ratio}%` }}
                        className={`absolute inset-y-0 left-0 -z-10 transition-all duration-700 opacity-15 ${
                          isCorrect ? "bg-emerald-500" : isSelected ? "bg-rose-500" : "bg-indigo-500"
                        }`}
                      ></div>
                    )}

                    <span className="text-xs font-semibold relative z-10 pr-4">{option}</span>
                    {isQuizSubmitted && (
                      <span className="text-[10px] font-mono font-bold bg-[#0D1117] px-2 py-0.5 border border-white/5 rounded relative z-10 shrink-0">
                        {ratio}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {!isQuizSubmitted ? (
              <div className="flex justify-end pt-1">
                <button
                  disabled={activeQuizAnswer === null}
                  onClick={() => setIsQuizSubmitted(true)}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer shadow-md disabled:text-slate-600"
                >
                  Submit Live Response
                </button>
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 italic">
                {activeQuizAnswer === currentPoll.correctIndex
                  ? "✓ Correct answer! Nice job analyzing state mutation constraints."
                  : "✗ Incorrect. Modifying local state variable references directly avoids triggering React schedulers."}
              </p>
            )}

          </div>

          {/* COLLABORATIVE DIGITAL WHITEBOARD (Sticky Notes board) */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <StickyNote className="w-5 h-5 text-indigo-400" />
                <h3 className="font-display font-bold text-sm text-white">
                  Collaborative Digital Whiteboard
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">
                Synchronized Workspace Sticky Wall
              </span>
            </div>

            {/* Notes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {stickyNotes.map((note) => (
                <div
                  key={note.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between h-28 shadow-sm transition-transform hover:-rotate-1 ${note.color}`}
                >
                  <p className="text-xs font-semibold leading-relaxed line-clamp-3">
                    "{note.text}"
                  </p>
                  <div className="flex justify-between items-center pt-2 mt-auto text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    <span>By {note.author}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Note Creation Form */}
            <form onSubmit={handleAddSticky} className="flex gap-3 bg-[#0D1117] p-2.5 rounded-xl border border-white/5">
              <input
                type="text"
                value={newStickyText}
                onChange={(e) => setNewStickyText(e.target.value)}
                placeholder="Pin a lecture discovery or question to the board..."
                maxLength={80}
                className="flex-1 bg-transparent text-xs px-2 py-1.5 text-white focus:outline-none placeholder:text-slate-500"
              />
              
              {/* Color selectors */}
              <div className="flex items-center gap-1.5 shrink-0 px-2 border-r border-l border-white/5">
                <button
                  type="button"
                  onClick={() => setNewStickyColor("bg-indigo-950/40 border-indigo-500/30 text-indigo-300")}
                  className={`w-4 h-4 rounded-full bg-indigo-500 border ${
                    newStickyColor.includes("indigo") ? "ring-2 ring-white" : "border-transparent"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setNewStickyColor("bg-amber-950/40 border-amber-500/30 text-amber-300")}
                  className={`w-4 h-4 rounded-full bg-amber-500 border ${
                    newStickyColor.includes("amber") ? "ring-2 ring-white" : "border-transparent"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setNewStickyColor("bg-emerald-950/40 border-emerald-500/30 text-emerald-300")}
                  className={`w-4 h-4 rounded-full bg-emerald-500 border ${
                    newStickyColor.includes("emerald") ? "ring-2 ring-white" : "border-transparent"
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={!newStickyText.trim()}
                className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all cursor-pointer disabled:opacity-40"
                title="Add Sticky Note"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

          </div>

        </div>

        {/* RIGHT COLUMN: Continuous Classroom Chat Stream */}
        <div className="lg:col-span-4 bg-[#161B22] border border-white/5 rounded-2xl flex flex-col h-[580px] shadow-lg overflow-hidden">
          
          <div className="bg-[#0D1117] border-b border-white/5 px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              <span className="font-display font-bold text-xs text-white">Interactive Live Lecture Chat</span>
            </div>
            <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" title="Active Synchronized Chat"></div>
          </div>

          {/* Chat Messages scroll hub */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0D1117]/30">
            {chatMessages.map((msg) => (
              <div key={msg.id} className="flex gap-3 items-start animate-fade-in">
                <img
                  src={msg.avatar}
                  alt={msg.sender}
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/10"
                />
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-bold truncate ${msg.isTeacher ? "text-indigo-400" : "text-white"}`}>
                      {msg.sender}
                    </span>
                    {msg.isTeacher && (
                      <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[8px] font-bold px-1.5 py-0.2 rounded uppercase">
                        Staff
                      </span>
                    )}
                    <span className="text-[8px] text-slate-500 font-semibold">{msg.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-normal break-words bg-[#1c232e] p-2.5 border border-white/5 rounded-xl rounded-tl-sm">
                    {msg.text}
                  </p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Chat entry bar */}
          <form onSubmit={handleSendChat} className="p-3 bg-[#161B22] border-t border-white/5 flex items-center gap-2">
            <input
              type="text"
              value={inputChat}
              onChange={(e) => setInputChat(e.target.value)}
              placeholder="Post an interactive class comment..."
              className="flex-1 bg-[#0D1117] text-xs px-3.5 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!inputChat.trim()}
              className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800/60 text-white flex items-center justify-center shadow-md transition-all cursor-pointer disabled:text-slate-600 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
