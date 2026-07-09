import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, Habit, Goal, FocusSession, AppSettings } from './types';

// Component Imports
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TasksView from './components/TasksView';
import FocusTimer from './components/FocusTimer';
import HabitsView from './components/HabitsView';
import GoalsView from './components/GoalsView';
import SettingsView from './components/SettingsView';
import OnboardingTour from './components/OnboardingTour';
import ConfettiEffect from './components/ConfettiEffect';

// Audio Player Sound triggers
import { playSuccessChime } from './components/AudioPlayer';

// Local storage helpers
const loadFromLocalStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    console.warn(`Failed to parse localStorage key: ${key}`, e);
    return defaultValue;
  }
};

const saveToLocalStorage = <T,>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Failed to save localStorage key: ${key}`, e);
  }
};

// Initial Placeholder Data to make the app gorgeous on first launch!
const getYesterdayDateString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

const getTwoDaysAgoDateString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 2);
  return d.toISOString().split('T')[0];
};

const INITIAL_GOALS: Goal[] = [
  {
    id: 'goal-1',
    title: 'Launch VerseFlow Platform',
    description: 'Design and deploy a unified daily productivity sanctuary for focus, habits, and micro-targets.',
    targetDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0], // 30 days out
    color: '#14B8A6', // Verse Teal
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'goal-2',
    title: 'Cultivate Calmer Focus',
    description: 'Establish consistent, daily deep-work meditation rituals and logging intervals.',
    targetDate: new Date(Date.now() + 86400000 * 45).toISOString().split('T')[0], // 45 days out
    color: '#10B981', // Verse Sage
    completed: false,
    createdAt: new Date().toISOString()
  }
];

const INITIAL_TASKS = (): Task[] => [
  {
    id: 'task-1',
    title: 'Design and implement VerseFlow core components',
    description: 'Create beautiful, custom Tailwind styling, rounded cards, and sidebar layouts.',
    completed: true,
    dueDate: new Date().toISOString().split('T')[0], // Today
    priority: 'high',
    labels: ['design', 'coding'],
    goalId: 'goal-1',
    order: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Map weekly learning habits and heatmaps',
    description: 'Construct the calendar habit tracker grid showing block completion densities.',
    completed: false,
    dueDate: new Date().toISOString().split('T')[0], // Today
    priority: 'medium',
    labels: ['frontend'],
    goalId: 'goal-1',
    order: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-3',
    title: 'Review long-term milestones & goal connections',
    description: 'Review AWS certificates or job applications and integrate them with daily action steps.',
    completed: false,
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    priority: 'low',
    labels: ['career'],
    goalId: 'goal-2',
    order: 3,
    createdAt: new Date().toISOString()
  }
];

const INITIAL_HABITS = (): Habit[] => {
  const yesterday = getYesterdayDateString();
  const twoDaysAgo = getTwoDaysAgoDateString();
  return [
    {
      id: 'habit-1',
      name: 'Tibetan bowl deep-focus',
      frequency: 'daily',
      goalId: 'goal-2',
      streak: 4,
      history: {
        [yesterday]: true,
        [twoDaysAgo]: true,
        [new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0]]: true,
        [new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0]]: true,
      },
      createdAt: new Date().toISOString()
    },
    {
      id: 'habit-2',
      name: 'Hydrate: 8 glasses of water',
      frequency: 'daily',
      streak: 2,
      history: {
        [yesterday]: true,
        [twoDaysAgo]: true
      },
      createdAt: new Date().toISOString()
    },
    {
      id: 'habit-3',
      name: 'Read / Journal 15 mins',
      frequency: 'daily',
      streak: 0,
      history: {},
      createdAt: new Date().toISOString()
    }
  ];
};

const DEFAULT_SETTINGS: AppSettings = {
  pomoDuration: 25,
  shortDuration: 5,
  longDuration: 15,
  autoStartNext: false,
  soundEnabled: true,
  onboardingCompleted: false
};

export default function App() {
  // Shared React States
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [userName, setUserName] = useState<string>(() => loadFromLocalStorage('verse_user_name', 'Alex'));
  const [darkMode, setDarkMode] = useState<boolean>(true); // Default to Dark Theme
  
  // Confetti triggering value
  const [confettiTrigger, setConfettiTrigger] = useState<number>(0);

  // Core Data models
  const [goals, setGoals] = useState<Goal[]>(() => loadFromLocalStorage('verse_goals', INITIAL_GOALS));
  const [tasks, setTasks] = useState<Task[]>(() => loadFromLocalStorage('verse_tasks', INITIAL_TASKS()));
  const [habits, setHabits] = useState<Habit[]>(() => loadFromLocalStorage('verse_habits', INITIAL_HABITS()));
  const [sessions, setSessions] = useState<FocusSession[]>(() => loadFromLocalStorage('verse_sessions', []));
  const [settings, setSettings] = useState<AppSettings>(() => loadFromLocalStorage('verse_settings', DEFAULT_SETTINGS));

  // Sync back to local storage whenever state updates
  useEffect(() => {
    saveToLocalStorage('verse_user_name', userName);
  }, [userName]);

  useEffect(() => {
    saveToLocalStorage('verse_goals', goals);
  }, [goals]);

  useEffect(() => {
    saveToLocalStorage('verse_tasks', tasks);
  }, [tasks]);

  useEffect(() => {
    saveToLocalStorage('verse_habits', habits);
  }, [habits]);

  useEffect(() => {
    saveToLocalStorage('verse_sessions', sessions);
  }, [sessions]);

  useEffect(() => {
    saveToLocalStorage('verse_settings', settings);
  }, [settings]);

  // Dark/Light Theme class binding
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      root.style.backgroundColor = '#0f172a'; // slate-900
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#f8fafc'; // slate-50
    }
  }, [darkMode]);

  // Active engagement streak calculation
  const calculateActiveStreak = (): number => {
    const activeDates = new Set<string>();

    // 1. Task completions
    tasks.forEach(t => {
      if (t.completed && t.dueDate) {
        activeDates.add(t.dueDate);
      }
    });

    // 2. Habit completions
    habits.forEach(h => {
      Object.keys(h.history).forEach(d => {
        if (h.history[d]) {
          activeDates.add(d);
        }
      });
    });

    // 3. Focus sessions
    sessions.forEach(s => {
      activeDates.add(s.date);
    });

    if (activeDates.size === 0) return 0;

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    let checkDate = todayStr;
    if (!activeDates.has(todayStr) && activeDates.has(yesterdayStr)) {
      checkDate = yesterdayStr;
    }

    let streak = 0;
    const d = new Date(checkDate);
    
    // Safety check limit to prevent infinite loops if date manipulation fails
    for (let i = 0; i < 365; i++) {
      const dStr = d.toISOString().split('T')[0];
      if (activeDates.has(dStr)) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  };

  const streakValue = calculateActiveStreak();

  // Focus time focused today
  const todayStr = new Date().toISOString().split('T')[0];
  const focusTimeToday = sessions
    .filter(s => s.date === todayStr && s.type === 'pomodoro')
    .reduce((sum, s) => sum + s.duration, 0);

  // State Mutators: Tasks
  const handleAddTask = (taskData: Omit<Task, 'id' | 'completed' | 'order' | 'createdAt'>) => {
    const newOrder = tasks.length > 0 ? Math.max(...tasks.map(t => t.order)) + 1 : 1;
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      completed: false,
      order: newOrder,
      createdAt: new Date().toISOString()
    };
    setTasks((prev) => [...prev, newTask]);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter(t => t.id !== id));
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) => prev.map(t => {
      if (t.id === id) {
        const nextCompleted = !t.completed;
        if (nextCompleted) {
          // Play sounds + trigger confetti!
          if (settings.soundEnabled) playSuccessChime();
          setConfettiTrigger(c => c + 1);
        }
        return { ...t, completed: nextCompleted };
      }
      return t;
    }));
  };

  const handleReorderTasks = (reorderedTasks: Task[]) => {
    setTasks(reorderedTasks);
  };

  // State Mutators: Habits
  const handleAddHabit = (name: string, frequency: 'daily' | 'weekly', goalId?: string) => {
    const newHabit: Habit = {
      id: `habit-${Date.now()}`,
      name,
      frequency,
      goalId,
      streak: 0,
      history: {},
      createdAt: new Date().toISOString()
    };
    setHabits((prev) => [...prev, newHabit]);
  };

  const handleToggleHabit = (id: string, dateStr: string) => {
    setHabits((prev) => prev.map(h => {
      if (h.id === id) {
        const wasDone = !!h.history[dateStr];
        const nextHistory = { ...h.history, [dateStr]: !wasDone };
        
        // Recalculate streak for this habit
        let currStreak = h.streak;
        if (!wasDone) {
          // Marking complete
          currStreak = h.streak + 1;
          if (dateStr === todayStr) {
            if (settings.soundEnabled) playSuccessChime();
            setConfettiTrigger(c => c + 1);
          }
        } else {
          // Removing complete
          currStreak = Math.max(0, h.streak - 1);
        }

        return {
          ...h,
          streak: currStreak,
          history: nextHistory
        };
      }
      return h;
    }));
  };

  const handleDeleteHabit = (id: string) => {
    setHabits((prev) => prev.filter(h => h.id !== id));
  };

  // State Mutators: Goals
  const handleAddGoal = (title: string, description?: string, targetDate?: string, color?: string) => {
    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      title,
      description,
      targetDate,
      color: color || '#14B8A6',
      completed: false,
      createdAt: new Date().toISOString()
    };
    setGoals((prev) => [...prev, newGoal]);
  };

  const handleUpdateGoal = (updatedGoal: Goal) => {
    setGoals((prev) => prev.map(g => {
      if (g.id === updatedGoal.id) {
        if (updatedGoal.completed && !g.completed) {
          // Just completed! Trigger triggers
          if (settings.soundEnabled) playSuccessChime();
          setConfettiTrigger(c => c + 1);
        }
        return updatedGoal;
      }
      return g;
    }));
  };

  const handleDeleteGoal = (id: string) => {
    setGoals((prev) => prev.filter(g => g.id !== id));
    // Remove linkages on tasks/habits
    setTasks((prev) => prev.map(t => t.goalId === id ? { ...t, goalId: undefined } : t));
    setHabits((prev) => prev.map(h => h.goalId === id ? { ...h, goalId: undefined } : h));
  };

  // State Mutators: Focus Timer sessions complete
  const handleFocusSessionComplete = (duration: number, type: 'pomodoro' | 'short' | 'long') => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const newSession: FocusSession = {
      id: `session-${Date.now()}`,
      duration,
      type,
      date: todayStr,
      timestamp
    };

    setSessions((prev) => [...prev, newSession]);

    if (type === 'pomodoro') {
      setConfettiTrigger(c => c + 1);
    }
  };

  const updateSettings = (updated: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updated }));
  };

  // Export Data JSON
  const handleExportData = () => {
    const data = {
      userName,
      goals,
      tasks,
      habits,
      sessions,
      settings
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `verseflow_backup_${todayStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import Data JSON
  const handleImportData = (dataJson: string): boolean => {
    try {
      const parsed = JSON.parse(dataJson);
      
      // Basic validations
      if (typeof parsed !== 'object' || parsed === null) return false;
      
      if (parsed.userName) setUserName(parsed.userName);
      if (Array.isArray(parsed.goals)) setGoals(parsed.goals);
      if (Array.isArray(parsed.tasks)) setTasks(parsed.tasks);
      if (Array.isArray(parsed.habits)) setHabits(parsed.habits);
      if (Array.isArray(parsed.sessions)) setSessions(parsed.sessions);
      if (parsed.settings) setSettings(parsed.settings);
      
      return true;
    } catch (e) {
      console.error('Failed parsing backup import:', e);
      return false;
    }
  };

  const handleResetAllData = () => {
    localStorage.clear();
    setGoals([]);
    setTasks([]);
    setHabits([]);
    setSessions([]);
    setSettings(DEFAULT_SETTINGS);
    setUserName('Alex');
  };

  return (
    <div className={`min-h-screen font-sans ${darkMode ? 'dark text-slate-100 bg-slate-900' : 'text-slate-850 bg-slate-50'}`}>
      
      {/* High Performance Particles overlay */}
      <ConfettiEffect trigger={confettiTrigger} />

      {/* Onboarding walkthrough step cards */}
      {!settings.onboardingCompleted && (
        <OnboardingTour onComplete={() => updateSettings({ onboardingCompleted: true })} />
      )}

      {/* App wrapper layout split */}
      <div className="flex flex-col md:flex-row min-h-screen">
        
        {/* Navigations sidebar (Desktop left, Mobile bottom) */}
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          darkMode={darkMode}
          toggleDarkMode={() => setDarkMode(!darkMode)}
          streak={streakValue}
          userName={userName}
        />

        {/* Primary central view stage */}
        <main 
          id="main-stage-viewport"
          className="flex-1 md:pl-64 min-h-screen transition-all duration-300 relative pb-20 md:pb-6"
        >
          {/* Inner constraint container */}
          <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-10">
            
            {/* View dispatch manager */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                {activeTab === 'dashboard' && (
                  <Dashboard
                    userName={userName}
                    setUserName={setUserName}
                    tasks={tasks}
                    habits={habits}
                    goals={goals}
                    focusTimeToday={focusTimeToday}
                    streak={streakValue}
                    addTask={(title, priority, due) => handleAddTask({ title, priority, dueDate: due, labels: [] })}
                    toggleTask={handleToggleTask}
                    toggleHabit={handleToggleHabit}
                    setActiveTab={setActiveTab}
                    onStartOnboarding={() => updateSettings({ onboardingCompleted: false })}
                  />
                )}

                {activeTab === 'tasks' && (
                  <TasksView
                    tasks={tasks}
                    goals={goals}
                    onAddTask={handleAddTask}
                    onUpdateTask={handleUpdateTask}
                    onDeleteTask={handleDeleteTask}
                    onToggleTask={handleToggleTask}
                    onReorderTasks={handleReorderTasks}
                  />
                )}

                {activeTab === 'focus' && (
                  <FocusTimer
                    settings={settings}
                    updateSettings={updateSettings}
                    onFocusSessionComplete={handleFocusSessionComplete}
                    sessions={sessions}
                  />
                )}

                {activeTab === 'habits' && (
                  <HabitsView
                    habits={habits}
                    goals={goals}
                    onAddHabit={handleAddHabit}
                    onToggleHabit={handleToggleHabit}
                    onDeleteHabit={handleDeleteHabit}
                  />
                )}

                {activeTab === 'goals' && (
                  <GoalsView
                    goals={goals}
                    tasks={tasks}
                    habits={habits}
                    onAddGoal={handleAddGoal}
                    onUpdateGoal={handleUpdateGoal}
                    onDeleteGoal={handleDeleteGoal}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsView
                    userName={userName}
                    setUserName={setUserName}
                    settings={settings}
                    updateSettings={updateSettings}
                    onExportData={handleExportData}
                    onImportData={handleImportData}
                    onResetAllData={handleResetAllData}
                    streak={streakValue}
                  />
                )}
              </motion.div>
            </AnimatePresence>

          </div>
        </main>

      </div>
    </div>
  );
}
