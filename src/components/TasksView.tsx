import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Trash2, 
  Edit3, 
  Calendar, 
  AlertTriangle, 
  Tag, 
  Target, 
  ArrowUp, 
  ArrowDown, 
  Check, 
  X,
  Search,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { Task, Goal } from '../types';

interface TasksViewProps {
  tasks: Task[];
  goals: Goal[];
  onAddTask: (task: Omit<Task, 'id' | 'completed' | 'order' | 'createdAt'>) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  onReorderTasks: (reorderedTasks: Task[]) => void;
}

export default function TasksView({
  tasks,
  goals,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onToggleTask,
  onReorderTasks
}: TasksViewProps) {
  // Navigation tabs: 'today' | 'upcoming' | 'completed' | 'all'
  const [activeSubTab, setActiveSubTab] = useState<'today' | 'upcoming' | 'completed' | 'all'>('today');
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [goalFilter, setGoalFilter] = useState<string>('all');
  const [selectedLabel, setSelectedLabel] = useState<string>('all');

  // New task form state
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [newDueDate, setNewDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [newLabelsString, setNewLabelsString] = useState('');
  const [newGoalId, setNewGoalId] = useState('');

  // Editing task state
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [editLabelsString, setEditLabelsString] = useState('');
  const [editGoalId, setEditGoalId] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  // Helper: Extract unique labels from all tasks
  const allLabels = Array.from(
    new Set(tasks.flatMap(t => t.labels || []))
  );

  // Form handlers
  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const labels = newLabelsString
      .split(',')
      .map(l => l.trim())
      .filter(l => l.length > 0);

    onAddTask({
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      dueDate: newDueDate || undefined,
      priority: newPriority,
      labels,
      goalId: newGoalId || undefined
    });

    // Reset
    setNewTitle('');
    setNewDesc('');
    setNewPriority('medium');
    setNewDueDate(new Date().toISOString().split('T')[0]);
    setNewLabelsString('');
    setNewGoalId('');
    setIsAdding(false);
  };

  const handleStartEdit = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDesc(task.description || '');
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate || '');
    setEditLabelsString(task.labels.join(', '));
    setEditGoalId(task.goalId || '');
  };

  const handleSaveEdit = (id: string) => {
    const taskToUpdate = tasks.find(t => t.id === id);
    if (!taskToUpdate) return;

    const labels = editLabelsString
      .split(',')
      .map(l => l.trim())
      .filter(l => l.length > 0);

    onUpdateTask({
      ...taskToUpdate,
      title: editTitle.trim(),
      description: editDesc.trim() || undefined,
      priority: editPriority,
      dueDate: editDueDate || undefined,
      labels,
      goalId: editGoalId || undefined
    });

    setEditingTaskId(null);
  };

  // Reordering handlers
  const moveTask = (index: number, direction: 'up' | 'down') => {
    const newTasks = [...tasks];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newTasks.length) return;

    // Swap order fields
    const tempOrder = newTasks[index].order;
    newTasks[index].order = newTasks[targetIdx].order;
    newTasks[targetIdx].order = tempOrder;

    // Sort by order field
    newTasks.sort((a, b) => a.order - b.order);
    onReorderTasks(newTasks);
  };

  // Main filter engine
  const filteredTasks = tasks
    .filter(task => {
      // 1. Sub-tab filter
      if (activeSubTab === 'today') {
        return !task.completed && (task.dueDate ? task.dueDate <= todayStr : true);
      }
      if (activeSubTab === 'upcoming') {
        return !task.completed && (task.dueDate ? task.dueDate > todayStr : false);
      }
      if (activeSubTab === 'completed') {
        return task.completed;
      }
      return true; // 'all'
    })
    .filter(task => {
      // 2. Search query filter
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(q) ||
        (task.description && task.description.toLowerCase().includes(q))
      );
    })
    .filter(task => {
      // 3. Priority filter
      if (priorityFilter === 'all') return true;
      return task.priority === priorityFilter;
    })
    .filter(task => {
      // 4. Goal filter
      if (goalFilter === 'all') return true;
      return task.goalId === goalFilter;
    })
    .filter(task => {
      // 5. Label filter
      if (selectedLabel === 'all') return true;
      return task.labels.includes(selectedLabel);
    })
    // Ensure consistent display order: first sort by completed status (uncompleted first), then by order index
    .sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      return a.order - b.order;
    });

  return (
    <div id="tasks-view-container" className="space-y-6 pb-12">
      
      {/* Header and Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white font-display flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-verse-teal-400" />
            <span>Tasks Planner</span>
          </h2>
          <p className="text-sm text-slate-400">
            Keep track of your micro-actions and direct them towards goals.
          </p>
        </div>

        <button
          id="add-task-btn"
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-verse-teal-600/15"
        >
          {isAdding ? <X className="w-4.5 h-4.5" /> : <Plus className="w-4.5 h-4.5" />}
          <span>{isAdding ? 'Close' : 'Add Task'}</span>
        </button>
      </div>

      {/* Slide-out / Collapsible Add Form */}
      {isAdding && (
        <form 
          id="add-task-form"
          onSubmit={handleSubmitNew}
          className="bg-slate-850 border border-slate-700/40 rounded-2xl p-6 space-y-4 shadow-xl relative overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-semibold text-slate-300">Task Title *</label>
              <input
                id="task-form-title"
                type="text"
                required
                placeholder="What are you focusing on?"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500"
              />
            </div>

            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-semibold text-slate-300">Description (Optional)</label>
              <textarea
                id="task-form-desc"
                placeholder="Add secondary details or checklist items..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-4 py-2 text-sm text-slate-200 placeholder-slate-500 h-20 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Priority</label>
              <select
                id="task-form-priority"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="high">🔴 High Priority</option>
                <option value="medium">🟡 Medium Priority</option>
                <option value="low">⚪ Low Priority</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Due Date</label>
              <input
                id="task-form-duedate"
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Labels / Tags (comma separated)</label>
              <input
                id="task-form-labels"
                type="text"
                placeholder="work, health, reading"
                value={newLabelsString}
                onChange={(e) => setNewLabelsString(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Link to Goal</label>
              <select
                id="task-form-goal"
                value={newGoalId}
                onChange={(e) => setNewGoalId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="">No associated goal</option>
                {goals.map(g => (
                  <option key={g.id} value={g.id}>🎯 {g.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              id="task-form-cancel"
              type="button"
              onClick={() => setIsAdding(false)}
              className="bg-slate-800 hover:bg-slate-700/60 text-slate-300 px-4 py-2 rounded-xl text-sm font-medium transition-all"
            >
              Cancel
            </button>
            <button
              id="task-form-submit"
              type="submit"
              className="bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-verse-teal-600/15"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Filters Toolbar */}
      <div className="bg-slate-850 border border-slate-800/80 rounded-2xl p-4 md:p-5 flex flex-col gap-4">
        
        {/* Sub-tabs selectors */}
        <div className="flex border-b border-slate-800 pb-3 flex-wrap gap-1.5">
          {[
            { id: 'today', label: "Today's Focus" },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'completed', label: 'Completed' },
            { id: 'all', label: 'All Tasks' },
          ].map((tab) => (
            <button
              id={`tasks-subtab-${tab.id}`}
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-4 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
                activeSubTab === tab.id
                  ? 'bg-verse-teal-950/40 border border-verse-teal-800/30 text-verse-teal-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic controls and Search */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              id="tasks-filter-search"
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs md:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-verse-teal-500/50"
            />
          </div>

          {/* Priority */}
          <div className="relative">
            <select
              id="tasks-filter-priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs md:text-sm text-slate-300 focus:outline-none focus:border-verse-teal-500/50"
            >
              <option value="all">⚡ All Priorities</option>
              <option value="high">🔴 High Priority</option>
              <option value="medium">🟡 Medium Priority</option>
              <option value="low">⚪ Low Priority</option>
            </select>
          </div>

          {/* Goal selection */}
          <div className="relative">
            <select
              id="tasks-filter-goal"
              value={goalFilter}
              onChange={(e) => setGoalFilter(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs md:text-sm text-slate-300 focus:outline-none focus:border-verse-teal-500/50"
            >
              <option value="all">🎯 All Goals</option>
              {goals.map(g => (
                <option key={g.id} value={g.id}>{g.title}</option>
              ))}
            </select>
          </div>

          {/* Label selector */}
          <div className="relative">
            <select
              id="tasks-filter-label"
              value={selectedLabel}
              onChange={(e) => setSelectedLabel(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs md:text-sm text-slate-300 focus:outline-none focus:border-verse-teal-500/50"
            >
              <option value="all">🏷️ All Labels</option>
              {allLabels.map(lbl => (
                <option key={lbl} value={lbl}>{lbl}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center bg-slate-850 rounded-2xl border border-slate-800/80">
          <div className="w-12 h-12 rounded-full bg-slate-800/40 flex items-center justify-center text-slate-500 mb-3 border border-slate-800">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <p className="text-base text-slate-300 font-medium">No tasks found</p>
          <p className="text-sm text-slate-500 mt-1 max-w-xs">
            Refine your filters, search criteria, or add a new task to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task, index) => {
            const isEditing = editingTaskId === task.id;
            const associatedGoal = goals.find(g => g.id === task.goalId);

            return (
              <div
                id={`task-card-${task.id}`}
                key={task.id}
                className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border transition-all ${
                  task.completed
                    ? 'bg-slate-900/30 border-slate-800/60 opacity-60'
                    : 'bg-slate-850 border-slate-800/70 hover:border-slate-700/60'
                }`}
              >
                {/* Editing Mode */}
                {isEditing ? (
                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input
                        id={`edit-task-title-${task.id}`}
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-verse-teal-500/60"
                        placeholder="Task title"
                      />
                      <input
                        id={`edit-task-desc-${task.id}`}
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-slate-300 focus:outline-none focus:border-verse-teal-500/60"
                        placeholder="Description"
                      />
                      <select
                        id={`edit-task-priority-${task.id}`}
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-slate-300 focus:outline-none"
                      >
                        <option value="high">High Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="low">Low Priority</option>
                      </select>
                      <input
                        id={`edit-task-duedate-${task.id}`}
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                      />
                      <input
                        id={`edit-task-labels-${task.id}`}
                        type="text"
                        value={editLabelsString}
                        onChange={(e) => setEditLabelsString(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                        placeholder="Labels (work, reading)"
                      />
                      <select
                        id={`edit-task-goal-${task.id}`}
                        value={editGoalId}
                        onChange={(e) => setEditGoalId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white"
                      >
                        <option value="">No associated goal</option>
                        {goals.map(g => (
                          <option key={g.id} value={g.id}>{g.title}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        id={`edit-task-cancel-${task.id}`}
                        onClick={() => setEditingTaskId(null)}
                        className="bg-slate-800 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        id={`edit-task-save-${task.id}`}
                        onClick={() => handleSaveEdit(task.id)}
                        className="bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard Display Mode */
                  <>
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      {/* Checkbox */}
                      <button
                        id={`task-toggle-${task.id}`}
                        onClick={() => onToggleTask(task.id)}
                        className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                          task.completed
                            ? 'bg-verse-teal-600 border-verse-teal-600 text-white'
                            : 'border-slate-600 text-transparent hover:border-verse-teal-500'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3px]" />
                      </button>

                      {/* Info */}
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className={`text-sm font-semibold truncate ${
                            task.completed ? 'text-slate-500 line-through' : 'text-slate-100'
                          }`}>
                            {task.title}
                          </p>
                          
                          {/* Priority badge */}
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border uppercase ${
                            task.priority === 'high' 
                              ? 'bg-rose-950/30 border-rose-900/40 text-rose-400' 
                              : task.priority === 'medium'
                              ? 'bg-amber-950/30 border-amber-900/40 text-amber-400'
                              : 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}>
                            {task.priority}
                          </span>

                          {/* Associated Goal badge */}
                          {associatedGoal && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700/80 text-verse-teal-300 flex items-center gap-1">
                              <Target className="w-3 h-3 text-verse-teal-400" />
                              <span>{associatedGoal.title}</span>
                            </span>
                          )}
                        </div>

                        {task.description && (
                          <p className="text-xs text-slate-400 line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        {/* Render checkable sub-tasks if any exist */}
                        {task.subtasks && task.subtasks.length > 0 && (
                          <div className="mt-3 pl-2.5 border-l-2 border-slate-700 space-y-1.5">
                            {task.subtasks.map((sub) => (
                              <div
                                key={sub.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const updatedSub = task.subtasks?.map(s => 
                                    s.id === sub.id ? { ...s, completed: !s.completed } : s
                                  ) || [];
                                  onUpdateTask({ ...task, subtasks: updatedSub });
                                }}
                                className="flex items-center gap-2 cursor-pointer group/sub py-0.5"
                              >
                                <div className={`w-3.5 h-3.5 border rounded flex items-center justify-center flex-shrink-0 transition-colors ${
                                  sub.completed 
                                    ? 'bg-verse-sage-500 border-verse-sage-500 text-slate-950' 
                                    : 'border-slate-600 group-hover/sub:border-verse-teal-500 text-transparent'
                                }`}>
                                  <Check className="w-2.5 h-2.5 stroke-[3px]" />
                                </div>
                                <span className={`text-[11px] leading-none transition-colors ${
                                  sub.completed ? 'line-through text-slate-500' : 'text-slate-400 group-hover/sub:text-slate-300'
                                }`}>
                                  {sub.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1.5 pt-1.5">
                          {/* Due Date badge */}
                          {task.dueDate && (
                            <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded flex items-center gap-1 ${
                              task.dueDate <= todayStr && !task.completed
                                ? 'bg-rose-950/30 text-rose-400 border border-rose-900/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}>
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{task.dueDate}</span>
                            </span>
                          )}

                          {/* Labels */}
                          {task.labels && task.labels.map(l => (
                            <span key={l} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                              {l}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Actions Panel */}
                    <div className="flex items-center gap-1.5 mt-3 md:mt-0 ml-8 md:ml-0 border-t border-slate-800/60 md:border-t-0 pt-3 md:pt-0">
                      {/* Move Up/Down buttons for Reordering */}
                      {!task.completed && (
                        <div className="flex items-center gap-0.5 border-r border-slate-800/80 pr-2.5 mr-1">
                          <button
                            id={`task-move-up-${task.id}`}
                            onClick={() => moveTask(index, 'up')}
                            disabled={index === 0}
                            className="p-1 rounded text-slate-500 hover:text-slate-300 disabled:opacity-20 hover:bg-slate-800/40"
                            title="Move item up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            id={`task-move-down-${task.id}`}
                            onClick={() => moveTask(index, 'down')}
                            disabled={index === tasks.length - 1}
                            className="p-1 rounded text-slate-500 hover:text-slate-300 disabled:opacity-20 hover:bg-slate-800/40"
                            title="Move item down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {/* Edit */}
                      <button
                        id={`task-edit-${task.id}`}
                        onClick={() => handleStartEdit(task)}
                        className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
                        title="Edit Task"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        id={`task-delete-${task.id}`}
                        onClick={() => onDeleteTask(task.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
