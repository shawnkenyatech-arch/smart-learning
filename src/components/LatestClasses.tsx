import React, { useState, useEffect } from "react";
import { Calendar, Clock, Users, BookOpen, ArrowRight, Video } from "lucide-react";

interface Class {
  id: number;
  name: string;
  grade: string;
  curriculum: string;
  subject: string;
  teacher: {
    id: number;
    username: string;
    full_name: string;
  };
  day_of_week: string;
  start_time: string;
  end_time: string;
  fee_per_session: number;
  current_students: number;
  max_students: number;
  is_active: boolean;
  created_at: string;
}

interface LatestClassesProps {
  userGrade?: string;
  userRole?: string;
}

interface RecordedSession {
  id: number;
  title: string;
  subject: string;
  status: string;
  recording_url: string;
  started_at: string;
  class_obj?: number;
}

export default function LatestClasses({ userGrade, userRole }: LatestClassesProps) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [recordings, setRecordings] = useState<RecordedSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLatestClasses = async () => {
      setLoading(true);
      setError(null);
      try {
        const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const [classesResponse, recordingsResponse] = await Promise.all([
          fetch(`${apiBaseUrl}/api/classes/classes/latest/`, {
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
          }),
          fetch(`${apiBaseUrl}/api/classes/live-sessions/archived/`, {
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
          })
        ]);

        if (classesResponse.ok) {
          const data = await classesResponse.json();
          setClasses(data);
        } else {
          setError('Failed to fetch latest classes');
        }

        if (recordingsResponse.ok) {
          const data = await recordingsResponse.json();
          setRecordings(data);
        }
      } catch (err) {
        console.error('Error fetching latest classes:', err);
        setError('Connection error');
      } finally {
        setLoading(false);
      }
    };
    fetchLatestClasses();
  }, []);

  if (loading) {
    return (
      <div className="bg-[#161B22] border border-white/5 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center justify-center py-8">
          <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error && classes.length === 0 && recordings.length === 0) {
    return null;
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const visibleClasses = classes.filter((classItem) => userRole !== 'student' || !userGrade || classItem.grade === userGrade);

  return (
    <div className="bg-[#161B22] border border-white/5 p-6 rounded-2xl shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-display font-extrabold text-lg text-white leading-tight">
            Latest Classes
          </h3>
          <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mt-1">
            Recently Posted Classes
          </p>
        </div>
        <div className="bg-indigo-950/30 border border-indigo-500/20 px-3 py-1 rounded-full">
          <span className="text-[10px] text-indigo-400 font-bold">{classes.length} Available</span>
        </div>
      </div>

      <div className="space-y-3">
        {visibleClasses.slice(0, 5).map((classItem) => (
          <div
            key={classItem.id}
            className="bg-[#0D1117]/60 border border-white/5 rounded-xl p-4 hover:border-indigo-500/30 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-block text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider bg-teal-500/20 text-teal-300">
                    {classItem.curriculum === 'cbc' ? 'CBC' : '8-4-4'}
                  </span>
                  <span className="text-[9px] text-indigo-400 font-semibold">
                    {classItem.grade}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white mb-1 group-hover:text-indigo-300 transition-colors">
                  {classItem.name}
                </h4>
                <p className="text-[10px] text-slate-400 mb-2">
                  {classItem.subject}
                </p>
                <div className="flex items-center gap-3 text-[9px] text-slate-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{classItem.day_of_week}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{formatTime(classItem.start_time)} - {formatTime(classItem.end_time)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>{classItem.current_students}/{classItem.max_students}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-emerald-400 mb-1">
                  KES {classItem.fee_per_session.toFixed(2)}
                </div>
                <div className="text-[8px] text-slate-500">
                  {formatDate(classItem.created_at)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {recordings.length > 0 && (
        <div className="mt-4 rounded-xl border border-white/5 bg-[#0D1117]/50 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-indigo-400" />
            <h4 className="text-sm font-bold text-white">Recorded Live Lessons</h4>
          </div>
          {recordings.slice(0, 3).map((session) => (
            <div key={session.id} className="rounded-lg border border-white/5 bg-[#161B22]/70 p-3">
              <p className="text-sm font-semibold text-white">{session.title}</p>
              <p className="text-[10px] text-slate-400 mt-1">{session.subject || 'Archived classroom session'}</p>
            </div>
          ))}
        </div>
      )}

      <button className="w-full mt-4 py-2.5 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2">
        <span>View All Classes</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
