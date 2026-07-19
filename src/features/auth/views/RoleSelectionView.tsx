import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../core/services/AuthContext';
import { GlassCard, CustomButton } from '../../../core/widgets/ReusableWidgets';
import { Shield, Users, ShieldAlert, ChevronRight, ChevronLeft, ArrowRight, UserCheck, HelpCircle } from 'lucide-react';
import { UserRole } from '../../../types';

export const RoleSelectionView: React.FC = () => {
  const { setTempSelectedRole, tempSelectedRole, setScreen } = useAuth();
  const [selected, setSelected] = useState<UserRole | null>(tempSelectedRole);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const roles = [
    {
      id: 'user' as UserRole,
      title: 'Protected User',
      subtitle: 'PERSONAL PROTECTION',
      description: 'Get an instant safety alarm, simple maps to find help, and an AI assistant that guides you when you feel unsafe.',
      icon: <Shield className="w-8 h-8 text-primary" />,
      color: 'emerald' as const,
      explanation: 'You will get tools to protect yourself, share your location with chosen family members during emergency, and ask our AI assistant for help.'
    },
    {
      id: 'guardian' as UserRole,
      title: 'Trusted Guardian',
      subtitle: 'FAMILY WATCHDOG',
      description: 'Receive immediate alerts if your child or friend needs help, track their emergency locations, and respond fast.',
      icon: <Users className="w-8 h-8 text-secondary" />,
      color: 'purple' as const,
      explanation: 'You will act as a guardian. If someone lists you as their emergency contact and triggers an alarm, you will receive real-time updates and maps.'
    },
    {
      id: 'admin' as UserRole,
      title: 'System Admin',
      subtitle: 'COMMUNITY MODERATOR',
      description: 'Manage emergency instructions, monitor app alerts, view error reports, and customize the system settings.',
      icon: <ShieldAlert className="w-8 h-8 text-accent" />,
      color: 'rose' as const,
      explanation: 'You will have full system administrative access to modify government guidelines, write emergency advisories, and oversee database collections.'
    }
  ];

  const handleSelectRole = (role: UserRole) => {
    setSelected(role);
  };

  const handleContinue = () => {
    if (selected) {
      setTempSelectedRole(selected);
      setShowConfirmation(true);
    }
  };

  const handleConfirmRole = () => {
    setScreen('login'); // Guide them to Login screen where they can sign in or go to registration.
  };

  const selectedRoleDetails = roles.find(r => r.id === selected);

  return (
    <div id="role-selection-view-container" className="min-h-screen w-full bg-bg text-text-main px-6 py-12 flex flex-col justify-between relative overflow-hidden">
      
      {/* Background neon flares */}
      <div className="absolute top-1/3 -left-32 w-80 h-80 rounded-full bg-secondary/10 blur-[90px] pointer-events-none" />
      <div className="absolute bottom-10 -right-32 w-80 h-80 rounded-full bg-accent/10 blur-[90px] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between">
        <button
          id="btn-back-role-selection"
          onClick={() => showConfirmation ? setShowConfirmation(false) : setScreen('onboarding')}
          className="flex items-center gap-1 text-xs font-mono tracking-wider text-text-dim hover:text-text-main transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>BACK</span>
        </button>
        
        <span className="text-[9px] font-mono tracking-[0.2em] text-text-dim uppercase">
          {showConfirmation ? "STEP 2 OF 2: CONFIRMATION" : "STEP 1 OF 2: SELECT MODE"}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!showConfirmation ? (
          <motion.div
            key="role-selection-screen"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 flex flex-col justify-center my-6"
          >
            <div className="flex flex-col items-center text-center mb-8">
              <h1 className="text-3xl font-extrabold tracking-tight mb-2">
                How will you use the app?
              </h1>
              <p className="text-xs text-text-dim max-w-xs leading-relaxed">
                Choose the mode that best describes your needs. You can change this later at any time.
              </p>
            </div>

            {/* Role Options */}
            <div className="flex flex-col gap-4 max-w-md mx-auto w-full">
              {roles.map((role) => {
                const isSelected = selected === role.id;
                return (
                  <GlassCard
                    key={role.id}
                    id={`role-card-${role.id}`}
                    glowColor={isSelected ? role.color : 'none'}
                    onClick={() => handleSelectRole(role.id)}
                    className={`border transition-all duration-300 relative cursor-pointer ${
                      isSelected ? 'bg-surface/90 border-primary' : 'bg-surface/30 border-outline/40 hover:border-outline'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-2xl bg-white/5 border border-outline/30 ${isSelected ? 'bg-white/10 scale-105 border-primary/50' : ''} transition-all duration-300`}>
                        {role.icon}
                      </div>
                      
                      <div className="flex-1 text-left">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[9px] font-mono font-bold tracking-wider text-text-dim">
                            {role.subtitle}
                          </span>
                        </div>
                        
                        <h3 className="text-base font-bold text-white mb-1">
                          {role.title}
                        </h3>
                        
                        <p className="text-xs text-text-dim leading-normal">
                          {role.description}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>

            {/* Selection Trigger */}
            <div className="flex flex-col gap-4 max-w-md mx-auto w-full mt-8">
              <CustomButton
                id="btn-continue-role-selection"
                variant="neon"
                size="lg"
                className="w-full justify-between rounded-xl py-3.5"
                disabled={!selected}
                onClick={handleContinue}
              >
                <span>CHOOSE THIS MODE</span>
                <ChevronRight className="w-5 h-5" />
              </CustomButton>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="role-confirmation-screen"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full my-6"
          >
            <div className="text-center mb-8">
              <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-4">
                <UserCheck className="w-10 h-10 text-primary animate-pulse" />
              </div>
              <h2 className="text-sm font-mono text-primary font-bold tracking-widest uppercase mb-1">
                EXCELLENT CHOICE
              </h2>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                You selected {selectedRoleDetails?.title}
              </h1>
            </div>

            <GlassCard className="border border-outline/50 bg-surface/40 p-6 rounded-2xl mb-8">
              <div className="flex items-start gap-3 mb-4">
                <HelpCircle className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                <div className="text-left">
                  <h4 className="text-xs font-bold font-mono text-text-dim uppercase tracking-wider">What does this mean?</h4>
                  <p className="text-xs text-text-main leading-relaxed mt-1">
                    {selectedRoleDetails?.explanation}
                  </p>
                </div>
              </div>
              
              <div className="p-3.5 bg-white/5 rounded-xl border border-outline/20">
                <p className="text-[11px] text-text-dim leading-relaxed text-left">
                  🙋‍♀️ <strong>Need to change?</strong> No problem! You can go back to swap modes, or adjust your profile setup in the app settings later.
                </p>
              </div>
            </GlassCard>

            <div className="flex flex-col gap-3">
              <CustomButton
                id="btn-confirm-role-continue"
                variant="neon"
                size="lg"
                className="w-full justify-between rounded-xl py-4"
                onClick={handleConfirmRole}
              >
                <span>YES, CONTINUE TO ACCOUNT</span>
                <ArrowRight className="w-5 h-5 animate-bounce" />
              </CustomButton>

              <button
                id="btn-role-change"
                onClick={() => setShowConfirmation(false)}
                className="py-3 text-xs text-text-dim hover:text-text-main font-semibold tracking-wide transition-colors uppercase"
              >
                Change Selected Mode
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom status - simple, no tech jargon */}
      <div className="relative z-10 text-center text-[10px] text-text-dim">
        <span>Already have an account?{' '}</span>
        <button
          id="btn-goto-login-direct"
          onClick={() => setScreen('login')}
          className="text-primary hover:text-primary/80 font-bold underline cursor-pointer"
        >
          Sign In Here
        </button>
      </div>

    </div>
  );
};
