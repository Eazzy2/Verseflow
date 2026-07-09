export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: string; // YYYY-MM-DD
  priority: 'high' | 'medium' | 'low';
  labels: string[];
  goalId?: string;
  order: number;
  createdAt: string;
  subtasks?: { id: string; title: string; completed: boolean }[];
  guideNotes?: string;
  estimatedBlocks?: number;
}

export interface Habit {
  id: string;
  name: string;
  frequency: 'daily' | 'weekly';
  goalId?: string;
  streak: number;
  history: { [date: string]: boolean }; // YYYY-MM-DD -> completed
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetDate?: string; // YYYY-MM-DD
  color: string; // hex or tailwind color name
  completed: boolean;
  createdAt: string;
}

export interface FocusSession {
  id: string;
  duration: number; // minutes
  type: 'pomodoro' | 'short' | 'long';
  date: string; // YYYY-MM-DD
  timestamp: string;
}

export interface UserProfile {
  name: string;
  streak: number;
}

export interface AppSettings {
  pomoDuration: number;
  shortDuration: number;
  longDuration: number;
  autoStartNext: boolean;
  soundEnabled: boolean;
  onboardingCompleted: boolean;
}
