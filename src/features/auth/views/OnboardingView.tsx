import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../core/services/AuthContext';
import { CustomButton } from '../../../core/widgets/ReusableWidgets';
import { Shield, Users, Lock, ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';
import { OnboardingSlide } from '../../../types';

const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 1,
    title: "Instant Safety Protection",
    subtitle: "WE ALWAYS HAVE YOUR BACK",
    description: "If you ever feel unsafe, a single tap alerts your guardians immediately. No complicated steps, just instant support.",
    badge: "EMERGENCY HELP",
    iconName: "shield",
    gradient: "from-primary/20 via-secondary/10 to-transparent"
  },
  {
    id: 2,
    title: "Keep Loved Ones Close",
    subtitle: "STAY IN SYNC WITH YOUR PEOPLE",
    description: "Designate trusted friends or family members to receive automatic safety check-ins and alerts, keeping everyone connected.",
    badge: "ZERO IRRITATION TRACKING",
    iconName: "users",
    gradient: "from-secondary/20 via-accent/10 to-transparent"
  },
  {
    id: 3,
    title: "Simple Guided Setup",
    subtitle: "YOUR SPACE. YOUR CONTROL.",
    description: "We set up unique screens for your exact needs—whether you need personal protection, want to watch over someone, or manage settings.",
    badge: "TAILORED SCREENS",
    iconName: "lock",
    gradient: "from-primary/20 via-accent/10 to-transparent"
  }
];

export const OnboardingView: React.FC = () => {
  const { setScreen } = useAuth();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const slide = ONBOARDING_SLIDES[currentSlideIndex];

  const handleNext = () => {
    if (currentSlideIndex < ONBOARDING_SLIDES.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    } else {
      localStorage.setItem('rakshika_onboarding_completed', 'true');
      setScreen('roleSelection');
    }
  };

  const handleBack = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    } else {
      setScreen('welcome');
    }
  };

  const handleSkip = () => {
    localStorage.setItem('rakshika_onboarding_completed', 'true');
    setScreen('roleSelection');
  };

  const renderIcon = (name: string) => {
    switch (name) {
      case 'shield':
        return <Shield className="w-14 h-14 text-primary" strokeWidth={1.5} />;
      case 'users':
        return <Users className="w-14 h-14 text-secondary" strokeWidth={1.5} />;
      case 'lock':
        return <Lock className="w-14 h-14 text-accent" strokeWidth={1.5} />;
      default:
        return <Shield className="w-14 h-14 text-primary" strokeWidth={1.5} />;
    }
  };

  return (
    <div id="onboarding-view-container" className="min-h-screen w-full flex flex-col justify-between bg-bg text-text-main px-6 py-8 relative overflow-hidden">
      
      {/* Background gradients aligned with slide theme */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`bg-${slide.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className={`absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full blur-[120px] bg-gradient-to-br ${slide.gradient} pointer-events-none`}
        />
      </AnimatePresence>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mt-4">
        <button
          id="btn-back-onboarding"
          onClick={handleBack}
          className="flex items-center gap-1 text-xs font-mono tracking-wider text-text-dim hover:text-text-main transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>BACK</span>
        </button>
        
        <div className="flex items-center gap-1.5 absolute left-1/2 -translate-x-1/2">
          <Shield className="w-4 h-4 text-primary" />
          <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-text-main">GUIDE</span>
        </div>
        
        <button
          id="btn-skip-onboarding"
          onClick={handleSkip}
          className="text-xs font-mono tracking-wider text-text-dim hover:text-text-main transition-colors"
        >
          SKIP
        </button>
      </div>

      {/* Main Slide Carousel Content */}
      <div className="relative z-10 my-auto flex flex-col justify-center py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full flex flex-col items-center text-center"
          >
            {/* Slide Graphic */}
            <div className="relative w-40 h-40 flex items-center justify-center mb-8">
              {/* Outer light glow rings */}
              <motion.div 
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-full border border-white/5 bg-white/[0.01]" 
              />
              <div className="absolute inset-4 rounded-full border border-dashed border-white/10" />
              
              {/* Floating micro glass background */}
              <div className="absolute inset-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-inner flex items-center justify-center">
                {renderIcon(slide.iconName)}
              </div>

              {/* Little sparkle */}
              <div className="absolute -top-1 right-1">
                <Sparkles className="w-4 h-4 text-purple-300 animate-pulse" />
              </div>
            </div>

            {/* Badge */}
            <span className="px-3 py-1 rounded-full text-[9px] font-mono font-bold tracking-wider bg-white/5 border border-outline text-text-dim mb-3 uppercase">
              {slide.badge}
            </span>

            {/* Slide Text */}
            <h2 className="text-2xl font-extrabold tracking-tight text-text-main mb-2">
              {slide.title}
            </h2>
            <p className="text-[10px] font-mono tracking-widest text-primary mb-3 uppercase">
              {slide.subtitle}
            </p>
            <p className="text-xs text-text-dim leading-relaxed max-w-sm px-4">
              {slide.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Controls */}
      <div className="relative z-10 flex flex-col gap-6 mb-4">
        {/* Carousel indicators */}
        <div className="flex justify-center gap-2">
          {ONBOARDING_SLIDES.map((_, idx) => (
            <button
              key={idx}
              id={`btn-carousel-dot-${idx}`}
              onClick={() => setCurrentSlideIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentSlideIndex ? 'w-6 bg-primary' : 'w-1.5 bg-surface border border-outline'}`}
            />
          ))}
        </div>

        {/* Action Button */}
        <div className="flex justify-center">
          <CustomButton
            id="btn-next-onboarding"
            variant="neon"
            size="lg"
            className="w-full max-w-xs justify-between group rounded-xl py-3.5"
            onClick={handleNext}
          >
            <span className="font-bold tracking-wider">{currentSlideIndex === ONBOARDING_SLIDES.length - 1 ? "CHOOSE MODE" : "CONTINUE"}</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </CustomButton>
        </div>
      </div>

    </div>
  );
};
