import React, { useState } from 'react';
import { 
  Calendar, 
  Plus, 
  Trash2, 
  Flame, 
  Sparkles, 
  TrendingUp, 
  Award,
  CheckCircle2,
  X,
  Target
} from 'lucide-react';
import { Habit, Goal } from '../types';

interface HabitsViewProps {
  habits: Habit[];
  goals: Goal[];
  onAddHabit: (name: string, frequency: 'daily' | 'weekly', goalId?: string) => void;
  onToggleHabit: (id: string, date: string) => void;
  onDeleteHabit: (id: string) => void;
}

export default function HabitsView({
  habits,
  goals,
  onAddHabit,
  onToggleHabit,
  onDeleteHabit
}: HabitsViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newFrequency, setNewFrequency] = useState<'daily' | 'weekly'>('daily');
  const [newGoalId, setNewGoalId] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  // Generate the last 30 dates in reverse (most recent first) for the heatmap
  const getLast30Days = () => {
    const dates = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const last30Days = getLast30Days();

  // Helper: Get formatted date string for label (e.g. "Jul 7")
  const formatDateLabel = (dateStr: string) => {
    const parts = dateStr.split('-');
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddHabit(newName.trim(), newFrequency, newGoalId || undefined);
    setNewName('');
    setNewFrequency('daily');
    setNewGoalId('');
    setIsAdding(false);
  };

  // Days of the week headings for a weekly micro-view
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Current week date strings (Monday to Sunday)
  const getCurrentWeekDays = () => {
    const curr = new Date();
    const days = [];
    const first = curr.getDate() - curr.getDay(); // Sunday
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(curr.setDate(first + i));
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  };

  const currentWeekDays = getCurrentWeekDays();

  return (
    <div id="habits-view-container" className="space-y-6 pb-12">
      
      {/* Header and Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white font-display flex items-center gap-2">
            <Calendar className="w-6 h-6 text-verse-sage-400" />
            <span>Habits Architect</span>
          </h2>
          <p className="text-sm text-slate-400">
            Design positive feedback loops. Repetition builds identity.
          </p>
        </div>

        <button
          id="add-habit-btn"
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 bg-verse-sage-600 hover:bg-verse-sage-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-verse-sage-600/15"
        >
          {isAdding ? <X className="w-4.5 h-4.5" /> : <Plus className="w-4.5 h-4.5" />}
          <span>{isAdding ? 'Close' : 'New Habit'}</span>
        </button>
      </div>

      {/* Slide-out / Collapsible Add Form */}
      {isAdding && (
        <form 
          id="add-habit-form"
          onSubmit={handleSubmit}
          className="bg-slate-850 border border-slate-700/40 rounded-2xl p-6 space-y-4 shadow-xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5 md:col-span-1">
              <label className="text-xs font-semibold text-slate-300">Habit Name *</label>
              <input
                id="habit-form-name"
                type="text"
                required
                placeholder="E.g., Read 10 pages, Meditate"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-verse-sage-500/70 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Interval Frequency</label>
              <select
                id="habit-form-freq"
                value={newFrequency}
                onChange={(e) => setNewFrequency(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-verse-sage-500/70 rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="daily">Every single day</option>
                <option value="weekly">Once a week</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Link to Goal (Optional)</label>
              <select
                id="habit-form-goal"
                value={newGoalId}
                onChange={(e) => setNewGoalId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-verse-sage-500/70 rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="">No goal linkage</option>
                {goals.map(g => (
                  <option key={g.id} value={g.id}>🎯 {g.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              id="habit-form-cancel"
              type="button"
              onClick={() => setIsAdding(false)}
              className="bg-slate-800 hover:bg-slate-700/60 text-slate-300 px-4 py-2 rounded-xl text-sm font-medium transition-all"
            >
              Cancel
            </button>
            <button
              id="habit-form-submit"
              type="submit"
              className="bg-verse-sage-600 hover:bg-verse-sage-500 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-verse-sage-600/15"
            >
              Start Tracking
            </button>
          </div>
        </form>
      )}

      {/* Habits List & Streaks Heatmap */}
      {habits.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-850 rounded-2xl border border-slate-800/80">
          <div className="w-12 h-12 rounded-full bg-slate-800/40 flex items-center justify-center text-slate-500 mb-3">
            <Calendar className="w-6 h-6" />
          </div>
          <p className="text-base text-slate-300 font-medium">No habits registered</p>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">
            Create daily rituals (e.g. "Drink water", "Journal", "Exercise") to construct your productivity foundation.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {habits.map((habit) => {
            const isDoneToday = habit.history[todayStr];
            const associatedGoal = goals.find(g => g.id === habit.goalId);

            // Compute past 30 days completion rate
            const completedCountIn30 = last30Days.filter(d => habit.history[d]).length;
            const completionRate = Math.round((completedCountIn30 / 30) * 100);

            return (
              <div
                id={`habit-card-${habit.id}`}
                key={habit.id}
                className="bg-slate-850 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700/60 transition-all space-y-6 relative"
              >
                {/* Top Section: Title & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-100 font-display">
                        {habit.name}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 capitalize">
                        {habit.frequency}
                      </span>
                      {associatedGoal && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-verse-teal-300 flex items-center gap-1">
                          <Target className="w-3 h-3 text-verse-teal-400" />
                          <span>{associatedGoal.title}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      30-day focus consistency: <span className="text-slate-300 font-mono font-bold">{completionRate}%</span> ({completedCountIn30}/30)
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Streaks count */}
                    <div className="flex items-center gap-1 bg-orange-950/40 border border-orange-900/30 px-3 py-1.5 rounded-xl text-xs font-semibold text-amber-500">
                      <Flame className="w-4 h-4 fill-amber-500/10 animate-pulse" />
                      <span>{habit.streak} Day Streak</span>
                    </div>

                    {/* Checkoff/uncheckoff Button for today */}
                    <button
                      id={`habit-toggle-${habit.id}`}
                      onClick={() => onToggleHabit(habit.id, todayStr)}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all active:scale-[0.98] ${
                        isDoneToday
                          ? 'bg-verse-sage-950 border border-verse-sage-800 text-verse-sage-400 shadow-inner'
                          : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300'
                      }`}
                    >
                      <CheckCircle2 className={`w-4 h-4 ${isDoneToday ? 'text-verse-sage-400' : 'text-slate-500'}`} />
                      <span>{isDoneToday ? 'Done Today' : 'Mark Done'}</span>
                    </button>

                    {/* Delete */}
                    <button
                      id={`habit-delete-${habit.id}`}
                      onClick={() => onDeleteHabit(habit.id)}
                      className="p-2.5 rounded-xl border border-slate-800 text-slate-500 hover:text-rose-400 hover:bg-rose-950/20 hover:border-transparent transition-all"
                      title="Delete Habit"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Bottom Section: Multi-scale Calendar Heatmaps */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 border-t border-slate-800/60">
                  
                  {/* Left Column: Weekly Grid (Mon-Sun checkoffs) */}
                  <div className="lg:col-span-5 space-y-2.5">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                      Current Week Ritual
                    </p>
                    
                    <div className="flex justify-between items-center gap-1.5 bg-slate-900/30 p-2.5 rounded-xl border border-slate-800/60">
                      {currentWeekDays.map((dayStr, idx) => {
                        const isDone = habit.history[dayStr];
                        const dateLabel = formatDateLabel(dayStr).split(' ')[1]; // Get just the number (e.g. "7")
                        const isDayToday = dayStr === todayStr;

                        return (
                          <div 
                            key={dayStr} 
                            onClick={() => onToggleHabit(habit.id, dayStr)}
                            className="flex flex-col items-center flex-1 cursor-pointer group"
                          >
                            <span className="text-[10px] text-slate-500 font-mono font-medium group-hover:text-slate-300 transition-colors">
                              {weekdays[idx][0]}
                            </span>
                            
                            <div 
                              className={`w-8 h-8 rounded-lg mt-1.5 flex items-center justify-center border transition-all ${
                                isDone
                                  ? 'bg-verse-sage-600 border-verse-sage-500 text-white font-bold'
                                  : isDayToday
                                  ? 'bg-slate-800 border-verse-sage-500/40 text-slate-400 font-bold'
                                  : 'bg-slate-900 border-slate-800 text-slate-600 hover:border-slate-700'
                              }`}
                              title={`${isDone ? 'Done' : 'Pending'} on ${formatDateLabel(dayStr)}`}
                            >
                              <span className="text-xs font-mono">{dateLabel}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Column: 30-Day Heatmap Grid */}
                  <div className="lg:col-span-7 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                        30-Day Flow Density
                      </p>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {formatDateLabel(last30Days[0])} ➔ Today
                      </span>
                    </div>

                    <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-800/60 flex flex-wrap gap-1.5 justify-start items-center">
                      {last30Days.map((dayStr) => {
                        const isDone = habit.history[dayStr];
                        const isDayToday = dayStr === todayStr;

                        return (
                          <div
                            key={dayStr}
                            onClick={() => onToggleHabit(habit.id, dayStr)}
                            className={`w-6 h-6 rounded-md border transition-all cursor-pointer ${
                              isDone
                                ? 'bg-gradient-to-tr from-verse-sage-600 to-verse-teal-500 border-transparent shadow shadow-verse-sage-500/10'
                                : isDayToday
                                ? 'bg-slate-800 border-verse-sage-500/30'
                                : 'bg-slate-900 border-slate-800/60 hover:border-slate-700/50'
                            }`}
                            title={`${formatDateLabel(dayStr)}: ${isDone ? 'Completed' : 'Not completed'}`}
                          />
                        );
                      })}
                    </div>
                    
                    <div className="flex items-center gap-4 text-[10px] text-slate-500 font-mono justify-end">
                      <div className="flex items-center gap-1">
                        <div className="w-2.5 h-2.5 bg-slate-900 border border-slate-800 rounded-sm" />
                        <span>Missed</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2.5 h-2.5 bg-verse-sage-600 rounded-sm" />
                        <span>Done</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
