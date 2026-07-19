import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../../core/services/AuthContext';
import { Shield } from 'lucide-react';

export const SplashView: React.FC = () => {
  const { setScreen, currentUser } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentUser) {
        setScreen('dashboard');
      } else {
        setScreen('welcome');
      }
    }, 2800);

    return () => clearTimeout(timer);
  }, [currentUser, setScreen]);

  return (
    <div id="splash-view-container" className="min-h-screen w-full flex flex-col items-center justify-center bg-bg relative overflow-hidden text-text-main px-6">
      {/* Dynamic glow backdrops */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-secondary/10 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-64 h-64 rounded-full bg-accent/10 blur-[80px] pointer-events-none" />

      {/* Futuristic Grid backdrop */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-60" />

      {/* Interactive Core Shield SVG logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="relative w-32 h-32 flex items-center justify-center mb-8">
          {/* Animated Halo Rings */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
            className="absolute inset-0 rounded-full border border-dashed border-primary/30"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
            className="absolute -inset-4 rounded-full border border-secondary/20"
          />

          {/* Glowing Backlight */}
          <motion.div
            animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.8, 0.6] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            className="absolute inset-2 rounded-full bg-gradient-to-tr from-primary/30 to-secondary/30 blur-xl"
          />

          {/* Premium Shield Core */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="relative w-24 h-24 rounded-3xl bg-surface border border-primary/40 flex items-center justify-center shadow-[0_0_30px_rgba(165,243,252,0.25)] cursor-pointer"
          >
            <Shield className="w-11 h-11 text-primary" strokeWidth={1.5} />
            
            {/* Custom SVG Path Overlay for futuristic details */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
              <path
                d="M 10,25 Q 50,5 90,25 Q 90,65 50,95 Q 10,65 10,25 Z"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="1.5"
                className="animate-[pulse_2s_infinite] opacity-30"
              />
            </svg>
          </motion.div>
        </div>

        {/* Text branding */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-4xl font-extrabold tracking-tight text-text-main mb-2 font-sans"
        >
          RAKSHIKA<span className="text-primary">.AI</span>
        </motion.h1>

        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="text-xs font-mono tracking-[0.25em] text-text-dim uppercase"
        >
          Secure • Empower • Express
        </motion.p>
      </motion.div>

      {/* Cybernetic Progress bar and loading text */}
      <div className="absolute bottom-16 left-0 right-0 px-12 flex flex-col items-center">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration: 2.8, ease: 'easeInOut' }}
          className="h-[2px] bg-gradient-to-r from-primary via-secondary to-accent max-w-xs w-full"
        />
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-[10px] font-mono text-text-dim tracking-widest mt-3 uppercase"
        >
          Preparing your secure workspace...
        </motion.span>
      </div>
    </div>
  );
};
