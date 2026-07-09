import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Flame, 
  CheckSquare, 
  Clock, 
  Calendar, 
  Plus, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  Check,
  ArrowRight,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { Task, Habit, Goal } from '../types';

interface DashboardProps {
  userName: string;
  setUserName: (name: string) => void;
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  focusTimeToday: number; // in minutes
  streak: number;
  addTask: (title: string, priority: 'high' | 'medium' | 'low', dueDate?: string) => void;
  toggleTask: (id: string) => void;
  toggleHabit: (id: string, date: string) => void;
  setActiveTab: (tab: string) => void;
  onStartOnboarding: () => void;
}

const MOTIVATIONAL_QUOTES = [
  { text: "Unclutter your mind. Flow through your day with quiet purpose.", author: "Verse Reflection" },
  { text: "Consistency is the compound interest of self-improvement.", author: "James Clear" },
  { text: "Your mind is for having ideas, not holding them.", author: "David Allen" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Make each day your masterpiece.", author: "John Wooden" },
];

export default function Dashboard({
  userName,
  setUserName,
  tasks,
  habits,
  goals,
  focusTimeToday,
  streak,
  addTask,
  toggleTask,
  toggleHabit,
  setActiveTab,
  onStartOnboarding
}: DashboardProps) {
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [quote, setQuote] = useState({ text: '', author: '' });
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);

  useEffect(() => {
    setTempName(userName);
  }, [userName]);

  useEffect(() => {
    // Pick a quote based on the current day of the year
    const day = new Date().getDate();
    const index = day % MOTIVATIONAL_QUOTES.length;
    setQuote(MOTIVATIONAL_QUOTES[index]);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const todayStr = new Date().toISOString().split('T')[0];

  // Filter tasks for today or overdue
  const todayTasks = tasks.filter(t => {
    if (!t.dueDate) return false;
    return t.dueDate <= todayStr && !t.completed;
  });

  const completedTodayTasks = tasks.filter(t => t.completed && t.dueDate === todayStr);
  const taskCompletionRate = todayTasks.length + completedTodayTasks.length > 0
    ? Math.round((completedTodayTasks.length / (todayTasks.length + completedTodayTasks.length)) * 100)
    : 0;

  // Active habits status for today
  const activeHabitsToday = habits.filter(h => {
    // Show all active daily habits
    return h.frequency === 'daily';
  });
  const completedHabitsToday = activeHabitsToday.filter(h => h.history[todayStr]);
  const habitCompletionRate = activeHabitsToday.length > 0
    ? Math.round((completedHabitsToday.length / activeHabitsToday.length) * 100)
    : 0;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    addTask(quickTaskTitle.trim(), quickPriority, todayStr);
    setQuickTaskTitle('');
    setQuickPriority('medium');
  };

  const handleNameSave = () => {
    const trimmed = tempName.trim();
    if (trimmed) {
      setUserName(trimmed);
    } else {
      setTempName(userName);
    }
    setIsEditingName(false);
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div id="dashboard-container" className="space-y-6 pb-12">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-white tracking-tight font-display">
            {getGreeting()},{' '}
            {isEditingName ? (
              <span className="inline-flex items-center gap-2">
                <input
                  id="dashboard-name-edit"
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleNameSave();
                    } else if (e.key === 'Escape') {
                      setIsEditingName(false);
                    }
                  }}
                  onBlur={handleNameSave}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-2xl font-bold font-display text-white focus:outline-none focus:border-verse-teal-500 w-36"
                  maxLength={15}
                  autoFocus
                />
                <button
                  id="dashboard-name-save"
                  onMouseDown={(e) => {
                    e.preventDefault(); // Prevents input onBlur race condition
                    handleNameSave();
                  }}
                  className="bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                >
                  Save
                </button>
              </span>
            ) : (
              <span 
                id="dashboard-user-name"
                className="text-transparent bg-clip-text bg-gradient-to-r from-verse-teal-400 to-verse-sage-300 hover:underline cursor-pointer decoration-verse-teal-500 decoration-2 decoration-dotted font-bold"
                onClick={() => {
                  setTempName(userName);
                  setIsEditingName(true);
                }}
                title="Click to edit name"
              >
                {userName || 'Seeker'}
              </span>
            )}
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            {formattedDate} • <span className="text-verse-teal-400 font-semibold">{completedHabitsToday.length} habits completed today</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden lg:block bg-slate-800/40 px-4 py-2 rounded-full border border-slate-700/50 text-xs italic text-slate-300 max-w-sm">
            "{quote.text}"
          </div>
          <button
            id="start-onboarding-tour-btn"
            onClick={onStartOnboarding}
            className="flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-700 border border-slate-700/50 text-slate-200 px-4 py-2 rounded-full text-xs font-medium transition-all hover:border-verse-teal-500/40"
          >
            <Sparkles className="w-3.5 h-3.5 text-verse-teal-400" />
            <span>Tour Guide</span>
          </button>
        </div>
      </header>

      {/* Bento Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
        
        {/* BLOCK 1: Focus Timer Cell */}
        <div className="col-span-12 md:col-span-1 lg:col-span-4 bg-slate-800/40 rounded-3xl border border-slate-700/50 p-6 flex flex-col items-center justify-center relative overflow-hidden backdrop-blur-sm min-h-[300px] shadow-md group">
          <div className="absolute top-4 left-6 text-[10px] font-bold uppercase tracking-widest text-slate-500 font-mono">Focus Sanctuary</div>
          <div className="relative flex items-center justify-center mt-4">
            <svg className="w-40 h-40 transform -rotate-90">
              <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="5" fill="transparent" className="text-slate-800/60" />
              <circle 
                cx="80" 
                cy="80" 
                r="72" 
                stroke="currentColor" 
                strokeWidth="5" 
                fill="transparent" 
                strokeDasharray="452" 
                strokeDashoffset={452 - (452 * Math.min(focusTimeToday, 120)) / 120} 
                className="text-verse-teal-500 transition-all duration-500 stroke-cap-round" 
              />
            </svg>
            <div className="absolute text-center">
              <div className="text-3xl font-mono text-white font-bold">{focusTimeToday}m</div>
              <div className="text-[10px] text-slate-400 uppercase mt-0.5 font-mono">Focused Today</div>
            </div>
          </div>
          <div className="flex gap-3 mt-6 z-10">
            <button 
              onClick={() => setActiveTab('focus')}
              className="px-4 py-2 bg-verse-teal-600 hover:bg-verse-teal-500 text-white rounded-full text-xs font-semibold flex items-center gap-1 transition-all shadow-lg shadow-verse-teal-600/20 active:scale-95"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Launch Timer</span>
            </button>
          </div>
        </div>

        {/* BLOCK 2: Task List Cell ("Today's Verse" in High Contrast Light Theme) */}
        <div className="col-span-12 md:col-span-1 lg:col-span-5 bg-[#F8FAFC] rounded-3xl p-6 md:p-8 text-slate-900 shadow-xl flex flex-col justify-between border border-slate-200/50 min-h-[300px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-900 font-display flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-verse-teal-600" />
              <span>Today's Verse</span>
            </h2>
            <button 
              onClick={() => setActiveTab('tasks')}
              className="text-xs font-semibold text-verse-teal-700 hover:text-verse-teal-800 flex items-center gap-1"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {todayTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-100 rounded-2xl border border-dashed border-slate-200/80 my-2 flex-1">
              <div className="w-8 h-8 rounded-full bg-slate-200/50 flex items-center justify-center text-slate-400 mb-1.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <p className="text-xs text-slate-600 font-semibold">All done for today!</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Quick-add a high-focus target below.</p>
            </div>
          ) : (
            <div className="space-y-3 my-2 max-h-[220px] overflow-y-auto pr-1 flex-1">
              {todayTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center gap-3.5 p-3.5 bg-white border border-slate-200/80 rounded-2xl hover:border-slate-300 transition-all cursor-pointer shadow-sm group"
                >
                  <div className={`w-5 h-5 border-2 rounded-md flex items-center justify-center transition-colors ${
                    task.completed 
                      ? 'bg-verse-sage-500 border-verse-sage-500 text-white' 
                      : 'border-slate-300 group-hover:border-verse-teal-500 text-transparent'
                  }`}>
                    <Check className="w-3.5 h-3.5 stroke-[3px]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800 text-xs sm:text-sm truncate leading-tight">{task.title}</div>
                    <div className="text-[10px] text-slate-400 capitalize mt-0.5 flex items-center gap-1.5 font-mono">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        task.priority === 'high' ? 'bg-rose-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-slate-400'
                      }`} />
                      <span>{task.priority} Priority</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick-Add Input inside Today's Tasks */}
          <form onSubmit={handleQuickAdd} className="mt-3 flex gap-2 border-t border-slate-200/60 pt-3">
            <input
              id="quick-add-input"
              type="text"
              placeholder="Quick-add priority..."
              value={quickTaskTitle}
              onChange={(e) => setQuickTaskTitle(e.target.value)}
              className="flex-1 bg-white border border-slate-200 focus:outline-none focus:border-verse-teal-500 rounded-xl px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 shadow-inner"
            />
            <select
              id="quick-add-priority"
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as any)}
              className="bg-white border border-slate-200 text-slate-500 focus:outline-none focus:border-verse-teal-500 rounded-xl px-2 py-2 text-[10px] font-semibold"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button
              id="quick-add-submit"
              type="submit"
              className="bg-verse-teal-600 hover:bg-verse-teal-500 text-white p-2 rounded-xl transition-all shadow-md shadow-verse-teal-600/10 active:scale-95"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* BLOCK 3: Habits Tracker Cell */}
        <div className="col-span-12 md:col-span-1 lg:col-span-3 bg-slate-800/40 rounded-3xl border border-slate-700/50 p-6 flex flex-col justify-between backdrop-blur-sm min-h-[300px] shadow-md">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 font-mono">Habits Check</h3>
              <button onClick={() => setActiveTab('habits')} className="p-1 rounded text-slate-500 hover:text-slate-300">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {activeHabitsToday.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-xs text-slate-500 italic">No daily habits scheduled.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[140px] overflow-y-auto pr-1">
                {activeHabitsToday.slice(0, 3).map((habit) => {
                  const isDone = habit.history[todayStr];
                  return (
                    <div
                      key={habit.id}
                      onClick={() => toggleHabit(habit.id, todayStr)}
                      className={`flex justify-between items-center p-2.5 rounded-xl border transition-all cursor-pointer ${
                        isDone
                          ? 'bg-verse-sage-950/20 border-verse-sage-800/30 text-verse-sage-300'
                          : 'bg-slate-900/30 border-slate-800/80 text-slate-400 hover:border-slate-700/50'
                      }`}
                    >
                      <span className="text-xs truncate font-medium max-w-[120px]">{habit.name}</span>
                      {isDone ? (
                        <div className="px-2 py-0.5 bg-verse-sage-500/20 border border-verse-sage-500/40 rounded-full text-[9px] text-verse-sage-400 font-bold uppercase">DONE</div>
                      ) : (
                        <div className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded-full text-[9px] text-slate-500 font-semibold uppercase">TODO</div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/60">
            <div className="text-[10px] text-slate-500 mb-1.5 font-mono">Weekly completion progress</div>
            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <div 
                className="h-full bg-verse-gold-500 rounded-full transition-all duration-500" 
                style={{ width: `${habitCompletionRate || 0}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono mt-1">
              <span className="text-slate-500">Streak progress</span>
              <span className="text-verse-gold-500 font-bold">{habitCompletionRate}% Today</span>
            </div>
          </div>
        </div>

        {/* BLOCK 4: Goals Cell */}
        <div className="col-span-12 md:col-span-1 lg:col-span-4 bg-teal-950/15 rounded-3xl border border-teal-800/20 p-6 flex flex-col justify-between shadow-md">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-verse-teal-400/80 font-mono">Q4 Milestones</h3>
              <button onClick={() => setActiveTab('goals')} className="p-1 rounded text-verse-teal-500/50 hover:text-verse-teal-400">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {goals.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4">No master goals. Build one to target!</p>
            ) : (
              <div className="space-y-4 my-2">
                {goals.slice(0, 2).map(goal => {
                  // Calculate tasks linked and completed
                  const linkedTasks = tasks.filter(t => t.goalId === goal.id);
                  const compLinked = linkedTasks.filter(t => t.completed);
                  const prg = linkedTasks.length > 0 ? Math.round((compLinked.length / linkedTasks.length) * 100) : 0;

                  return (
                    <div key={goal.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-200 truncate pr-2">{goal.title}</span>
                        <span className="text-verse-teal-400 font-mono font-bold">{prg}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${prg}%`, backgroundColor: goal.color || '#14B8A6' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2.5 bg-verse-teal-950/40 p-2.5 border border-verse-teal-900/30 rounded-2xl">
            <div className="w-7 h-7 rounded-full bg-verse-gold-500 flex items-center justify-center text-slate-950 shadow-md shadow-verse-gold-500/10 flex-shrink-0">
              <Award className="w-4 h-4 stroke-[2.5px]" />
            </div>
            <div className="text-[10px] leading-tight min-w-0">
              <span className="font-bold block text-verse-gold-500 uppercase tracking-wider font-mono">Active Streak</span>
              <span className="text-slate-300 font-mono truncate block">{streak} Days Consistent Flow</span>
            </div>
          </div>
        </div>

        {/* BLOCK 5: Quick Add / Flow Now Widget */}
        <div 
          onClick={() => setActiveTab('focus')}
          className="col-span-12 md:col-span-1 lg:col-span-3 bg-verse-gold-500 rounded-3xl p-6 text-slate-950 flex flex-col justify-between group cursor-pointer hover:scale-[1.01] transition-all hover:bg-verse-gold-500/90 shadow-lg shadow-verse-gold-500/5 min-h-[180px]"
        >
          <div className="flex justify-between items-start">
            <div className="font-black text-3xl leading-none font-display text-slate-950">
              FLOW<br/>NOW
            </div>
            <Clock className="w-8 h-8 text-slate-950 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider font-mono opacity-80 text-slate-900">Current Sprint</p>
            <div className="text-xl font-bold tracking-tight text-slate-950 leading-tight">Launch Focus Interval</div>
            <div className="mt-3.5 flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-slate-950 animate-ping"></div>
              <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-slate-950">Ready to sprint</span>
            </div>
          </div>
        </div>

        {/* BLOCK 6: Wisdom Block (Quote of the Day) */}
        <div className="col-span-12 md:col-span-2 lg:col-span-5 bg-gradient-to-tr from-slate-850 to-slate-900 border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between backdrop-blur-sm shadow-md min-h-[180px]">
          {/* Soft backdrop graphics */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-verse-teal-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-verse-sage-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="text-verse-teal-400">
            <svg className="w-6 h-6 opacity-40 fill-current" viewBox="0 0 24 24">
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>
          </div>

          <div className="my-2">
            <p className="text-sm text-slate-200 leading-relaxed font-display font-medium">
              "{quote.text}"
            </p>
            <p className="text-[10px] text-slate-500 mt-1 font-mono">
              — {quote.author}
            </p>
          </div>

          <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-[9px] text-slate-500 font-mono">
            <span>Verse Wisdom</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-verse-gold-500" />
              Updated daily
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
