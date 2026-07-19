import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, ShieldAlert, Loader2 } from 'lucide-react';

// ==========================================
// GLASS CARD
// ==========================================
interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  glowColor?: 'purple' | 'emerald' | 'amber' | 'rose' | 'none';
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  id,
  glowColor = 'purple',
  onClick
}) => {
  const glowStyles = {
    purple: 'shadow-[0_0_20px_rgba(192,132,252,0.12)] border-secondary/20 hover:border-secondary/35',
    emerald: 'shadow-[0_0_20px_rgba(165,243,252,0.12)] border-primary/20 hover:border-primary/35',
    amber: 'shadow-[0_0_20px_rgba(244,114,182,0.12)] border-accent/20 hover:border-accent/35',
    rose: 'shadow-[0_0_20px_rgba(244,114,182,0.12)] border-accent/20 hover:border-accent/35',
    none: 'border-outline hover:border-outline/80'
  };

  return (
    <motion.div
      id={id}
      whileHover={onClick ? { scale: 1.02, y: -2 } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      className={`
        relative backdrop-blur-xl bg-surface/80 border rounded-3xl p-6 overflow-hidden transition-all duration-300
        ${onClick ? 'cursor-pointer' : ''}
        ${glowStyles[glowColor]}
        ${className}
      `}
    >
      {/* Dynamic glowing mesh in corner */}
      {glowColor !== 'none' && (
        <div className={`
          absolute -right-20 -top-20 w-40 h-40 rounded-full blur-[60px] opacity-20 pointer-events-none transition-all duration-500
          ${glowColor === 'purple' ? 'bg-secondary' : ''}
          ${glowColor === 'emerald' ? 'bg-primary' : ''}
          ${glowColor === 'amber' ? 'bg-accent' : ''}
          ${glowColor === 'rose' ? 'bg-accent' : ''}
        `} />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};

// ==========================================
// CUSTOM BUTTON
// ==========================================
interface CustomButtonProps {
  children: React.ReactNode;
  id?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'neon' | 'glass' | 'destructive' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  children,
  id,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  icon
}) => {
  const baseStyle = "relative flex items-center justify-center font-semibold rounded-2xl overflow-hidden transition-all duration-300 select-none active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
  
  const variants = {
    primary: "bg-primary text-bg hover:opacity-90 shadow-md shadow-primary/20",
    secondary: "bg-surface text-text-main hover:bg-surface/80 border border-outline",
    neon: "bg-gradient-to-r from-primary via-secondary to-accent text-bg hover:opacity-95 shadow-[0_0_20px_rgba(165,243,252,0.35)]",
    glass: "backdrop-blur-md bg-white/5 text-text-main hover:bg-white/10 border border-outline",
    destructive: "bg-accent text-bg hover:opacity-90 shadow-md shadow-accent/20",
    outline: "bg-transparent text-text-dim hover:text-white border border-outline hover:border-white/20"
  };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
    xl: "px-10 py-5 text-lg rounded-3xl"
  };

  return (
    <motion.button
      id={id}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loader"
            initial={{ opacity: 0, rotate: 0 }}
            animate={{ opacity: 1, rotate: 360 }}
            exit={{ opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="mr-2"
          >
            <Loader2 className="w-5 h-5" />
          </motion.div>
        ) : icon ? (
          <span className="mr-2">{icon}</span>
        ) : null}
      </AnimatePresence>
      <span>{children}</span>
    </motion.button>
  );
};

// ==========================================
// CUSTOM INPUT
// ==========================================
interface CustomInputProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  id: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  options?: { value: string; label: string }[]; // For Select dropdown
}

export const CustomInput: React.FC<CustomInputProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  id,
  placeholder,
  error,
  required = false,
  disabled = false,
  icon,
  options
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const inputClasses = `
    w-full px-4 py-3.5 bg-white/[0.03] border rounded-2xl text-white placeholder-slate-500
    focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary
    transition-all duration-300 backdrop-blur-md
    ${icon ? 'pl-11' : ''}
    ${isPassword ? 'pr-11' : ''}
    ${error ? 'border-accent ring-2 ring-accent/20' : 'border-outline hover:border-outline/80'}
    disabled:opacity-50 disabled:pointer-events-none
  `;

  return (
    <div className="w-full text-left mb-4">
      <label htmlFor={id} className="block text-xs font-semibold text-text-dim mb-1.5 ml-1">
        {label} {required && <span className="text-primary">*</span>}
      </label>
      
      <div className="relative flex items-center">
        {icon && (
          <div className="absolute left-4 text-slate-400 pointer-events-none">
            {icon}
          </div>
        )}

        {options ? (
          <select
            id={id}
            name={name}
            value={value}
            onChange={onChange}
            disabled={disabled}
            className={`${inputClasses} appearance-none cursor-pointer`}
          >
            {placeholder && <option value="" disabled>{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-slate-950 text-white">
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            name={name}
            type={inputType}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            className={inputClasses}
          />
        )}

        {isPassword && !options && (
          <button
            type="button"
            id={`${id}-toggle-visibility`}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 text-slate-400 hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}

        {options && (
          <div className="absolute right-4 pointer-events-none text-slate-400">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
            </svg>
          </div>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-rose-500 text-xs mt-1.5 ml-1 flex items-center gap-1"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// PAGE WRAPPER / TRANSITION
// ==========================================
interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export const PageWrapper: React.FC<PageWrapperProps> = ({
  children,
  className = '',
  id
}) => {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`w-full max-w-md mx-auto ${className}`}
    >
      {children}
    </motion.div>
  );
};

// ==========================================
// RAKSHIKA LOADER
// ==========================================
export const RakshikaLoader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative w-16 h-16">
        {/* Pulsing ring */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-primary/20 blur-md"
        />
        {/* Cyber shield ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="absolute inset-0 rounded-full border-2 border-t-primary border-r-secondary border-b-transparent border-l-transparent"
        />
        {/* Core pulse */}
        <div className="absolute inset-3 rounded-full bg-surface border border-outline flex items-center justify-center">
          <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
      </div>
      <p className="text-xs font-mono tracking-widest text-primary animate-pulse">
        SECURING PROTOCOLS...
      </p>
    </div>
  );
};
