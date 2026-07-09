import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Flame, 
  Settings,
  Coffee,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { AppSettings, FocusSession } from '../types';
import { playZenChime, playWoodblockTick } from './AudioPlayer';

interface FocusTimerProps {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  onFocusSessionComplete: (duration: number, type: 'pomodoro' | 'short' | 'long') => void;
  sessions: FocusSession[];
}

export default function FocusTimer({
  settings,
  updateSettings,
  onFocusSessionComplete,
  sessions
}: FocusTimerProps) {
  // Timer modes: 'pomodoro' | 'short' | 'long'
  const [mode, setMode] = useState<'pomodoro' | 'short' | 'long'>('pomodoro');
  
  // Timer duration in seconds
  const [timeLeft, setTimeLeft] = useState(settings.pomoDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Sound ticking state (play gentle woodblock ticks every second)
  const [isTickingSound, setIsTickingSound] = useState(false);

  // Form states for local settings update
  const [formPomo, setFormPomo] = useState(settings.pomoDuration);
  const [formShort, setFormShort] = useState(settings.shortDuration);
  const [formLong, setFormLong] = useState(settings.longDuration);
  const [formAutoNext, setFormAutoNext] = useState(settings.autoStartNext);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Map modes to titles and durations
  const getModeDuration = (m: 'pomodoro' | 'short' | 'long') => {
    if (m === 'pomodoro') return settings.pomoDuration;
    if (m === 'short') return settings.shortDuration;
    return settings.longDuration;
  };

  const totalDuration = getModeDuration(mode) * 60;
  const progress = timeLeft / totalDuration;

  // Handle settings update
  useEffect(() => {
    setTimeLeft(getModeDuration(mode) * 60);
    setFormPomo(settings.pomoDuration);
    setFormShort(settings.shortDuration);
    setFormLong(settings.longDuration);
    setFormAutoNext(settings.autoStartNext);
  }, [settings, mode]);

  // Main tick effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSessionComplete();
            return 0;
          }
          if (isTickingSound && settings.soundEnabled) {
            playWoodblockTick();
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, isTickingSound, settings.soundEnabled]);

  // Global key listener for space to play/pause
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        // Only run if not inside an input field
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea' && activeTag !== 'select') {
          e.preventDefault();
          setIsRunning((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const handleSessionComplete = () => {
    setIsRunning(false);
    
    if (settings.soundEnabled) {
      playZenChime();
    }

    const currentDuration = getModeDuration(mode);
    onFocusSessionComplete(currentDuration, mode);

    // Switch modes automatically
    if (mode === 'pomodoro') {
      // Suggest short break or long break depending on standard cycles
      const completedTodayCount = sessions.filter(s => s.type === 'pomodoro').length + 1;
      const nextMode = completedTodayCount % 4 === 0 ? 'long' : 'short';
      setMode(nextMode);
      setTimeLeft(getModeDuration(nextMode) * 60);
      if (settings.autoStartNext) {
        setTimeout(() => setIsRunning(true), 1000);
      }
    } else {
      setMode('pomodoro');
      setTimeLeft(settings.pomoDuration * 60);
      if (settings.autoStartNext) {
        setTimeout(() => setIsRunning(true), 1000);
      }
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(getModeDuration(mode) * 60);
  };

  const skipTimer = () => {
    setIsRunning(false);
    // Switch mode
    if (mode === 'pomodoro') {
      setMode('short');
    } else {
      setMode('pomodoro');
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      pomoDuration: Number(formPomo),
      shortDuration: Number(formShort),
      longDuration: Number(formLong),
      autoStartNext: formAutoNext
    });
    setIsSettingsOpen(false);
  };

  // Format time (e.g. 25:00)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Circular calculations
  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  // Focus history calculations
  const totalMinutesToday = sessions.reduce((sum, s) => sum + s.duration, 0);
  const completedPomodorosToday = sessions.filter(s => s.type === 'pomodoro');

  return (
    <div id="focus-timer-container" className="space-y-8 pb-12">
      {/* Overview Header */}
      <div>
        <h2 className="text-2xl font-bold text-white font-display flex items-center gap-2">
          <Clock className="w-6 h-6 text-verse-gold-400" />
          <span>Focus Sanctuary</span>
        </h2>
        <p className="text-sm text-slate-400">
          Immerse yourself in work without distractions. Cultivate mindfulness intervals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Timer Dial Column */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center bg-slate-850 border border-slate-800/80 rounded-3xl p-8 relative overflow-hidden">
          {/* Decorative ambient lights */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-verse-teal-500/5 rounded-full blur-3xl pointer-events-none" />
          
          {/* Quick Mode Selector */}
          <div className="flex gap-1 bg-slate-900 border border-slate-800/60 rounded-xl p-1 z-10 mb-8 max-w-sm w-full">
            {[
              { id: 'pomodoro', label: 'Pomodoro', color: 'text-verse-teal-400 bg-verse-teal-950/40 border-verse-teal-800/30' },
              { id: 'short', label: 'Short Break', color: 'text-verse-sage-400 bg-verse-sage-950/40 border-verse-sage-800/30' },
              { id: 'long', label: 'Long Break', color: 'text-verse-gold-400 bg-amber-950/30 border-amber-900/30' },
            ].map((tab) => {
              const isActive = mode === tab.id;
              return (
                <button
                  id={`timer-mode-${tab.id}`}
                  key={tab.id}
                  onClick={() => {
                    setIsRunning(false);
                    setMode(tab.id as any);
                  }}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                    isActive 
                      ? `${tab.color} border shadow-md` 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Interactive Dial */}
          <div className="relative w-64 h-64 flex items-center justify-center select-none">
            {/* SVG Progress Ring */}
            <svg className="w-full h-full transform -rotate-90">
              {/* Dark backing circle */}
              <circle
                cx="128"
                cy="128"
                r={radius}
                className="stroke-slate-800/80"
                strokeWidth="8"
                fill="transparent"
              />
              {/* Highlight path */}
              <circle
                cx="128"
                cy="128"
                r={radius}
                className={`transition-all duration-300 ease-out stroke-2 stroke-linecap-round ${
                  mode === 'pomodoro' 
                    ? 'stroke-verse-teal-500' 
                    : mode === 'short'
                    ? 'stroke-verse-sage-500'
                    : 'stroke-verse-gold-500'
                }`}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>

            {/* In-Dial Time and labels */}
            <div className="absolute text-center flex flex-col items-center">
              <span 
                id="timer-display"
                className="text-5xl font-bold font-mono tracking-tighter text-white animate-pulse"
                style={{ animationPlayState: isRunning ? 'running' : 'paused' }}
              >
                {formatTime(timeLeft)}
              </span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold mt-1.5 flex items-center gap-1">
                {mode === 'pomodoro' ? (
                  <>
                    <Flame className="w-3.5 h-3.5 text-verse-teal-400" />
                    <span>Focusing</span>
                  </>
                ) : (
                  <>
                    <Coffee className="w-3.5 h-3.5 text-verse-sage-400" />
                    <span>Resting</span>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Control Triggers */}
          <div className="flex items-center gap-4 mt-8 z-10">
            {/* Reset */}
            <button
              id="timer-reset-btn"
              onClick={resetTimer}
              className="p-3 bg-slate-800 hover:bg-slate-700/60 text-slate-300 rounded-2xl border border-slate-700/30 hover:border-slate-600 transition-all shadow-md active:scale-95"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            {/* Play/Pause */}
            <button
              id="timer-play-pause-btn"
              onClick={toggleTimer}
              className={`p-5 rounded-2xl text-white transition-all shadow-lg active:scale-95 ${
                isRunning 
                  ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/10' 
                  : mode === 'pomodoro'
                  ? 'bg-verse-teal-600 hover:bg-verse-teal-500 shadow-verse-teal-600/10'
                  : 'bg-verse-sage-600 hover:bg-verse-sage-500 shadow-verse-sage-600/10'
              }`}
              title={isRunning ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isRunning ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white" />}
            </button>

            {/* Skip */}
            <button
              id="timer-skip-btn"
              onClick={skipTimer}
              className="p-3 bg-slate-800 hover:bg-slate-700/60 text-slate-300 rounded-2xl border border-slate-700/30 hover:border-slate-600 transition-all shadow-md active:scale-95"
              title="Skip Session"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Audio helper switches */}
          <div className="flex gap-6 mt-8 border-t border-slate-800/60 pt-6 w-full max-w-sm justify-center text-xs text-slate-400 font-mono">
            {/* Notification sound switch */}
            <button
              id="timer-mute-toggle"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              {settings.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-verse-teal-400" />
                  <span>Zen Sound: ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-500" />
                  <span>Zen Sound: OFF</span>
                </>
              )}
            </button>

            {/* Woodblock ticking sound switch */}
            <button
              id="timer-tick-toggle"
              onClick={() => setIsTickingSound(!isTickingSound)}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              {isTickingSound && settings.soundEnabled ? (
                <span className="text-verse-gold-500 flex items-center gap-1">
                  <Flame className="w-4 h-4 animate-pulse" />
                  <span>Ticking: ON</span>
                </span>
              ) : (
                <span className="text-slate-500">Ticking: OFF</span>
              )}
            </button>
          </div>
        </div>

        {/* Focus Stats & Interval Configurations Column */}
        <div className="space-y-6">
          
          {/* Quick Metrics */}
          <div className="bg-slate-850 border border-slate-800/80 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider font-mono">
              Today's Flow Log
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl">
                <p className="text-xs text-slate-500 font-medium">Time focused</p>
                <p className="text-xl font-bold text-white mt-1">{totalMinutesToday} mins</p>
              </div>
              <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl">
                <p className="text-xs text-slate-500 font-medium">Completed cycles</p>
                <p className="text-xl font-bold text-white mt-1">{completedPomodorosToday.length} sessions</p>
              </div>
            </div>

            {/* Completed sessions record log */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-400">Activity stream</p>
              {sessions.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No focus sessions recorded yet today.</p>
              ) : (
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {sessions.slice().reverse().map(s => (
                    <div key={s.id} className="flex items-center justify-between text-xs p-2 bg-slate-900/20 border border-slate-800/60 rounded-lg">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-verse-teal-400" />
                        <span className="capitalize">{s.type}</span>
                      </span>
                      <span className="font-mono text-slate-500">
                        {s.duration} min • {s.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Config Button & Inline Form */}
          <div className="bg-slate-850 border border-slate-800/80 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider font-mono">
                Duration Setup
              </h3>
              <button
                id="timer-settings-toggle"
                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>

            {isSettingsOpen ? (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs text-slate-300 font-semibold">Pomodoro (min)</label>
                    <input
                      id="config-pomo-min"
                      type="number"
                      min={1}
                      max={120}
                      value={formPomo}
                      onChange={(e) => setFormPomo(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-800 text-white rounded-lg px-2 py-1 w-16 text-right text-xs"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <label className="text-xs text-slate-300 font-semibold">Short Break (min)</label>
                    <input
                      id="config-short-min"
                      type="number"
                      min={1}
                      max={45}
                      value={formShort}
                      onChange={(e) => setFormShort(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-800 text-white rounded-lg px-2 py-1 w-16 text-right text-xs"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <label className="text-xs text-slate-300 font-semibold">Long Break (min)</label>
                    <input
                      id="config-long-min"
                      type="number"
                      min={1}
                      max={60}
                      value={formLong}
                      onChange={(e) => setFormLong(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-800 text-white rounded-lg px-2 py-1 w-16 text-right text-xs"
                    />
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <label className="text-xs text-slate-300 font-semibold">Auto-start intervals</label>
                    <input
                      id="config-autostart-toggle"
                      type="checkbox"
                      checked={formAutoNext}
                      onChange={(e) => setFormAutoNext(e.target.checked)}
                      className="accent-verse-teal-500 rounded cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    id="config-cancel-btn"
                    type="button"
                    onClick={() => setIsSettingsOpen(false)}
                    className="bg-slate-850 hover:bg-slate-800 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    id="config-save-btn"
                    type="submit"
                    className="bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Apply Config
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-2.5 text-xs text-slate-400">
                <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                  <span>Focus block:</span>
                  <span className="font-mono text-slate-200">{settings.pomoDuration} minutes</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                  <span>Short rest:</span>
                  <span className="font-mono text-slate-200">{settings.shortDuration} minutes</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                  <span>Long rest:</span>
                  <span className="font-mono text-slate-200">{settings.longDuration} minutes</span>
                </div>
                <div className="flex justify-between">
                  <span>Auto-start sequence:</span>
                  <span className="font-mono text-slate-200">{settings.autoStartNext ? 'Enabled' : 'Disabled'}</span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
