import React, { useState } from "react";
import { 
  User, 
  Camera, 
  GraduationCap, 
  Sparkles, 
  CheckCircle2, 
  BookOpen, 
  Award, 
  TrendingUp, 
  MessageSquare,
  Lock,
  Phone
} from "lucide-react";

interface TeacherProfileSettingsProps {
  user: { name: string; avatar: string; phone: string; role: "student" | "teacher" };
  onUpdateProfile: (name: string, avatar: string) => void;
}

export default function TeacherProfileSettings({ user, onUpdateProfile }: TeacherProfileSettingsProps) {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar);
  const [customAvatarUrl, setCustomAvatarUrl] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const PRESET_AVATARS = [
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
  ];

  const handlePresetSelect = (url: string) => {
    setAvatar(url);
    setCustomAvatarUrl("");
  };

  const handleApplyCustomUrl = () => {
    if (customAvatarUrl.trim() && customAvatarUrl.startsWith("http")) {
      setAvatar(customAvatarUrl.trim());
      setSuccessMsg("Custom profile photo URL applied!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } else {
      alert("Please enter a valid Image URL starting with http:// or https://");
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Name field cannot be left empty.");
      return;
    }
    onUpdateProfile(name.trim(), avatar);
    setSuccessMsg("Teacher profile updated successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="space-y-6 text-slate-200 font-sans animate-fade-in" id="teacher-profile-settings">
      
      {/* Immersive Upper Header with Teacher stats */}
      <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="relative group shrink-0">
            <img
              src={avatar}
              alt={name}
              className="w-16 h-16 md:w-20 md:h-20 rounded-2xl object-cover border-2 border-indigo-500/40 shadow-md group-hover:opacity-85 transition-opacity"
            />
            <div className="absolute -bottom-1 -right-1 bg-indigo-600 rounded-lg p-1 text-white border border-[#161B22] shadow">
              <Camera className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded leading-none">
                {user.role} Portal Access
              </span>
              <span className="text-[10px] font-bold uppercase bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded leading-none flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Authorized Academic Faculty
              </span>
            </div>
            <h2 className="font-display font-extrabold text-xl text-white leading-tight mt-1">{name}</h2>
            <p className="text-xs text-slate-400 font-mono flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-slate-500" /> Phone Username: {user.phone}
            </p>
          </div>
        </div>

        {/* High Level Quick Performance Stats */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 w-full md:w-auto relative z-10 pt-4 md:pt-0 border-t border-white/5 md:border-t-0">
          <div className="bg-[#0D1117]/80 p-3 rounded-xl border border-white/5 text-center min-w-[90px]">
            <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider font-sans">Classes Taught</p>
            <p className="text-base font-extrabold text-white mt-1">24</p>
          </div>
          <div className="bg-[#0D1117]/80 p-3 rounded-xl border border-white/5 text-center min-w-[90px]">
            <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider font-sans">Active Polls</p>
            <p className="text-base font-extrabold text-indigo-400 mt-1">15</p>
          </div>
          <div className="bg-[#0D1117]/80 p-3 rounded-xl border border-white/5 text-center min-w-[90px]">
            <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider font-sans">Student Rating</p>
            <p className="text-base font-extrabold text-emerald-400 mt-1">98%</p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2.5 animate-fade-in shadow-md">
          <CheckCircle2 className="w-4.5 h-4.5 shrink-0 animate-bounce" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Main Form controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Name inputs and avatar configurations */}
        <div className="lg:col-span-8 bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-6">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <User className="w-4.5 h-4.5 text-indigo-400" />
            <h3 className="font-display font-bold text-sm text-white">Modify Professional Identity</h3>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            
            {/* Name Input */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Full Name</label>
              <div className="relative">
                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Evelyn Vance"
                  className="w-full bg-[#0D1117] border border-white/5 rounded-xl text-xs p-3 pl-10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>

            {/* Choose Preselected Avatars */}
            <div className="space-y-2.5">
              <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                Select from Faculty Preset Photos
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {PRESET_AVATARS.map((url, idx) => {
                  const isSelected = avatar === url;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePresetSelect(url)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all p-0.5 cursor-pointer bg-[#0D1117] ${
                        isSelected 
                          ? "border-indigo-500 scale-105 shadow-md shadow-indigo-600/10" 
                          : "border-transparent opacity-60 hover:opacity-100 hover:scale-102"
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Preset ${idx + 1}`}
                        className="w-full h-full object-cover rounded-lg"
                      />
                      {isSelected && (
                        <div className="absolute bottom-1 right-1 bg-indigo-600 rounded-full p-0.5 text-white">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom URL Field */}
            <div className="space-y-2.5 pt-2">
              <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                Or Use Custom Profile Image URL
              </label>
              <div className="flex gap-2.5">
                <input
                  type="url"
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... or custom CDN image link"
                  className="flex-grow bg-[#0D1117] border border-white/5 rounded-xl text-xs p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={handleApplyCustomUrl}
                  className="px-4 py-2.5 rounded-xl bg-[#0D1117] hover:bg-slate-800 border border-white/5 text-slate-300 text-xs font-semibold cursor-pointer shrink-0 transition-all"
                >
                  Apply Url
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-white/5">
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all uppercase tracking-widest flex items-center gap-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Teacher Profile</span>
              </button>
            </div>

          </form>
        </div>

        {/* RIGHT COLUMN: Guide & Policy Notes */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Teacher Code of Conduct card */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-indigo-400" />
              <h4 className="font-display font-bold text-xs text-white uppercase tracking-wider">Faculty Guidelines</h4>
            </div>

            <ul className="space-y-3 text-[11px] text-slate-400 leading-relaxed font-sans">
              <li className="flex gap-2">
                <span className="text-indigo-400 font-bold">✓</span>
                <span>Keep your display name clear and readable so student participants can address you correctly during live lecture Q&A chats.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-400 font-bold">✓</span>
                <span>Pre-selected faculty images are optimized for fast container delivery and high contrast within the client visual layouts.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-400 font-bold">✓</span>
                <span>Updates made to your teacher profile credentials instantly propagate to all active student classroom sessions and live whiteboards.</span>
              </li>
            </ul>
          </div>

          {/* Secure Credential Details Card */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-md space-y-3 font-sans">
            <h4 className="font-display font-bold text-xs text-white uppercase tracking-wider">Authentication Profile</h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Account Role:</span>
                <span className="text-white font-mono font-bold capitalize">Faculty {user.role}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Access Status:</span>
                <span className="text-emerald-400 font-bold">✓ Verified Administrator</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Portal Scope:</span>
                <span className="text-indigo-300 font-semibold text-right">Classroom, Live, Dashboard, Broadcast</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
