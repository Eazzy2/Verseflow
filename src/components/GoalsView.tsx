import React, { useState } from 'react';
import { 
  Target, 
  Plus, 
  Trash2, 
  Calendar, 
  CheckSquare, 
  Sparkles, 
  Award, 
  TrendingUp, 
  Check, 
  X,
  Bookmark,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { Goal, Task, Habit } from '../types';

interface GoalsViewProps {
  goals: Goal[];
  tasks: Task[];
  habits: Habit[];
  onAddGoal: (title: string, description?: string, targetDate?: string, color?: string) => void;
  onUpdateGoal: (goal: Goal) => void;
  onDeleteGoal: (id: string) => void;
}

const COLORS = [
  { name: 'Emerald', hex: '#10B981', bg: 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400' },
  { name: 'Teal', hex: '#14B8A6', bg: 'bg-verse-teal-950/20 border-verse-teal-900/40 text-verse-teal-400' },
  { name: 'Amber', hex: '#F59E0B', bg: 'bg-amber-950/20 border-amber-900/40 text-amber-500' },
  { name: 'Indigo', hex: '#6366F1', bg: 'bg-indigo-950/20 border-indigo-900/40 text-indigo-400' },
  { name: 'Rose', hex: '#F43F5E', bg: 'bg-rose-950/20 border-rose-900/40 text-rose-400' },
];

export default function GoalsView({
  goals,
  tasks,
  habits,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal
}: GoalsViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTargetDate, setNewTargetDate] = useState('');
  const [newColor, setNewColor] = useState('#14B8A6');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddGoal(newTitle.trim(), newDesc.trim() || undefined, newTargetDate || undefined, newColor);
    setNewTitle('');
    setNewDesc('');
    setNewTargetDate('');
    setNewColor('#14B8A6');
    setIsAdding(false);
  };

  const getGoalProgress = (goalId: string) => {
    // Linked tasks
    const linkedTasks = tasks.filter(t => t.goalId === goalId);
    // Linked habits
    const linkedHabits = habits.filter(h => h.goalId === goalId);

    const totalItems = linkedTasks.length + linkedHabits.length;
    if (totalItems === 0) return { percent: 0, hasLinked: false, completed: 0, total: 0 };

    const completedTasks = linkedTasks.filter(t => t.completed).length;
    
    // Habit completion index: let's see if habit streak > 0, or count as complete if checked at least 1 day in past 7 days
    const todayStr = new Date().toISOString().split('T')[0];
    const past7Days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      past7Days.push(d.toISOString().split('T')[0]);
    }
    const activeHabits = linkedHabits.filter(h => past7Days.some(d => h.history[d])).length;

    const completed = completedTasks + activeHabits;
    const percent = Math.min(100, Math.round((completed / totalItems) * 100));

    return { percent, hasLinked: true, completed, total: totalItems, linkedTasks, linkedHabits };
  };

  return (
    <div id="goals-view-container" className="space-y-6 pb-12">
      
      {/* Header and Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white font-display flex items-center gap-2">
            <Target className="w-6 h-6 text-verse-teal-400" />
            <span>Goals Board</span>
          </h2>
          <p className="text-sm text-slate-400">
            Define your focal point. Connect daily micro-habits and tasks to larger milestones.
          </p>
        </div>

        <button
          id="add-goal-btn"
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-verse-teal-600/15"
        >
          {isAdding ? <X className="w-4.5 h-4.5" /> : <Plus className="w-4.5 h-4.5" />}
          <span>{isAdding ? 'Close' : 'Set Goal'}</span>
        </button>
      </div>

      {/* Slide-out / Collapsible Add Form */}
      {isAdding && (
        <form 
          id="add-goal-form"
          onSubmit={handleSubmit}
          className="bg-slate-850 border border-slate-700/40 rounded-2xl p-6 space-y-4 shadow-xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-slate-300">Goal Milestone *</label>
              <input
                id="goal-form-title"
                type="text"
                required
                placeholder="E.g., Complete AWS Practitioner, Launch Personal Site"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-slate-300">Description / Key Results</label>
              <textarea
                id="goal-form-desc"
                placeholder="List clear boundaries, resources, or key achievements needed..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 h-16 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Target Completion Date</label>
              <input
                id="goal-form-date"
                type="date"
                value={newTargetDate}
                onChange={(e) => setNewTargetDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 font-display">Goal Theme Color</label>
              <div className="flex gap-2.5 pt-1.5">
                {COLORS.map(c => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setNewColor(c.hex)}
                    className="w-7 h-7 rounded-full border-2 transition-transform duration-200 relative"
                    style={{ 
                      backgroundColor: c.hex, 
                      borderColor: newColor === c.hex ? '#FFFFFF' : 'transparent',
                      transform: newColor === c.hex ? 'scale(1.15)' : 'scale(1)'
                    }}
                    title={c.name}
                  >
                    {newColor === c.hex && (
                      <Check className="w-4 h-4 text-white absolute inset-0 m-auto stroke-3" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              id="goal-form-cancel"
              type="button"
              onClick={() => setIsAdding(false)}
              className="bg-slate-800 hover:bg-slate-700/60 text-slate-300 px-4 py-2 rounded-xl text-sm font-medium transition-all"
            >
              Cancel
            </button>
            <button
              id="goal-form-submit"
              type="submit"
              className="bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-verse-teal-600/15"
            >
              Publish Goal
            </button>
          </div>
        </form>
      )}

      {/* Goals listing */}
      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-850 rounded-2xl border border-slate-800/80">
          <div className="w-12 h-12 rounded-full bg-slate-800/40 flex items-center justify-center text-slate-500 mb-3">
            <Target className="w-6 h-6" />
          </div>
          <p className="text-base text-slate-300 font-medium">No goals mapped yet</p>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">
            Map out your long-term aspirations. Once registered, you can link daily tasks and habits directly to them!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const { percent, hasLinked, completed, total, linkedTasks, linkedHabits } = getGoalProgress(goal.id);
            const isCompletedGoal = goal.completed || (hasLinked && percent === 100);

            // Get colors match
            const colorMatch = COLORS.find(c => c.hex === goal.color) || COLORS[1];

            return (
              <div
                id={`goal-card-${goal.id}`}
                key={goal.id}
                className={`bg-slate-850 border border-slate-800/80 rounded-2xl p-6 transition-all flex flex-col justify-between hover:border-slate-700/50 relative overflow-hidden ${
                  isCompletedGoal ? 'opacity-80' : ''
                }`}
              >
                {/* Border Accent strip */}
                <div 
                  className="absolute top-0 left-0 right-0 h-1.5" 
                  style={{ backgroundColor: goal.color }}
                />

                {/* Top header */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3 pt-2">
                    <h3 className={`text-base font-bold font-display leading-snug ${
                      isCompletedGoal ? 'text-slate-400 line-through' : 'text-slate-100'
                    }`}>
                      {goal.title}
                    </h3>

                    <button
                      id={`goal-delete-${goal.id}`}
                      onClick={() => onDeleteGoal(goal.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/20 transition-all flex-shrink-0"
                      title="Remove Goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {goal.description && (
                    <p className="text-xs text-slate-400 line-clamp-3">
                      {goal.description}
                    </p>
                  )}

                  {/* Target Date badge */}
                  {goal.targetDate && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Target: {goal.targetDate}</span>
                    </div>
                  )}
                </div>

                {/* Progress bar section */}
                <div className="mt-6 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono font-bold">
                    <span className="text-slate-500">Milestone Progress</span>
                    <span style={{ color: goal.color }}>
                      {percent}% {hasLinked && `(${completed}/${total} completed)`}
                    </span>
                  </div>

                  {/* Progress Line */}
                  <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${percent}%`,
                        backgroundColor: goal.color 
                      }}
                    />
                  </div>

                  {/* Inline Link details list */}
                  {hasLinked ? (
                    <div className="pt-3 border-t border-slate-800/40 space-y-1.5 max-h-[110px] overflow-y-auto pr-1">
                      {linkedTasks?.map(t => (
                        <div key={t.id} className="flex items-center gap-2 text-xs text-slate-400">
                          <CheckSquare className={`w-3.5 h-3.5 flex-shrink-0 ${t.completed ? 'text-verse-teal-500' : 'text-slate-600'}`} />
                          <span className={`truncate ${t.completed ? 'line-through text-slate-500' : ''}`}>{t.title}</span>
                        </div>
                      ))}
                      {linkedHabits?.map(h => {
                        const todayStr = new Date().toISOString().split('T')[0];
                        const isDoneToday = h.history[todayStr];
                        return (
                          <div key={h.id} className="flex items-center gap-2 text-xs text-slate-400">
                            <Calendar className={`w-3.5 h-3.5 flex-shrink-0 ${isDoneToday ? 'text-verse-sage-500' : 'text-slate-600'}`} />
                            <span className="truncate">Habit: {h.name} ({h.streak}d streak)</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 p-2.5 bg-slate-900/40 rounded-xl border border-dashed border-slate-800 text-[10px] text-slate-500 leading-normal">
                      <Bookmark className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
                      <span>Linked tasks and habits will calculate progress automatically. Head over to Tasks or Habits to link this milestone.</span>
                    </div>
                  )}

                  {/* Complete/Uncomplete action */}
                  {!hasLinked && (
                    <button
                      id={`goal-complete-${goal.id}`}
                      onClick={() => onUpdateGoal({ ...goal, completed: !goal.completed })}
                      className={`w-full mt-3 flex items-center justify-center gap-1.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        goal.completed
                          ? 'bg-verse-teal-950/20 border-verse-teal-900/30 text-verse-teal-400'
                          : 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{goal.completed ? 'Goal Completed' : 'Mark Completed'}</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
