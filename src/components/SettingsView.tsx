import React, { useState, useRef, useEffect } from 'react';
import { 
  Settings, 
  Download, 
  Upload, 
  RotateCcw, 
  Flame, 
  User, 
  FileText, 
  AlertTriangle, 
  Check, 
  Volume2, 
  Compass,
  Sparkles,
  Info
} from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsViewProps {
  userName: string;
  setUserName: (name: string) => void;
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  onExportData: () => void;
  onImportData: (dataJson: string) => boolean;
  onResetAllData: () => void;
  streak: number;
}

export default function SettingsView({
  userName,
  setUserName,
  settings,
  updateSettings,
  onExportData,
  onImportData,
  onResetAllData,
  streak
}: SettingsViewProps) {
  const [nameInput, setNameInput] = useState(userName);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNameInput(userName);
  }, [userName]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      setUserName(nameInput.trim());
      showSuccess('Profile name updated successfully.');
    }
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) return;

      const success = onImportData(content);
      if (success) {
        showSuccess('VerseFlow database restored successfully! Page refreshing...');
        setTimeout(() => window.location.reload(), 1500);
      } else {
        showError('Invalid backup file. Please make sure it is a valid VerseFlow JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const triggerImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleResetTour = () => {
    updateSettings({ onboardingCompleted: false });
    showSuccess('Onboarding tour reset. Refresh the app or visit the Dashboard to restart!');
  };

  return (
    <div id="settings-view-container" className="space-y-6 pb-12">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-white font-display flex items-center gap-2">
          <Settings className="w-6 h-6 text-verse-teal-400" />
          <span>Sanctuary Preferences</span>
        </h2>
        <p className="text-sm text-slate-400">
          Tailor your workspace environment. Archive backups or recalibrate the guide.
        </p>
      </div>

      {successMsg && (
        <div id="settings-success-banner" className="p-4 rounded-xl bg-verse-teal-950/40 border border-verse-teal-800/40 text-verse-teal-300 text-xs md:text-sm font-medium flex items-center gap-2 animate-bounce">
          <Check className="w-4.5 h-4.5 text-verse-teal-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div id="settings-error-banner" className="p-4 rounded-xl bg-rose-950/40 border border-rose-900/40 text-rose-400 text-xs md:text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="w-4.5 h-4.5 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card & Sound Preferences */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Profile Name preferences */}
          <div className="bg-slate-850 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
              <User className="w-4.5 h-4.5 text-verse-teal-400" />
              <span>Identity Profile</span>
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Your First Name</label>
                <div className="flex gap-2">
                  <input
                    id="settings-name-input"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Enter your name"
                    className="flex-1 bg-slate-900 border border-slate-800 focus:outline-none focus:border-verse-teal-500/70 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500"
                    maxLength={15}
                  />
                  <button
                    id="settings-name-submit"
                    type="submit"
                    className="bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95"
                  >
                    Update
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 font-mono">
                  This modifies the header welcome greeting on your daily planner dashboard.
                </p>
              </div>
            </form>
          </div>

          {/* Sound Notification preferences */}
          <div className="bg-slate-850 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
              <Volume2 className="w-4.5 h-4.5 text-verse-gold-400" />
              <span>Auditory feedback</span>
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/40 pb-3">
                <div>
                  <p className="text-sm font-semibold text-slate-200">Tibetan Zen Chimes</p>
                  <p className="text-xs text-slate-500 mt-0.5">Synthesize a rich metallic bell ring on interval completions.</p>
                </div>
                <input
                  id="settings-sound-checkbox"
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                  className="accent-verse-teal-500 rounded cursor-pointer w-4 h-4"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-200">Auto-start intervals</p>
                  <p className="text-xs text-slate-500 mt-0.5">Begin the next Pomodoro session or rest interval automatically.</p>
                </div>
                <input
                  id="settings-autonext-checkbox"
                  type="checkbox"
                  checked={settings.autoStartNext}
                  onChange={(e) => updateSettings({ autoStartNext: e.target.checked })}
                  className="accent-verse-teal-500 rounded cursor-pointer w-4 h-4"
                />
              </div>
            </div>
          </div>

          {/* Data Management Export / Import */}
          <div className="bg-slate-850 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
              <FileText className="w-4.5 h-4.5 text-verse-sage-400" />
              <span>Workspace Archives</span>
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Your productivity metrics, active habits, completed intervals, and goals are stored locally in your browser. Export backups to a local file to secure your records or migrate systems.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                id="export-data-btn"
                onClick={onExportData}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700/60 border border-slate-700/40 text-slate-200 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all hover:border-verse-teal-500/40"
              >
                <Download className="w-4 h-4 text-verse-teal-400" />
                <span>Export Backup (JSON)</span>
              </button>

              <button
                id="import-data-btn"
                onClick={triggerImportClick}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700/60 border border-slate-700/40 text-slate-200 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all hover:border-verse-sage-500/40"
              >
                <Upload className="w-4 h-4 text-verse-sage-400" />
                <span>Import/Restore Data</span>
              </button>

              {/* Hidden file selector */}
              <input
                id="hidden-file-input"
                type="file"
                ref={fileInputRef}
                onChange={handleImportFileChange}
                accept=".json"
                className="hidden"
              />
            </div>
          </div>

        </div>

        {/* Right Sidebar: Dangerous actions & Brand credits */}
        <div className="space-y-6">
          
          {/* Calibrate & Reset Tour */}
          <div className="bg-slate-850 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3 flex items-center gap-2">
              <Compass className="w-4.5 h-4.5 text-verse-teal-400" />
              <span>Workspace Calibration</span>
            </h3>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Need a brief orientation? Recalibrate the Tour Guide to learn more about goals and widgets.
            </p>

            <button
              id="reset-tour-btn"
              onClick={handleResetTour}
              className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700/60 border border-slate-700/30 text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Tour Guide</span>
            </button>
          </div>

          {/* Dangerous Settings */}
          <div className="bg-slate-850 border border-slate-850 rounded-2xl p-6 border-rose-950/20">
            <h3 className="text-sm font-bold text-rose-400 uppercase tracking-wider font-mono mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4.5 h-4.5 text-rose-500" />
              <span>System resets</span>
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Permanently wipe your local database cache. This is irreversible. All completed Pomodoros, habits, and active milestones will be purged.
            </p>

            {showResetConfirm ? (
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-rose-400 uppercase tracking-wider animate-pulse">
                  ⚠️ ARE YOU ABSOLUTELY SURE?
                </p>
                <div className="flex gap-2">
                  <button
                    id="confirm-reset-yes"
                    onClick={() => {
                      onResetAllData();
                      setShowResetConfirm(false);
                      showSuccess('All database metrics purged successfully. Page reloading...');
                      setTimeout(() => window.location.reload(), 1500);
                    }}
                    className="flex-1 bg-rose-600 hover:bg-rose-500 text-white py-2 rounded-xl text-xs font-bold transition-all"
                  >
                    Yes, Purge All
                  </button>
                  <button
                    id="confirm-reset-no"
                    onClick={() => setShowResetConfirm(false)}
                    className="bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs font-medium"
                  >
                    No
                  </button>
                </div>
              </div>
            ) : (
              <button
                id="trigger-reset-confirm"
                onClick={() => setShowResetConfirm(true)}
                className="w-full flex items-center justify-center gap-2 bg-rose-950/25 border border-rose-900/30 text-rose-400 hover:bg-rose-900/20 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
              >
                Purge Local Storage
              </button>
            )}
          </div>

          {/* Brand Card Info */}
          <div className="bg-gradient-to-tr from-slate-900 to-slate-850 border border-slate-800/80 rounded-2xl p-6 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-verse-teal-500/5 rounded-full blur-xl pointer-events-none" />
            
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-verse-teal-600 to-verse-sage-500 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 4.5l7 14 7-14M12 18.5c2-1.5 4.5-3 4.5-6s-2-4.5-4.5-6" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-white font-display">VerseFlow Product</p>
                <p className="text-[10px] font-mono text-slate-500">Workspace Companion</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-normal">
              VerseFlow is designed to bring calm focus and order back into your daily lifestyle. Thank you for utilizing this companion. Flow through your day with quiet purpose.
            </p>

            <div className="border-t border-slate-800/60 pt-3 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                <Info className="w-3 h-3 text-verse-teal-400" />
                Built for Daily engagement by Monntl
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
