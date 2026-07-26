const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  phone?: string;
  role: 'student' | 'teacher' | 'admin' | 'developer';
  curriculum?: string;
  grade?: string;
  avatar?: string;
  study_streak: number;
  mastery_points: number;
  joined_at: string;
}

export interface Course {
  id: number;
  title: string;
  category: string;
  instructor: string;
  description: string;
  thumbnail?: string;
  subject?: number;
  grade?: string;
  curriculum?: string;
  is_active: boolean;
  lessons: Lesson[];
  created_at: string;
  updated_at: string;
}

export interface Lesson {
  id: number;
  course: number;
  title: string;
  description: string;
  video_url: string;
  duration: number;
  order: number;
  quizzes: TimestampQuiz[];
}

export interface TimestampQuiz {
  id: number;
  lesson: number;
  timestamp: number;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface StudentProgress {
  id: number;
  user: number;
  course: number;
  completed_lessons: number[];
  completed_quizzes: number[];
  quiz_scores: Record<number, number>;
  current_lesson?: number;
  last_position: number;
  is_completed: boolean;
  completed_at?: string;
  updated_at: string;
}

export interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  requirement: string;
  points: number;
}

export interface UserBadge {
  id: number;
  user: number;
  badge: Badge;
  earned_at: string;
}

// Helper to get CSRF token
async function getCSRFToken(): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/auth/csrf/`, {
    credentials: 'include',
  });
  const data = await response.json();
  return data.csrfToken;
}

// Auth API
export const authAPI = {
  register: async (username: string, email: string, phone: string, password: string, role: string, curriculum?: string, grade?: string) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, email, phone, password, role, curriculum, grade }),
    });
    return response.json();
  },

  login: async (username: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password }),
    });
    return response.json();
  },

  staffLogin: async (code: string, role: 'admin' | 'developer') => {
    const response = await fetch(`${API_BASE_URL}/api/auth/staff/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ code, role }),
    });
    return response.json();
  },

  getCurrentUser: async () => {
    const response = await fetch(`${API_BASE_URL}/api/auth/me/`, {
      credentials: 'include',
    });
    if (response.ok) {
      return response.json();
    }
    return null;
  },

  logout: async () => {
    const response = await fetch(`${API_BASE_URL}/api/auth/logout/`, {
      method: 'POST',
      credentials: 'include',
    });
    return response.json();
  },
};

// Courses API
export const coursesAPI = {
  list: async (params?: { curriculum?: string; grade?: string; subject?: string }) => {
    const queryParams = new URLSearchParams(params as any).toString();
    const response = await fetch(`${API_BASE_URL}/api/courses/?${queryParams}`, {
      credentials: 'include',
    });
    return response.json();
  },

  get: async (courseId: number) => {
    const response = await fetch(`${API_BASE_URL}/api/courses/${courseId}/`, {
      credentials: 'include',
    });
    return response.json();
  },

  listSubjects: async () => {
    const response = await fetch(`${API_BASE_URL}/api/courses/subjects/`, {
      credentials: 'include',
    });
    return response.json();
  },

  getLesson: async (lessonId: number) => {
    const response = await fetch(`${API_BASE_URL}/api/courses/lessons/${lessonId}/`, {
      credentials: 'include',
    });
    return response.json();
  },

  create: async (courseData: Partial<Course>) => {
    const response = await fetch(`${API_BASE_URL}/api/courses/create/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(courseData),
    });
    return response.json();
  },
};

// Progress API
export const progressAPI = {
  getUserProgress: async () => {
    const response = await fetch(`${API_BASE_URL}/api/progress/`, {
      credentials: 'include',
    });
    return response.json();
  },

  getCourseProgress: async (courseId: number) => {
    const response = await fetch(`${API_BASE_URL}/api/progress/${courseId}/`, {
      credentials: 'include',
    });
    return response.json();
  },

  update: async (courseId: number, progressData: Partial<StudentProgress>) => {
    const response = await fetch(`${API_BASE_URL}/api/progress/update/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ course_id: courseId, ...progressData }),
    });
    return response.json();
  },

  reset: async (courseId: number) => {
    const response = await fetch(`${API_BASE_URL}/api/progress/reset/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ course_id: courseId }),
    });
    return response.json();
  },

  getUserBadges: async () => {
    const response = await fetch(`${API_BASE_URL}/api/progress/badges/`, {
      credentials: 'include',
    });
    return response.json();
  },

  getAllBadges: async () => {
    const response = await fetch(`${API_BASE_URL}/api/progress/badges/all/`, {
      credentials: 'include',
    });
    return response.json();
  },
};

// Chat API
export const chatAPI = {
  send: async (courseTitle: string, videoTitle: string, videoDescription: string, timestamp: string, message: string, chatHistory?: any[]) => {
    const response = await fetch(`${API_BASE_URL}/api/chat/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        course_title: courseTitle,
        video_title: videoTitle,
        video_description: videoDescription,
        timestamp,
        message,
        chat_history: chatHistory,
      }),
    });
    return response.json();
  },

  explain: async (concept: string) => {
    const response = await fetch(`${API_BASE_URL}/api/chat/explain/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ concept }),
    });
    return response.json();
  },
};

// Quiz API
export const quizAPI = {
  generate: async (courseTitle: string, lessonTitle: string, lessonDescription: string, numQuestions: number = 5) => {
    const response = await fetch(`${API_BASE_URL}/api/quiz/generate/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        course_title: courseTitle,
        lesson_title: lessonTitle,
        lesson_description: lessonDescription,
        num_questions: numQuestions,
      }),
    });
    return response.json();
  },
};

// Live API
export const liveAPI = {
  getActiveSession: async () => {
    const response = await fetch(`${API_BASE_URL}/api/live/active/`, {
      credentials: 'include',
    });
    return response.json();
  },

  createSession: async (sessionData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/live/create/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(sessionData),
    });
    return response.json();
  },

  updateSession: async (sessionId: number, sessionData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/live/${sessionId}/update/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(sessionData),
    });
    return response.json();
  },

  endSession: async (sessionId: number) => {
    const response = await fetch(`${API_BASE_URL}/api/live/${sessionId}/end/`, {
      method: 'POST',
      credentials: 'include',
    });
    return response.json();
  },

  createPoll: async (sessionId: number, pollData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/live/poll/create/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ session_id: sessionId, ...pollData }),
    });
    return response.json();
  },

  votePoll: async (pollId: number, optionIndex: number) => {
    const response = await fetch(`${API_BASE_URL}/api/live/poll/${pollId}/vote/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ option_index: optionIndex }),
    });
    return response.json();
  },

  closePoll: async (pollId: number) => {
    const response = await fetch(`${API_BASE_URL}/api/live/poll/${pollId}/close/`, {
      method: 'POST',
      credentials: 'include',
    });
    return response.json();
  },
};

// WebSocket connection helper
export function createWebSocketConnection(): WebSocket {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/ws/`;
  return new WebSocket(wsUrl);
}
