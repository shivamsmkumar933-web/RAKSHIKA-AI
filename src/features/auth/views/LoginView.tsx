import React, { useState } from 'react';
import { useAuth } from '../../../core/services/AuthContext';
import { GlassCard, CustomButton, CustomInput } from '../../../core/widgets/ReusableWidgets';
import { Mail, Lock, KeyRound, Sparkles, HelpCircle } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login, error, clearError, setScreen, bypassToDemo } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setLocalError("Please enter both your email address and password.");
      return;
    }

    setLoading(true);
    setLocalError(null);
    clearError();

    try {
      await login(email.trim(), password);
    } catch (err: any) {
      console.error("Login failed:", err);
      // Simplify technical error messages
      let displayError = err.message || "Something went wrong. Please check your credentials.";
      if (displayError.includes("auth/invalid-credential") || displayError.includes("invalid-credential")) {
        displayError = "The email or password you entered is incorrect. Please try again.";
      } else if (displayError.includes("network") || displayError.includes("temporarily unreachable")) {
        displayError = "Your internet connection is unavailable or the server is temporarily unreachable. Please try again.";
      }
      setLocalError(displayError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-view-container" className="min-h-screen w-full bg-bg text-text-main px-6 py-12 flex flex-col justify-between relative overflow-hidden">
      
      {/* Background ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-secondary/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-accent/10 blur-[100px] pointer-events-none" />

      {/* Back button to go back to mode selection */}
      <div className="relative z-10 max-w-md w-full mx-auto">
        <button
          id="btn-login-back-to-mode"
          onClick={() => setScreen('roleSelection')}
          className="text-xs font-mono text-text-dim hover:text-text-main transition-colors uppercase tracking-wider flex items-center gap-1"
        >
          ← Change Mode
        </button>
      </div>

      {/* Header / Friendly Greeting */}
      <div className="relative z-10 flex flex-col items-center text-center mt-4">
        <div className="w-14 h-14 rounded-2xl bg-surface border border-outline/80 flex items-center justify-center shadow-md mb-4">
          <KeyRound className="w-7 h-7 text-primary" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">
          Welcome Back
        </h1>
        <p className="text-xs text-text-dim max-w-xs leading-relaxed">
          Log in securely to access your safety dashboard, contacts, and real-time support.
        </p>
      </div>

      {/* Login Card */}
      <div className="relative z-10 my-6 max-w-md w-full mx-auto">
        <GlassCard glowColor="purple" className="py-8 px-6 border-outline/50 bg-surface/80">
          <form onSubmit={handleLogin} className="space-y-4">
            
            <CustomInput
              label="Your Email Address"
              name="email"
              id="login-input-email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); clearError(); setLocalError(null); }}
              icon={<Mail className="w-5 h-5 text-text-dim" />}
              required
            />

            <div className="relative">
              <CustomInput
                label="Your Password"
                name="password"
                id="login-input-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearError(); setLocalError(null); }}
                icon={<Lock className="w-5 h-5 text-text-dim" />}
                required
              />
            </div>

            {/* Error indicators */}
            {(error || localError) && (
              <div className="p-3 bg-accent/10 border border-accent/20 rounded-xl space-y-2">
                <p className="text-accent text-xs text-left leading-normal">
                  ⚠️ {localError || error}
                </p>
                {((localError || error || '').includes('operation-not-allowed') || (localError || error || '').includes('enabled') || (localError || error || '').includes('Firebase Console') || (localError || error || '').includes('bypass')) && (
                  <button
                    id="btn-error-bypass-demo"
                    type="button"
                    onClick={() => bypassToDemo('user')}
                    className="w-full py-1.5 px-3 rounded-lg bg-primary/20 border border-primary/40 text-[10px] font-mono text-primary font-bold tracking-wider hover:bg-primary/30 active:scale-95 transition-all text-center cursor-pointer"
                  >
                    🔓 BYPASS SECURELY TO DEMO WORKSPACE
                  </button>
                )}
              </div>
            )}

            <div className="pt-2">
              <CustomButton
                id="btn-login-submit"
                variant="neon"
                type="submit"
                className="w-full py-3.5 rounded-2xl font-bold tracking-wider"
                loading={loading}
              >
                SIGN IN SECURELY
              </CustomButton>
            </div>

          </form>

          {/* Quick Demo Practice Sandbox */}
          <div className="mt-6 pt-6 border-t border-outline/30">
            <div className="flex items-center gap-1.5 justify-center mb-3">
              <Sparkles className="w-4 h-4 text-secondary" />
              <p className="text-[10px] font-mono tracking-wider text-text-dim uppercase text-center">
                PRACTICE DEMO SANDBOX (NO EMAIL REQUIRED)
              </p>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <button
                id="btn-demo-user"
                type="button"
                onClick={() => bypassToDemo('user')}
                className="px-2 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 text-[10px] font-mono text-primary font-bold tracking-wider transition-all hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center gap-1"
              >
                <span>USER</span>
              </button>
              <button
                id="btn-demo-guardian"
                type="button"
                onClick={() => bypassToDemo('guardian')}
                className="px-2 py-2 rounded-xl bg-secondary/10 hover:bg-secondary/20 border border-secondary/20 text-[10px] font-mono text-secondary font-bold tracking-wider transition-all hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center gap-1"
              >
                <span>GUARDIAN</span>
              </button>
              <button
                id="btn-demo-admin"
                type="button"
                onClick={() => bypassToDemo('admin')}
                className="px-2 py-2 rounded-xl bg-accent/10 hover:bg-accent/20 border border-accent/20 text-[10px] font-mono text-accent font-bold tracking-wider transition-all hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center gap-1"
              >
                <span>ADMIN</span>
              </button>
            </div>
            
            <p className="text-[9px] text-text-dim text-center mt-3 leading-normal flex items-start gap-1 justify-center max-w-xs mx-auto">
              <HelpCircle className="w-3.5 h-3.5 text-text-dim flex-shrink-0 mt-0.5" />
              <span>Tap any mode above to preview the app instantly. Highly recommended for a quick test run!</span>
            </p>
          </div>

        </GlassCard>
      </div>

      {/* Footer redirection */}
      <div className="relative z-10 text-center max-w-md w-full mx-auto mt-2">
        <span className="text-xs text-text-dim">
          First time here?{' '}
          <button
            id="btn-register-redirect"
            onClick={() => setScreen('register')}
            className="text-primary hover:text-primary/80 font-bold underline cursor-pointer"
          >
            Create Your Account
          </button>
        </span>
      </div>

    </div>
  );
};
