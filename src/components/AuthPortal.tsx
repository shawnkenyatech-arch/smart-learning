import React, { useState } from "react";
import { GraduationCap, Sparkles, Phone, Lock, User, ArrowRight, Chrome, Info, CheckCircle2, ArrowLeft, ShieldCheck, Cpu, Check, HelpCircle } from "lucide-react";
import { GRADE_OPTIONS, SUBJECT_OPTIONS } from "../data/kenyanSyllabus";

interface AuthPortalProps {
  onLoginSuccess: (
    userName: string, 
    userPhone: string, 
    userAvatar: string, 
    userRole: "student" | "teacher" | "admin" | "developer",
    studentClass?: string,
    subjectCombination?: string[]
  ) => void;
}

export default function AuthPortal({ onLoginSuccess }: AuthPortalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [isGoogleSsoFlow, setIsGoogleSsoFlow] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("grade-10");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(["mathematics", "kiswahili", "english"]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleToggleSubject = (subId: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subId)
        ? prev.filter((id) => id !== subId)
        : [...prev, subId]
    );
  };

  // OTP Verification flow
  const [step, setStep] = useState<"credentials" | "otp" | "secure">("credentials");
  const [otpCode, setOtpCode] = useState("");
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  // Secure staff credentials
  const [secureRole, setSecureRole] = useState<"admin" | "developer">("admin");
  const [secureCode, setSecureCode] = useState("");
  const [isVerifyingSecure, setIsVerifyingSecure] = useState(false);

  // Simulated avatars
  const AVATARS = [
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
  ];

  const handleSecureAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!secureCode) {
      setError("Please enter your security clearance code.");
      return;
    }

    setIsVerifyingSecure(true);

    setTimeout(() => {
      setIsVerifyingSecure(false);
      const trimmedCode = secureCode.trim();

      if (secureRole === "admin" && trimmedCode === "ADMIN123") {
        setSuccess("Clearance Level 1 Authorized! Welcoming Principal Admin...");
        setTimeout(() => {
          onLoginSuccess("Principal Administrator", "+1 (ADM) 000-0111", "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80", "admin");
        }, 1200);
      } else if (secureRole === "developer" && trimmedCode === "DEV123") {
        setSuccess("Dev Host Authorized! Mounting debug environment console...");
        setTimeout(() => {
          onLoginSuccess("Core Developer Node", "+1 (DEV) 000-0222", "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80", "developer");
        }, 1200);
      } else {
        setError(`Invalid clearance key for secure role: ${secureRole}. Please verify credentials.`);
      }
    }, 1500);
  };

  const handleCredentialAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!phone || !password || (isSignUp && !name)) {
      setError("Please fill in all required fields.");
      return;
    }

    if (isSignUp && role === "student") {
      if (!studentClass) {
        setError("Please select your class / grade level.");
        return;
      }
      if (selectedSubjects.length === 0) {
        setError("Please select at least one subject for your subject combination.");
        return;
      }
    }

    // Basic format filter
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 8) {
      setError("Please enter a valid phone number (at least 8 digits).");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    // Successful initial submit -> advance to OTP Verification step!
    setSuccess("Credentials accepted. Dynamic OTP verification code sent via SMS!");
    setTimeout(() => {
      setSuccess("");
      setStep("otp");
    }, 1200);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (otpCode.length < 4) {
      setError("Please enter the 4 to 6-digit code sent to your mobile device.");
      return;
    }

    setIsVerifyingOtp(true);

    setTimeout(() => {
      setIsVerifyingOtp(false);
      setSuccess(`${role === "teacher" ? "Faculty" : "Phone"} Number Verified! Welcome to the classroom.`);
      
      setTimeout(() => {
        if (isSignUp) {
          const randomAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
          onLoginSuccess(
            name, 
            phone, 
            randomAvatar, 
            role,
            role === "student" ? studentClass : undefined,
            role === "student" ? selectedSubjects : undefined
          );
        } else {
          const randomAvatar = AVATARS[role === "teacher" ? 2 : 0];
          // Extrapolate a human-friendly label from phone number
          const cleanPhone = phone.replace(/[^\d+]/g, "");
          const lastFour = cleanPhone.slice(-4);
          const formattedName = role === "teacher" ? `Professor-${lastFour || "Faculty"}` : `Scholar-${lastFour || "Mobile"}`;
          onLoginSuccess(formattedName, phone, randomAvatar, role);
        }
      }, 1000);
    }, 1500);
  };

  const handleTriggerGoogleSso = () => {
    setIsGoogleSsoFlow(true);
    setError("");
    setSuccess("");

    // Simulate standard Google OAuth login, mapping to a valid mobile user
    setTimeout(() => {
      setSuccess("Google SSO Authorized!");
      setTimeout(() => {
        onLoginSuccess(role === "teacher" ? "Dr. Alex Mercer" : "Alex Mercer", "+1 (555) 831-2940", AVATARS[role === "teacher" ? 2 : 1], role);
        setIsGoogleSsoFlow(false);
      }, 1200);
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[#0B0C10] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Dynamic Background Grid Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none"></div>
      
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-indigo-900/10 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-violet-950/10 blur-3xl pointer-events-none"></div>

      {/* Main Auth Container */}
      <div className="w-full max-w-md relative z-10">
        
        {/* Brand Logo and Header */}
        <div className="text-center mb-8 space-y-3">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-indigo-600 items-center justify-center text-white shadow-xl shadow-indigo-600/10 ring-4 ring-indigo-500/10 animate-pulse">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-display font-extrabold tracking-tight text-white">
              Teaching Academy Portal
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Join AI classrooms and live workshops via secure mobile authentication
            </p>
          </div>
        </div>

        {/* Credentials Form Box */}
        <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 shadow-2xl relative">
          
          {isGoogleSsoFlow ? (
            /* IMMERSIVE GOOGLE SSO FLOW SIMULATION */
            <div className="py-8 text-center space-y-6 animate-fade-in">
              <div className="relative inline-flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-lg ring-4 ring-indigo-500/10 animate-bounce">
                  <svg className="w-8 h-8" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M12 5.04c1.62 0 3.08.56 4.22 1.65l3.15-3.15C17.45 1.7 14.93 1 12 1 7.37 1 3.42 3.66 1.48 7.55l3.78 2.93C6.18 7.22 8.87 5.04 12 5.04z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.47h6.46c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.87 3.39-8.5z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.26 14.52a7.17 7.17 0 0 1 0-4.54L1.48 7.05a11.962 11.962 0 0 0 0 9.9l3.78-2.93c-.15-.47-.23-.97-.23-1.5z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.66-2.84c-1.01.68-2.31 1.09-4.27 1.09-3.13 0-5.82-2.18-6.74-5.44L1.48 16.34C3.42 20.34 7.37 23 12 23z"
                    />
                  </svg>
                </div>
                <div className="absolute inset-0 rounded-full border-2 border-indigo-500 animate-ping opacity-25"></div>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold text-white text-base">Signing in with Google</h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Connecting safely through Google SSO services and mapping profile security.
                </p>
              </div>

              {success ? (
                <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 px-3 py-1.5 rounded-full font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{success}</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 text-slate-500 text-xs">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-100"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-200"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-300"></span>
                </div>
              )}
            </div>
          ) : step === "otp" ? (
            /* DYNAMIC SMS OTP CODE CHALLENGE VERIFICATION SCREEN */
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center gap-2 text-indigo-400">
                <button
                  type="button"
                  onClick={() => {
                    setStep("credentials");
                    setError("");
                    setSuccess("");
                  }}
                  className="p-1 hover:bg-white/5 rounded-lg transition-all text-slate-400 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold uppercase tracking-wider">Back to Phone Sign-In</span>
              </div>

              <div className="text-center space-y-2 pb-2">
                <div className="inline-flex w-12 h-12 rounded-xl bg-indigo-950/40 border border-indigo-500/20 items-center justify-center text-indigo-400 mb-1">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">Enter SMS Code</h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                  We have sent a verification code to your device at <strong className="text-white">{phone}</strong>.
                </p>
              </div>

              {error && (
                <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}
              {success && (
                <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{success}</p>
                </div>
              )}

              <form onSubmit={handleOtpVerify} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block text-center">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    pattern="\d*"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="e.g. 123456"
                    className="w-full text-center py-3 bg-[#0D1117] border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono tracking-widest placeholder:text-slate-600 placeholder:tracking-normal"
                    required
                  />
                  <span className="block text-center text-[10px] text-slate-500">
                    Tip: Enter <strong className="text-indigo-400">123456</strong> or any code to authorize
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isVerifyingOtp}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  {isVerifyingOtp ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-75"></span>
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-150"></span>
                    </span>
                  ) : (
                    <>
                      <span>Verify and Proceed</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : step === "secure" ? (
            /* SECURE STAFF PORTAL ENTRANCE (ADMIN & DEVS) */
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center gap-2 text-indigo-400">
                <button
                  type="button"
                  onClick={() => {
                    setStep("credentials");
                    setError("");
                    setSuccess("");
                    setSecureCode("");
                  }}
                  className="p-1 hover:bg-white/5 rounded-lg transition-all text-slate-400 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold uppercase tracking-wider">Back to Standard Portal</span>
              </div>

              <div className="text-center space-y-2 pb-2">
                <div className="inline-flex w-12 h-12 rounded-xl bg-indigo-950/40 border border-indigo-500/20 items-center justify-center text-indigo-400 mb-1">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white font-display">Secure Staff Clearance</h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Enter your encrypted clearance passkey to decrypt restricted admin and developer dashboards.
                </p>
              </div>

              {/* Role selector for secure staff */}
              <div className="space-y-1.5 bg-[#0D1117]/60 p-2 rounded-xl border border-white/5">
                <div className="grid grid-cols-2 bg-[#0D1117] border border-white/5 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSecureRole("admin");
                      setError("");
                      setSuccess("");
                      setSecureCode("");
                    }}
                    className={`py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      secureRole === "admin"
                        ? "bg-indigo-600 text-white shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSecureRole("developer");
                      setError("");
                      setSuccess("");
                      setSecureCode("");
                    }}
                    className={`py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      secureRole === "developer"
                        ? "bg-indigo-600 text-white shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Developer</span>
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}
              {success && (
                <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{success}</p>
                </div>
              )}

              <form onSubmit={handleSecureAuthSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block text-center">
                    Clearance Passcode Key
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      value={secureCode}
                      onChange={(e) => setSecureCode(e.target.value)}
                      placeholder="••••••••"
                      className="w-full text-center pl-10 pr-4 py-3 bg-[#0D1117] border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono tracking-widest placeholder:text-slate-600 placeholder:tracking-normal"
                      required
                    />
                  </div>
                  <span className="block text-center text-[10px] text-slate-500 leading-normal">
                    Tip: Enter <strong className="text-indigo-400 font-bold">{secureRole === "admin" ? "ADMIN123" : "DEV123"}</strong> to authorize clearance
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isVerifyingSecure}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  {isVerifyingSecure ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-75"></span>
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-150"></span>
                    </span>
                  ) : (
                    <>
                      <span>Decrypt and Authenticate</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            /* CONVENTIONAL SIGN IN / SIGN UP FORM (USING PHONE NUMBER) */
            <div className="space-y-6">
              
              {/* Tab Selector */}
              <div className="grid grid-cols-2 bg-[#0D1117] border border-white/5 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setError("");
                    setSuccess("");
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    !isSignUp ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setError("");
                    setSuccess("");
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    isSignUp ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Role Selector Tabs */}
              <div className="space-y-1.5 bg-[#0D1117]/60 p-2.5 rounded-xl border border-white/5">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Choose Portal Role</span>
                  <span className="text-[8px] text-indigo-400/80 font-bold uppercase tracking-wider">Customizes environment</span>
                </div>
                <div className="grid grid-cols-2 bg-[#0D1117] border border-white/5 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRole("student");
                      setError("");
                    }}
                    className={`py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      role === "student"
                        ? "bg-indigo-600/90 text-white shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Student</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole("teacher");
                      setError("");
                    }}
                    className={`py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      role === "teacher"
                        ? "bg-indigo-600/90 text-white shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Teacher</span>
                  </button>
                </div>
              </div>

              {/* Status Signals */}
              {error && (
                <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}
              {success && (
                <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{success}</p>
                </div>
              )}

              {/* Form Input fields */}
              <form onSubmit={handleCredentialAuth} className="space-y-4">
                
                {isSignUp && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Alex Mercer"
                        className="w-full pl-10 pr-4 py-2.5 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-500"
                        required={isSignUp}
                      />
                    </div>
                  </div>
                )}

                {isSignUp && role === "student" && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1">
                        <GraduationCap className="w-3 h-3 text-indigo-400" />
                        <span>Select Class / Grade</span>
                      </label>
                      <div className="relative">
                        <select
                          value={studentClass}
                          onChange={(e) => setStudentClass(e.target.value)}
                          className="w-full pl-3 pr-8 py-2.5 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none cursor-pointer text-left"
                          required
                        >
                          {GRADE_OPTIONS.map((grade) => (
                            <option key={grade.id} value={grade.id} className="bg-[#161B22] text-white">
                              {grade.label}
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">
                          ▼
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          <span>Subject Combination</span>
                        </label>
                        <span className="text-[9px] text-indigo-400 font-bold">
                          {selectedSubjects.length} selected
                        </span>
                      </div>
                      
                      <div className="bg-[#0D1117] border border-white/5 rounded-xl p-3 max-h-[140px] overflow-y-auto space-y-2 select-none">
                        <div className="grid grid-cols-2 gap-2">
                          {SUBJECT_OPTIONS.map((subject) => {
                            const isSelected = selectedSubjects.includes(subject.id);
                            return (
                              <button
                                key={subject.id}
                                type="button"
                                onClick={() => handleToggleSubject(subject.id)}
                                className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all ${
                                  isSelected
                                    ? "bg-indigo-600/20 border-indigo-500/50 text-white animate-pulse"
                                    : "bg-[#161B22]/50 border-transparent text-slate-400 hover:text-white"
                                }`}
                              >
                                <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                                  isSelected ? "bg-indigo-600 border-transparent text-white" : "border-white/10"
                                }`}>
                                  {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                                </div>
                                <span className="text-[10px] font-medium truncate">{subject.label.split(" (")[0]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <p className="text-[8px] text-slate-500 italic leading-normal">
                        Note: Selecting your subjects sets up your learning tracks, tailored materials, and practice exams.
                      </p>
                    </div>
                  </>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-500"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Password</label>
                    {!isSignUp && (
                      <span className="text-[10px] text-indigo-400 hover:underline cursor-pointer">Forgot?</span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-500"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  <span>
                    {isSignUp 
                      ? (role === "teacher" ? "Send Teacher Activation" : "Send SMS Activation") 
                      : (role === "teacher" ? "Enter Faculty Room" : "Enter Classroom")
                    }
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Separator */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-white/5"></div>
                <span className="flex-shrink mx-3 text-[10px] text-slate-500 uppercase font-bold tracking-wider">or continue with</span>
                <div className="flex-grow border-t border-white/5"></div>
              </div>

              {/* Google OAuth SSO Access Trigger */}
              <button
                type="button"
                onClick={handleTriggerGoogleSso}
                className="w-full py-2.5 bg-white hover:bg-slate-100 text-slate-900 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Chrome className="w-4 h-4 text-indigo-600" />
                <span>Sign in with Google</span>
              </button>

              {/* Secure Staff Portal Link */}
              <button
                type="button"
                onClick={() => {
                  setStep("secure");
                  setError("");
                  setSuccess("");
                  setSecureCode("");
                }}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700/80 text-indigo-400 border border-indigo-500/10 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer mt-1"
              >
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span>Secure Staff Entrance (Admin / Developer)</span>
              </button>

            </div>
          )}

        </div>

        {/* Footer info links */}
        <p className="text-center mt-6 text-[10px] text-slate-500 leading-normal max-w-xs mx-auto">
          By authenticating, you agree to our <strong>Academic Honor Code</strong> and <strong>Curriculum Privacy Agreement</strong>.
        </p>

      </div>
    </div>
  );
}
