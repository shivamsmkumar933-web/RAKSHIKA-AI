import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../../core/services/AuthContext';
import { Shield, ArrowRight, Languages, Sparkles } from 'lucide-react';
import { CustomButton, GlassCard } from '../../../core/widgets/ReusableWidgets';

export const WelcomeView: React.FC = () => {
  const { setScreen } = useAuth();
  const [selectedLang, setSelectedLang] = useState('en');

  const languages = [
    { code: 'en', name: 'English', label: 'Primary Language' },
    { code: 'hi', name: 'हिन्दी', label: 'Hindi translation available' },
    { code: 'es', name: 'Español', label: 'Spanish translation available' }
  ];

  const handleGetStarted = () => {
    localStorage.setItem('rakshika_language', selectedLang);
    setScreen('onboarding');
  };

  return (
    <div id="welcome-view-container" className="min-h-screen w-full bg-bg text-text-main px-6 py-12 flex flex-col justify-between relative overflow-hidden">
      {/* Background soft blurs - Gen-Z premium vibe */}
      <div className="absolute top-1/4 -right-24 w-72 h-72 rounded-full bg-primary/10 blur-[90px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-24 w-72 h-72 rounded-full bg-secondary/10 blur-[90px] pointer-events-none" />
      
      {/* Top Brand Tag */}
      <div className="relative z-10 flex items-center justify-center gap-2 mt-4">
        <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <span className="text-xs font-mono font-bold tracking-[0.2em] text-text-main">RAKSHIKA AI</span>
      </div>

      {/* Main Welcoming Display */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center my-8 max-w-sm mx-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative w-28 h-28 flex items-center justify-center mb-8"
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 blur-xl animate-pulse" />
          <div className="relative w-20 h-20 rounded-2xl bg-surface/80 border border-outline/80 flex items-center justify-center shadow-lg">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-4xl font-extrabold tracking-tight text-white mb-3"
        >
          Your Personal Safety Companion
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-sm text-text-dim leading-relaxed mb-8"
        >
          Rakshika AI stands guard by your side. We keep you and your family safe through simple, automated, and incredibly fast smart alerts when you need them most.
        </motion.p>

        {/* Integrated Language Selection - simple, friendly, no jargon */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="w-full bg-surface/40 border border-outline/40 rounded-3xl p-5"
        >
          <div className="flex items-center gap-2 justify-center mb-3 text-xs text-text-dim font-mono">
            <Languages className="w-4 h-4 text-secondary" />
            <span>CHOOSE YOUR PREFERRED LANGUAGE</span>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            {languages.map((lang) => {
              const isSelected = selectedLang === lang.code;
              return (
                <button
                  key={lang.code}
                  id={`btn-lang-${lang.code}`}
                  onClick={() => setSelectedLang(lang.code)}
                  className={`py-2.5 rounded-xl border transition-all text-xs font-bold flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-primary/20 border-primary text-white scale-105 shadow-[0_0_15px_rgba(34,197,94,0.15)]'
                      : 'bg-surface/60 border-outline/30 text-text-dim hover:border-outline hover:text-text-main'
                  }`}
                >
                  <span>{lang.name}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Primary Action Controls */}
      <div className="relative z-10 flex flex-col items-center max-w-sm mx-auto w-full gap-4 mb-4">
        <CustomButton
          id="btn-welcome-get-started"
          variant="neon"
          size="lg"
          className="w-full justify-between py-4 rounded-2xl group text-sm"
          onClick={handleGetStarted}
        >
          <span className="font-bold tracking-wider">LET'S START GUIDED TOUR</span>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </CustomButton>
        
        <p className="text-[10px] text-text-dim font-mono tracking-wider">
          SIMPLE • PRIVATE • SECURE • NO COGNITIVE LOAD
        </p>
      </div>
    </div>
  );
};
