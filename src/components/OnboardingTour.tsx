import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ArrowRight, Play, Sparkles, Compass, Target, Clock, ShieldCheck } from 'lucide-react';

interface OnboardingTourProps {
  onComplete: () => void;
}

interface Step {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export default function OnboardingTour({ onComplete }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: Step[] = [
    {
      title: 'Welcome to VerseFlow',
      description: 'Your elegant daily productivity companion. A sanctuary for your focus, habits, and long-term aspirations.',
      icon: <Sparkles className="w-12 h-12 text-verse-teal-500" />,
    },
    {
      title: 'Smart Daily Planner',
      description: 'Start your morning with intent. Get tailored greetings, look over your active streak, and receive a curated quote of the day.',
      icon: <Compass className="w-12 h-12 text-verse-sage-500" />,
    },
    {
      title: 'Focused Task Management',
      description: 'Organize your thoughts easily. Categorize tasks with high, medium, and low priorities, add labels, and sort them seamlessly.',
      icon: <ShieldCheck className="w-12 h-12 text-verse-teal-500" />,
    },
    {
      title: 'Tibetan-inspired Pomodoro Timer',
      description: 'Enter a state of deep flow. Utilize customizable 25/5 intervals paired with elegant synthesized Zen chime notifications.',
      icon: <Clock className="w-12 h-12 text-verse-gold-500" />,
    },
    {
      title: 'Habits & Heatmaps',
      description: 'Build consistency that lasts. Log your habits and review your progress over time through a calendar streak heatmap.',
      icon: <Target className="w-12 h-12 text-verse-sage-500" />,
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div 
      id="onboarding-tour-overlay"
      className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.3 }}
          className="bg-slate-800 border border-slate-700/50 rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative overflow-hidden"
        >
          {/* Background Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-verse-teal-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-verse-sage-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Progress bar */}
          <div className="flex gap-1 mb-8">
            {steps.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  idx <= currentStep ? 'bg-verse-teal-500' : 'bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="p-4 bg-slate-700/30 rounded-2xl mb-6 border border-slate-600/30">
              {steps[currentStep].icon}
            </div>

            <h3 className="text-2xl font-bold text-white mb-3 font-display tracking-tight">
              {steps[currentStep].title}
            </h3>
            
            <p className="text-slate-300 text-base leading-relaxed mb-8 max-w-sm">
              {steps[currentStep].description}
            </p>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-700/50">
            <button
              id="onboarding-skip-btn"
              onClick={handleSkip}
              className="text-slate-400 hover:text-white transition-colors text-sm font-medium px-4 py-2 rounded-lg"
            >
              Skip Tour
            </button>
            
            <button
              id="onboarding-next-btn"
              onClick={handleNext}
              className="flex items-center gap-2 bg-verse-teal-600 hover:bg-verse-teal-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-verse-teal-600/20 active:scale-[0.98]"
            >
              {currentStep === steps.length - 1 ? (
                <>
                  Get Started <Check className="w-4 h-4" />
                </>
              ) : (
                <>
                  Continue <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
