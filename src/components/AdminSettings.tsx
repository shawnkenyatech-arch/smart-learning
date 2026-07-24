import React, { useState, useEffect } from "react";
import { Shield, Users, Database, Radio, Bell, ArrowRight, Settings, Sliders, RefreshCw, Trash2, Search, CheckCircle, AlertTriangle, GraduationCap, User, Phone, Plus, X } from "lucide-react";
import { GRADE_OPTIONS, SUBJECT_OPTIONS } from "../data/kenyanSyllabus";

interface UserRecord {
  id: string;
  name: string;
  phone: string;
  role: "student" | "teacher" | "admin" | "developer";
  status: "Active" | "Suspended" | "Pending";
  joined: string;
}

export default function AdminSettings() {
  const [users, setUsers] = useState<UserRecord[]>([
    { id: "u-1", name: "Dr. Evelyn Vance", phone: "+254 711 000111", role: "teacher", status: "Active", joined: "2026-01-12" },
    { id: "u-2", name: "Sarah Mwangi", phone: "+254 722 555444", role: "student", status: "Active", joined: "2026-03-05" },
    { id: "u-3", name: "Liam Kiprop", phone: "+254 733 888999", role: "student", status: "Active", joined: "2026-03-10" },
    { id: "u-4", name: "Professor Kamau", phone: "+254 701 123456", role: "teacher", status: "Active", joined: "2026-02-18" },
    { id: "u-5", name: "Amina Omondi", phone: "+254 712 987654", role: "student", status: "Suspended", joined: "2026-04-01" },
  ]);

  // Registered numbers list with categories (Teacher vs Learner)
  const [registeredUsers, setRegisteredUsers] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem("registered_portal_users");
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Pull registered users from real server on mount
  useEffect(() => {
    fetch("/api/users")
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data)) {
          setRegisteredUsers(data);
          localStorage.setItem("registered_portal_users", JSON.stringify(data));
        }
      })
      .catch(e => console.error("Error fetching registered users from server:", e));
  }, []);

  // Tab systems
  const [mgmtTab, setMgmtTab] = useState<"registered" | "security">("registered");
  const [roleFilter, setRoleFilter] = useState<"all" | "teacher" | "learner">("all");

  // Manual registration states
  const [newNumName, setNewNumName] = useState("");
  const [newNumPhone, setNewNumPhone] = useState("");
  const [newNumRole, setNewNumRole] = useState<"teacher" | "learner">("learner");
  const [showAddForm, setShowAddForm] = useState(false);
  const [addError, setAddError] = useState("");
  const [addSuccess, setAddSuccess] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [announcementSent, setAnnouncementSent] = useState(false);
  
  // Settings overrides
  const [minPassScore, setMinPassScore] = useState(80);
  const [aiModelSelected, setAiModelSelected] = useState("gemini-2.5-flash");
  const [enforceOtp, setEnforceOtp] = useState(true);
  const [dbBackupInterval, setDbBackupInterval] = useState("daily");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const handleSyncDatabase = () => {
    setIsSyncing(true);
    setSyncStatus(null);
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus("Database indices and Kenyan curriculum cache optimized successfully!");
    }, 2000);
  };

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcement.trim()) return;
    setAnnouncementSent(true);
    setTimeout(() => {
      setAnnouncement("");
      setAnnouncementSent(false);
    }, 3000);
  };

  const handleToggleStatus = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          status: u.status === "Active" ? "Suspended" : "Active"
        };
      }
      return u;
    }));
  };

  const handlePromoteRole = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          role: u.role === "student" ? "teacher" : "student"
        };
      }
      return u;
    }));
  };

  // Registered Numbers management handlers
  const handleAddNumber = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError("");
    setAddSuccess("");

    if (!newNumName.trim() || !newNumPhone.trim()) {
      setAddError("Please fill in both the contact name and phone number.");
      return;
    }

    const cleanPhone = newNumPhone.trim();
    const exists = registeredUsers.some(u => u.phone === cleanPhone);
    if (exists) {
      setAddError("This phone number is already registered in the system database.");
      return;
    }

    const newUser = {
      name: newNumName.trim(),
      phone: cleanPhone,
      role: newNumRole === "learner" ? "student" : "teacher",
    };

    fetch("/api/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser)
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        return fetch("/api/users");
      }
      throw new Error();
    })
    .then(res => res.json())
    .then(data => {
      setRegisteredUsers(data);
      localStorage.setItem("registered_portal_users", JSON.stringify(data));
      setNewNumName("");
      setNewNumPhone("");
      setAddSuccess(`Registered! Phone key added as ${newNumRole === "teacher" ? "Teacher" : "Learner"}.`);
      setTimeout(() => {
        setAddSuccess("");
        setShowAddForm(false);
      }, 2000);
    })
    .catch(e => {
      console.error("Error adding registered number:", e);
      setAddError("Server error: Could not complete registration sync.");
    });
  };

  const handleToggleRegisteredStatus = (id: string) => {
    const userToUpdate = registeredUsers.find(u => u.id === id);
    if (!userToUpdate) return;
    const newStatus = userToUpdate.status === "Active" ? "Suspended" : "Active";

    fetch("/api/users/update-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: userToUpdate.phone, status: newStatus })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        return fetch("/api/users");
      }
      throw new Error();
    })
    .then(res => res.json())
    .then(data => {
      setRegisteredUsers(data);
      localStorage.setItem("registered_portal_users", JSON.stringify(data));
    })
    .catch(e => console.error("Error updating status:", e));
  };

  const handleToggleRegisteredRole = (id: string) => {
    const userToUpdate = registeredUsers.find(u => u.id === id);
    if (!userToUpdate) return;
    const newRole = userToUpdate.role === "teacher" ? "learner" : "teacher";

    fetch("/api/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...userToUpdate, role: newRole === "learner" ? "student" : "teacher" })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        return fetch("/api/users");
      }
      throw new Error();
    })
    .then(res => res.json())
    .then(data => {
      setRegisteredUsers(data);
      localStorage.setItem("registered_portal_users", JSON.stringify(data));
    })
    .catch(e => console.error("Error updating role:", e));
  };

  const handleDeleteRegistered = (id: string) => {
    const userToDelete = registeredUsers.find(u => u.id === id);
    if (!userToDelete) return;

    if (confirm("Are you sure you want to delete this registered mobile record?")) {
      fetch("/api/users/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: userToDelete.phone })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          return fetch("/api/users");
        }
        throw new Error();
      })
      .then(res => res.json())
      .then(data => {
        setRegisteredUsers(data);
        localStorage.setItem("registered_portal_users", JSON.stringify(data));
      })
      .catch(e => console.error("Error deleting user:", e));
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.phone.includes(searchQuery)
  );

  const filteredRegistered = registeredUsers.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.phone.includes(searchQuery);
    if (roleFilter === "all") return matchesSearch;
    return matchesSearch && u.role === roleFilter;
  });

  return (
    <div className="space-y-8 animate-fade-in font-sans text-slate-300">
      
      {/* Title Header Block */}
      <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 p-8 opacity-5 text-emerald-500 pointer-events-none">
          <Shield className="w-36 h-36" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
              <Shield className="w-3 h-3" />
              <span>Admin Override Console</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">
              Administrative Systems Controller
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl">
              Control user permissions, force sync offline databases, adjust passing thresholds for CBC and 8-4-4 exam modules, and broadcast emergency notices.
            </p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleSyncDatabase}
              disabled={isSyncing}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              <span>{isSyncing ? "Syncing Clusters..." : "Sync Database"}</span>
            </button>
          </div>
        </div>

        {syncStatus && (
          <div className="mt-4 p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncStatus}</span>
          </div>
        )}
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#161B22] border border-white/5 p-4 rounded-xl">
          <span className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider">Registered Users</span>
          <p className="text-2xl font-bold text-white mt-1">1,482</p>
          <span className="text-[9px] text-emerald-400 mt-0.5 block font-medium">▲ 14% this month</span>
        </div>
        <div className="bg-[#161B22] border border-white/5 p-4 rounded-xl">
          <span className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider">Active Broadcasts</span>
          <p className="text-2xl font-bold text-emerald-400 mt-1">Live Feed OK</p>
          <span className="text-[9px] text-slate-500 mt-0.5 block font-mono">Channel stream: 1080p</span>
        </div>
        <div className="bg-[#161B22] border border-white/5 p-4 rounded-xl">
          <span className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider">Pass Criteria</span>
          <p className="text-2xl font-bold text-white mt-1">{minPassScore}% Correct</p>
          <span className="text-[9px] text-indigo-400 mt-0.5 block font-medium">Bespoke dynamic rule</span>
        </div>
        <div className="bg-[#161B22] border border-white/5 p-4 rounded-xl">
          <span className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider">AI API Allocations</span>
          <p className="text-2xl font-bold text-white mt-1">98.4% Available</p>
          <span className="text-[9px] text-amber-500 mt-0.5 block font-medium">9,482 calls remaining</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* User Accounts Management Column with Tabs */}
        <div className="lg:col-span-2 bg-[#161B22] border border-white/5 rounded-2xl p-5 space-y-5">
          
          {/* Main Subsystem Tabs */}
          <div className="flex border-b border-white/5 pb-2.5 gap-4">
            <button
              onClick={() => {
                setMgmtTab("registered");
                setSearchQuery("");
              }}
              className={`pb-2 px-1 text-sm font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
                mgmtTab === "registered"
                  ? "border-emerald-500 text-white"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>Registered Numbers</span>
              <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-bold font-mono">
                {registeredUsers.length}
              </span>
            </button>
            <button
              onClick={() => {
                setMgmtTab("security");
                setSearchQuery("");
              }}
              className={`pb-2 px-1 text-sm font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
                mgmtTab === "security"
                  ? "border-emerald-500 text-white"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <Shield className="w-4 h-4 text-indigo-400" />
              <span>Access & Security</span>
            </button>
          </div>

          {mgmtTab === "registered" ? (
            /* REGISTERED NUMBERS SUBSYSTEM TAB */
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-bold text-sm text-white">Dynamic Contact Registry</h3>
                  <p className="text-[11px] text-slate-500">Live directory of verified phone accounts mapped to educational roles.</p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {/* Search Bar */}
                  <div className="relative flex-1 sm:flex-initial">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search phone/name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full sm:w-44 pl-8 pr-3 py-1.5 bg-[#0D1117] border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder:text-slate-600"
                    />
                  </div>

                  {/* Add manual number button */}
                  <button
                    onClick={() => {
                      setShowAddForm(!showAddForm);
                      setAddError("");
                      setAddSuccess("");
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all shrink-0"
                  >
                    {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{showAddForm ? "Close" : "Add Number"}</span>
                  </button>
                </div>
              </div>

              {/* Inline Collapsible Manual Registration Form */}
              {showAddForm && (
                <form onSubmit={handleAddNumber} className="bg-[#0D1117] border border-white/5 p-4 rounded-xl space-y-3 animate-slide-in">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5 text-emerald-400" />
                      Manual Phone Registration
                    </span>
                    <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-500 hover:text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {addError && (
                    <div className="p-2 bg-rose-950/20 border border-rose-500/20 rounded-lg text-[11px] text-rose-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{addError}</span>
                    </div>
                  )}

                  {addSuccess && (
                    <div className="p-2 bg-emerald-950/20 border border-emerald-500/20 rounded-lg text-[11px] text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>{addSuccess}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Account Name</label>
                      <input
                        type="text"
                        placeholder="Jane Doe"
                        value={newNumName}
                        onChange={(e) => setNewNumName(e.target.value)}
                        className="w-full px-3 py-1.5 bg-[#161B22] border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Mobile Number</label>
                      <input
                        type="text"
                        placeholder="+254 700 000000"
                        value={newNumPhone}
                        onChange={(e) => setNewNumPhone(e.target.value)}
                        className="w-full px-3 py-1.5 bg-[#161B22] border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Categorization</label>
                      <select
                        value={newNumRole}
                        onChange={(e) => setNewNumRole(e.target.value as "teacher" | "learner")}
                        className="w-full px-3 py-1.5 bg-[#161B22] border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        <option value="learner">Learner (Student)</option>
                        <option value="teacher">Teacher (Faculty)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold tracking-wide cursor-pointer transition-all"
                    >
                      Verify and Register Contacts
                    </button>
                  </div>
                </form>
              )}

              {/* Categorization Filters Tab Pills */}
              <div className="flex items-center gap-2 bg-[#0D1117] p-1.5 rounded-xl border border-white/5">
                <span className="text-[10px] text-slate-500 uppercase font-extrabold tracking-wider pl-2 shrink-0">Categorize By:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setRoleFilter("all")}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer ${
                      roleFilter === "all"
                        ? "bg-indigo-600/30 text-indigo-400 border border-indigo-500/30"
                        : "bg-transparent text-slate-400 hover:text-white border border-transparent"
                    }`}
                  >
                    All ({registeredUsers.length})
                  </button>
                  <button
                    onClick={() => setRoleFilter("teacher")}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer ${
                      roleFilter === "teacher"
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        : "bg-transparent text-slate-400 hover:text-white border border-transparent"
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Teachers ({registeredUsers.filter(u => u.role === "teacher").length})</span>
                  </button>
                  <button
                    onClick={() => setRoleFilter("learner")}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer ${
                      roleFilter === "learner"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-transparent text-slate-400 hover:text-white border border-transparent"
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Learners ({registeredUsers.filter(u => u.role === "learner").length})</span>
                  </button>
                </div>
              </div>

              {/* Table of Registered Numbers */}
              <div className="overflow-x-auto border border-white/5 rounded-xl bg-[#0D1117]/40">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-[#0D1117] text-[10px] text-slate-500 uppercase font-bold">
                      <th className="py-3 px-3">Contact Details</th>
                      <th className="py-3 px-3">Registry Category</th>
                      <th className="py-3 px-3">Authorization</th>
                      <th className="py-3 px-3 text-right">System Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredRegistered.length > 0 ? (
                      filteredRegistered.map((item) => (
                        <tr key={item.id} className="text-xs hover:bg-white/[0.01] transition-all">
                          <td className="py-3 px-3">
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <span>{item.name}</span>
                              <span className="text-[9px] text-slate-500 font-normal">({item.joined})</span>
                            </div>
                            <div className="text-[10px] text-indigo-400 font-mono mt-0.5 flex items-center gap-1">
                              <Phone className="w-2.5 h-2.5 opacity-60" />
                              <span>{item.phone}</span>
                            </div>
                            {item.studentClass && (
                              <div className="text-[10px] text-indigo-300 font-semibold mt-1 flex items-center gap-1 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-500/10 w-fit">
                                <GraduationCap className="w-3 h-3 text-indigo-400" />
                                <span>Class: {GRADE_OPTIONS.find(g => g.id === item.studentClass)?.label || item.studentClass}</span>
                              </div>
                            )}
                            {item.subjectCombination && item.subjectCombination.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1 max-w-xs">
                                {item.subjectCombination.map((subId: string) => {
                                  const label = SUBJECT_OPTIONS.find(s => s.id === subId)?.label || subId;
                                  return (
                                    <span key={subId} className="bg-[#161B22] text-slate-300 text-[8px] font-medium px-1.5 py-0.5 rounded border border-white/5">
                                      {label.split(" (")[0]}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase font-semibold inline-flex items-center gap-1 ${
                              item.role === "teacher" 
                                ? "bg-rose-500/10 text-rose-300 border border-rose-500/20" 
                                : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                            }`}>
                              {item.role === "teacher" ? <GraduationCap className="w-2.5 h-2.5" /> : <User className="w-2.5 h-2.5" />}
                              <span>{item.role === "teacher" ? "Teacher" : "Learner"}</span>
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`inline-flex items-center gap-1 font-bold ${
                              item.status === "Active" ? "text-emerald-400" : "text-rose-400"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${item.status === "Active" ? "bg-emerald-400" : "bg-rose-400"}`}></span>
                              <span>{item.status}</span>
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right space-x-1.5">
                            <button
                              onClick={() => handleToggleRegisteredRole(item.id)}
                              className="px-2 py-1 bg-white/5 hover:bg-indigo-600/20 text-[10px] text-slate-300 hover:text-indigo-300 rounded border border-white/5 transition-all cursor-pointer"
                              title="Switch registration category"
                            >
                              Toggle Role
                            </button>
                            <button
                              onClick={() => handleToggleRegisteredStatus(item.id)}
                              className={`px-2 py-1 text-[10px] rounded border transition-all cursor-pointer ${
                                item.status === "Active"
                                  ? "bg-rose-950/20 hover:bg-rose-900/40 text-rose-400 border-rose-500/20"
                                  : "bg-emerald-950/20 hover:bg-emerald-900/40 text-emerald-400 border-emerald-500/20"
                              }`}
                            >
                              {item.status === "Active" ? "Suspend" : "Activate"}
                            </button>
                            <button
                              onClick={() => handleDeleteRegistered(item.id)}
                              className="p-1 text-slate-500 hover:text-rose-400 rounded transition-all inline-flex items-center justify-center cursor-pointer"
                              title="Delete number"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-10 text-center text-slate-500 text-xs">
                          No registered numbers match your filter or search query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* ORIGINAL SECURITY DIRECTORY CONTROLS TAB */
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="font-bold text-sm text-white">Security Directory</h3>
                  <p className="text-[11px] text-slate-500">View and toggle permissions of logged faculty or candidates.</p>
                </div>
                
                {/* Search inputs */}
                <div className="relative w-full sm:max-w-[200px]">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search user record..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-[#0D1117] border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase font-bold">
                      <th className="py-2.5 px-2">Account Name</th>
                      <th className="py-2.5 px-2">Clearance Role</th>
                      <th className="py-2.5 px-2">Security State</th>
                      <th className="py-2.5 px-2 text-right">Emergency Acts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((item) => (
                        <tr key={item.id} className="text-xs hover:bg-white/[0.01]">
                          <td className="py-3 px-2">
                            <div className="font-bold text-white">{item.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">{item.phone}</div>
                          </td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase font-semibold ${
                              item.role === "teacher" 
                                ? "bg-rose-500/10 text-rose-300 border border-rose-500/20" 
                                : "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                            }`}>
                              {item.role}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            <span className={`inline-flex items-center gap-1 font-bold ${
                              item.status === "Active" ? "text-emerald-400" : "text-rose-400"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${item.status === "Active" ? "bg-emerald-400" : "bg-rose-400"}`}></span>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right space-x-1.5">
                            <button
                              onClick={() => handlePromoteRole(item.id)}
                              className="px-2 py-1 bg-white/5 hover:bg-indigo-600/20 text-[10px] text-slate-300 hover:text-indigo-300 rounded border border-white/5 transition-all cursor-pointer"
                              title="Promote role between Student and Teacher"
                            >
                              Change Role
                            </button>
                            <button
                              onClick={() => handleToggleStatus(item.id)}
                              className={`px-2 py-1 text-[10px] rounded border transition-all cursor-pointer ${
                                item.status === "Active"
                                  ? "bg-rose-950/20 hover:bg-rose-900/40 text-rose-400 border-rose-500/20"
                                  : "bg-emerald-950/20 hover:bg-emerald-900/40 text-emerald-400 border-emerald-500/20"
                              }`}
                            >
                              {item.status === "Active" ? "Suspend" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-500 text-xs">
                          No security clearance match found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Configurations and Broadcasts Block */}
        <div className="space-y-6">
          
          {/* System Control Panel */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-sm text-white">System Config</h3>
            </div>

            <div className="space-y-3.5">
              {/* Overrides criteria passing score */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-slate-400 uppercase tracking-wider">Required Quiz Pass Score</span>
                  <span className="text-emerald-400">{minPassScore}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  step="5"
                  value={minPassScore}
                  onChange={(e) => setMinPassScore(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-[#0D1117] h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Gemini model configuration selection */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Target LLM Model</label>
                <select
                  value={aiModelSelected}
                  onChange={(e) => setAiModelSelected(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Core)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Analytical)</option>
                  <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash Exp</option>
                </select>
              </div>

              {/* Toggle secure OTP system */}
              <div className="flex items-center justify-between py-1 border-t border-b border-white/5">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">MFA OTP Shield</span>
                  <span className="text-[9px] text-slate-500">Require OTP codes on mobile sign in</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEnforceOtp(!enforceOtp)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-all cursor-pointer ${
                    enforceOtp ? "bg-emerald-500 text-right" : "bg-slate-700 text-left"
                  }`}
                >
                  <span className="inline-block w-4 h-4 bg-white rounded-full"></span>
                </button>
              </div>

              {/* DB backup */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Backup S3 Cloud Target</label>
                <select
                  value={dbBackupInterval}
                  onChange={(e) => setDbBackupInterval(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="hourly">Hourly Cloud Backup</option>
                  <option value="daily">Daily Cron Cycle</option>
                  <option value="weekly">Weekly Archiving System</option>
                </select>
              </div>
            </div>
          </div>

          {/* Emergency Alert Broadcaster */}
          <div className="bg-[#161B22] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-rose-400" />
              <h3 className="font-bold text-sm text-white">Broadcast Alert</h3>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Publish critical, system-wide alerts instantly. All active pupils and instructors currently logged in see the broadcast ticker.
            </p>

            <form onSubmit={handlePostAnnouncement} className="space-y-2.5">
              <textarea
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                placeholder="e.g. CBC Termly Assessment grades will be finalized today at 1700 EAT."
                className="w-full p-2.5 h-20 bg-[#0D1117] border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500 placeholder:text-slate-600 resize-none"
              ></textarea>

              <button
                type="submit"
                className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <span>Deploy Broadcast</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {announcementSent && (
              <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2 animate-pulse">
                <CheckCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Notice successfully queued and pushed!</span>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
