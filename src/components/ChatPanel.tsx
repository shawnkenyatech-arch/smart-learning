import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, VideoLesson } from "../types";
import { Sparkles, Send, Loader2, RefreshCw, GraduationCap, ArrowDown } from "lucide-react";

interface ChatPanelProps {
  lesson: VideoLesson;
  courseTitle: string;
  currentTime: number;
}

export default function ChatPanel({ lesson, courseTitle, currentTime }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);

  // Suggested questions based on active lessons
  const SUGGESTED_QUESTIONS = [
    "Could you simplify the core concept explained here?",
    "What is a real-world production example of this?",
    "What are some common mistakes students make on this topic?",
    "Give me an analogy to memorize this."
  ];

  // Initialize with a welcome message from the Professor
  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        sender: "teacher",
        text: `Hello! I'm your AI Professor for "${courseTitle}". As you watch "${lesson.title}", feel free to type any doubts, ask for clarifications, or request a quick quiz here. I can assist you at any time!`,
        timestamp: "Now",
      }
    ]);
  }, [lesson, courseTitle]);

  // Scroll to bottom on new messages
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const formatTimestamp = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsgId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      sender: "student",
      text: textToSend,
      timestamp: formatTimestamp(currentTime),
    };

    // Append user message
    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      // Gather chat history for conversational context
      const chatHistory = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({
          role: m.sender === "student" ? "user" : "model",
          text: m.text,
        }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseTitle,
          videoTitle: lesson.title,
          videoDescription: lesson.description,
          timestamp: formatTimestamp(currentTime),
          message: textToSend,
          chatHistory,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: "teacher",
            text: data.text || "I was unable to formulate a response.",
            timestamp: "Now",
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: "system",
            text: `System Alert: ${data.error || "The AI classroom is temporarily offline. Please ensure GEMINI_API_KEY is active."}`,
            timestamp: "Error",
          },
        ]);
      }
    } catch (error) {
      console.error("Error communicating with teacher:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "system",
          text: "Communication error: Unable to reach the AI teaching module. Verify server connection.",
          timestamp: "Error",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage(inputText);
    }
  };

  return (
    <div className="bg-[#161B22] border border-white/5 rounded-2xl flex flex-col h-[520px] shadow-sm overflow-hidden">
      {/* Live Session Header */}
      <div className="bg-[#0D1117] border-b border-white/5 text-white px-5 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center font-display font-bold text-sm">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-display font-bold text-xs leading-none">Live Q&A Classroom</h3>
            <span className="text-[10px] text-indigo-400 font-medium">Synced with lesson timeline</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse border border-emerald-500/30">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
          <span>Professor Online</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0D1117]/30">
        {messages.map((msg) => {
          if (msg.sender === "system") {
            return (
              <div key={msg.id} className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl text-[11px] text-rose-300 flex items-start gap-2 animate-fade-in">
                <ArrowDown className="w-4 h-4 text-rose-500 shrink-0 rotate-180 mt-0.5" />
                <p className="leading-normal">{msg.text}</p>
              </div>
            );
          }

          const isTeacher = msg.sender === "teacher";
          return (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${isTeacher ? "self-start" : "self-end ml-auto"}`}
            >
              {/* Message Bubble */}
              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm transition-all animate-fade-in ${
                  isTeacher
                    ? "bg-[#1c232e] border border-white/5 text-slate-200 rounded-tl-sm"
                    : "bg-indigo-600 text-white rounded-tr-sm"
                }`}
              >
                {/* Visual markdown paragraph renderer */}
                <div className="space-y-1.5 whitespace-pre-wrap font-sans">
                  {msg.text}
                </div>
              </div>

              {/* Timestamp footer */}
              <div
                className={`text-[9px] font-semibold text-slate-500 mt-1 flex items-center gap-1 ${
                  isTeacher ? "justify-start" : "justify-end"
                }`}
              >
                <span>{isTeacher ? "AI Professor" : "You"}</span>
                <span>•</span>
                <span>at {msg.timestamp}</span>
              </div>
            </div>
          );
        })}

        {/* Loading / Writing State */}
        {isLoading && (
          <div className="flex flex-col max-w-[85%] self-start">
            <div className="p-4 bg-[#1c232e] border border-white/5 text-slate-400 rounded-2xl rounded-tl-sm flex items-center gap-2 shadow-sm animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span className="text-[11px] font-medium">Professor is reviewing concepts...</span>
            </div>
          </div>
        )}
        <div ref={threadEndRef} />
      </div>

      {/* Suggested chips panel */}
      {messages.length < 3 && !isLoading && (
        <div className="px-4 py-2 bg-[#1c232e]/50 border-t border-white/5 flex flex-col gap-1">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Suggested Questions</p>
          <div className="flex flex-wrap gap-1.5 py-1">
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                className="text-[10px] text-indigo-300 bg-indigo-950/40 hover:bg-indigo-950/70 border border-indigo-500/20 font-semibold py-1 px-2.5 rounded-lg transition-all cursor-pointer text-left leading-normal"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Inputs Bar */}
      <div className="p-3 bg-[#161B22] border-t border-white/5 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={isLoading}
          placeholder={`Ask about "${lesson.title}"...`}
          className="flex-1 bg-[#0D1117] text-xs px-3.5 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder:text-slate-500"
        />
        <button
          onClick={() => handleSendMessage(inputText)}
          disabled={!inputText.trim() || isLoading}
          className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800/60 text-white flex items-center justify-center shadow-md shadow-indigo-500/10 transition-all cursor-pointer disabled:shadow-none disabled:text-slate-600 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
