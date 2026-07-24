export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TimestampQuiz {
  id: string;
  timestamp: number; // in seconds
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VideoLesson {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: number; // in seconds
  timestampQuizzes: TimestampQuiz[];
}

export interface Course {
  id: string;
  title: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  instructor: string;
  thumbnail: string;
  description: string;
  totalDuration: string;
  lessons: VideoLesson[];
}

export interface ChatMessage {
  id: string;
  sender: "student" | "teacher" | "system";
  text: string;
  timestamp: string;
}

export interface StudentProgress {
  userId: string;
  userName: string;
  currentStreak: number;
  points: number;
  completedLessons: string[]; // List of lessonIds
  completedQuizzes: { [quizId: string]: number }; // quizId -> score out of 100 or total correct
  passedCourses: string[]; // list of courseIds
  dailyStudyTime: { [date: string]: number }; // date -> minutes
  badges: string[]; // List of badge IDs earned
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}
