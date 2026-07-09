import React from 'react';
// @ts-ignore
import logoImg from '../assets/images/verseflow_logo_1783614837044.jpg';
import { 
  Compass, 
  CheckSquare, 
  Clock, 
  Calendar, 
  Target, 
  Settings, 
  Sun, 
  Moon, 
  Flame,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  streak: number;
  userName: string;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  darkMode, 
  toggleDarkMode,
  streak,
  userName
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Compass },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'focus', label: 'Focus Timer', icon: Clock },
    { id: 'habits', label: 'Habits', icon: Calendar },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Top Header (Visible on Mobile only, containing the logo) */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800/80 sticky top-0 z-30 w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg overflow-hidden shadow-md shadow-verse-teal-500/15 flex-shrink-0">
            <img 
              src={logoImg} 
              alt="VerseFlow Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="text-base font-bold font-display text-white tracking-tight leading-none">
              Verse<span className="text-verse-teal-400 font-light">Flow</span>
            </h1>
            <p className="text-[8px] text-slate-500 uppercase tracking-wider font-mono mt-0.5 leading-none">
              Productivity
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {streak > 0 && (
            <div 
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-orange-950/40 border border-orange-800/30 text-amber-500 font-mono text-xs"
              title={`${streak} day focus streak!`}
            >
              <Flame className="w-3.5 h-3.5 fill-amber-500 stroke-amber-600 animate-pulse" />
              <span>{streak}</span>
            </div>
          )}
        </div>
      </header>

      {/* Desktop Sidebar (Left Rail) */}
      <aside 
        id="desktop-sidebar"
        className="hidden md:flex flex-col w-64 h-screen bg-slate-900 border-r border-slate-800/80 fixed left-0 top-0 z-30"
      >
        {/* Brand Header */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800/50">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-verse-teal-500/20 flex-shrink-0">
            <img 
              src={logoImg} 
              alt="VerseFlow Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-white tracking-tight flex items-center gap-1">
              Verse<span className="text-verse-teal-400 font-light">Flow</span>
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">
              Productivity
            </p>
          </div>
        </div>

        {/* User Stats Snapshot */}
        <div className="px-6 py-5 border-b border-slate-800/40 bg-slate-855/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-verse-teal-950 border border-verse-teal-800/50 flex items-center justify-center font-bold text-verse-teal-400 text-sm">
              {userName ? userName[0].toUpperCase() : 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-500">Welcome back,</p>
              <p className="text-sm font-semibold text-slate-200 truncate font-display">
                {userName || 'User'}
              </p>
            </div>
            {streak > 0 && (
              <div 
                id="sidebar-streak-badge"
                className="flex items-center gap-0.5 px-2 py-1 rounded-lg bg-orange-950/40 border border-orange-800/30 text-amber-500 font-mono text-xs"
                title={`${streak} day focus streak!`}
              >
                <Flame className="w-3.5 h-3.5 fill-amber-500 stroke-amber-600 animate-pulse" />
                <span>{streak}</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`sidebar-nav-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                  isActive 
                    ? 'bg-verse-teal-950/60 border border-verse-teal-800/40 text-verse-teal-400 font-semibold' 
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-100'
                }`}
              >
                <IconComponent 
                  className={`w-5 h-5 transition-transform duration-200 group-hover:scale-105 ${
                    isActive ? 'text-verse-teal-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`} 
                />
                <span>{item.label}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-verse-teal-400 shadow-md shadow-verse-teal-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Actions / Theme toggle */}
        <div className="p-4 border-t border-slate-800/50 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-mono">v1.1.0</span>
          
          <button
            id="theme-toggle-desktop"
            onClick={toggleDarkMode}
            className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/30 text-slate-400 hover:text-white hover:bg-slate-800 transition-all shadow-md shadow-slate-950/20"
            title={darkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-verse-gold-500" />
            ) : (
              <Moon className="w-4 h-4 text-slate-400" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (Bottom Rail) */}
      <nav 
        id="mobile-bottom-nav"
        className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-slate-900 border-t border-slate-800/80 flex items-center justify-around px-2 z-40 pb-safe shadow-xl"
      >
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`mobile-nav-${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] font-medium transition-all ${
                isActive 
                  ? 'text-verse-teal-400 font-semibold scale-105' 
                  : 'text-slate-500'
              }`}
            >
              <IconComponent 
                className={`w-5 h-5 mb-0.5 transition-transform duration-200 ${
                  isActive ? 'text-verse-teal-400' : 'text-slate-500'
                }`} 
              />
              <span className="truncate max-w-[55px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
        
        {/* Simple Mobile Theme Toggle inside mobile nav */}
        <button
          id="theme-toggle-mobile"
          onClick={toggleDarkMode}
          className="flex flex-col items-center justify-center flex-1 h-full py-1 text-[10px] text-slate-500"
        >
          {darkMode ? (
            <Sun className="w-5 h-5 mb-0.5 text-verse-gold-500" />
          ) : (
            <Moon className="w-5 h-5 mb-0.5" />
          )}
          <span>Theme</span>
        </button>
      </nav>
    </>
  );
}
