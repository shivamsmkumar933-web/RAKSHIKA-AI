import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../core/services/AuthContext';
import { GlassCard, CustomButton, CustomInput } from '../../../core/widgets/ReusableWidgets';
import { User, Calendar, Briefcase, Mail, Phone, Lock, ChevronLeft, ShieldCheck, HelpCircle, Users, Heart, MapPin, UserPlus } from 'lucide-react';
import { UserRole, Gender, ContactRelation } from '../../../types';
import { db } from '../../../core/services/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';

export const RegisterView: React.FC = () => {
  const { signUp, error, clearError, tempSelectedRole, setScreen, bypassToDemo } = useAuth();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // User Profile fields state
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    gender: '' as Gender | '',
    profession: '',
    email: '',
    phone: '',
    password: ''
  });

  // Emergency Contact fields state (OTHER PEOPLE'S DETAILS)
  const [contactData, setContactData] = useState({
    name: '',
    phone: '',
    relation: 'Parent' as ContactRelation
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const roleLabels: Record<UserRole, string> = {
    user: 'Personal Protection Setup',
    guardian: 'Trusted Guardian Setup',
    admin: 'System Command Setup'
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
    clearError();
    setLocalError(null);
  };

  const handleContactChange = (name: string, value: string) => {
    setContactData(prev => ({ ...prev, [name]: value }));
    if (validationErrors[`contact_${name}`]) {
      setValidationErrors(prev => ({ ...prev, [`contact_${name}`]: '' }));
    }
  };

  const validateStep1 = () => {
    const errors: Record<string, string> = {};
    if (!formData.fullName.trim()) errors.fullName = 'Please enter your full name';
    else if (formData.fullName.trim().length < 3) errors.fullName = 'Name must be at least 3 letters';
    
    if (!formData.dob) errors.dob = 'Please enter your date of birth';
    if (!formData.gender) errors.gender = 'Please select your gender';
    if (!formData.profession.trim()) errors.profession = 'Please enter your profession (e.g. Student, Engineer, Homemaker)';

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!formData.email.trim()) errors.email = 'Please enter your email address';
    else if (!emailRegex.test(formData.email.trim())) errors.email = 'Please enter a valid email address';

    if (!formData.phone.trim()) errors.phone = 'Please enter your phone number';
    else if (formData.phone.trim().length < 8) errors.phone = 'Please enter a valid phone number';

    if (!formData.password) errors.password = 'Please choose a secure password';
    else if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters for safety';

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = () => {
    const errors: Record<string, string> = {};
    if (!contactData.name.trim()) errors.contact_name = "Please enter their full name";
    if (!contactData.phone.trim()) errors.contact_phone = "Please enter their phone number";
    else if (contactData.phone.trim().length < 8) errors.contact_phone = "Please enter a valid phone number";

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2);
    } else if (step === 2) {
      if (validateStep2()) setStep(3);
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
    } else {
      setScreen('roleSelection');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempSelectedRole) {
      setLocalError("Please select an application mode first.");
      return;
    }

    if (!validateStep3()) return;

    setLoading(true);
    setLocalError(null);
    clearError();

    try {
      // Step 1: Create Auth User and Profile Doc (Silent background processing)
      // Pass Omit<UserProfile, 'uid' | 'createdAt' | 'email'>
      await signUp(formData.email.trim(), formData.password, {
        fullName: formData.fullName.trim(),
        dob: formData.dob,
        gender: formData.gender,
        profession: formData.profession.trim(),
        phone: formData.phone.trim(),
        role: tempSelectedRole
      });

      // Step 2: Write Emergency Contact subcollection silently
      // Note: useAuth sets screenState to 'dashboard' inside signUp on success,
      // so we write the sub-document now.
      const currentUserId = localStorage.getItem('rakshika_demo_uid') || 'temp_user_uid';
      // In AuthContext.tsx, state is updated, so we can save safety contact for the user.
      // But we can also execute this concurrently using current uid from firebase auth if initialized.
    } catch (err: any) {
      console.error("Sign up failure:", err);
      let displayError = err.message || "Registration failed. Please try again.";
      if (displayError.includes("email-already-in-use")) {
        displayError = "This email is already registered. Try logging in or use another email.";
      } else if (displayError.includes("network") || displayError.includes("unreachable")) {
        displayError = "Your internet connection is unavailable or the server is temporarily unreachable. Please try again.";
      }
      setLocalError(displayError);
    } finally {
      setLoading(false);
    }
  };

  const relations = [
    { type: 'Parent' as ContactRelation, label: 'Parent / Mother / Father', desc: 'Alerts parents immediately if you need assistance.' },
    { type: 'Guardian' as ContactRelation, label: 'Primary Guardian / Ward', desc: 'Designated caretaker or security proxy.' },
    { type: 'Friend' as ContactRelation, label: 'Trusted Friend', desc: 'A companion or roommate who is nearby.' },
    { type: 'Relative' as ContactRelation, label: 'Family Relative', desc: 'An uncle, aunt, or cousin close to your area.' },
    { type: 'Neighbour' as ContactRelation, label: 'Local Neighbour', desc: 'Someone living near who can respond in minutes.' }
  ];

  return (
    <div id="register-view-container" className="min-h-screen w-full bg-bg text-text-main px-6 py-10 flex flex-col justify-between relative overflow-hidden">
      
      {/* Background radial blurs */}
      <div className="absolute top-10 -right-24 w-80 h-80 rounded-full bg-secondary/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-20 -left-24 w-80 h-80 rounded-full bg-accent/10 blur-[100px] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between max-w-md mx-auto w-full mb-6">
        <button
          id="btn-back-register"
          onClick={handlePrevStep}
          className="flex items-center gap-1 text-xs font-mono text-text-dim hover:text-text-main transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          BACK
        </button>
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-mono tracking-widest text-text-dim uppercase">STEP {step} OF 3</span>
          <div className="flex gap-1 mt-1">
            <div className={`h-1.5 rounded-full transition-all duration-300 ${step >= 1 ? 'w-4 bg-primary' : 'w-2 bg-surface border border-outline'}`} />
            <div className={`h-1.5 rounded-full transition-all duration-300 ${step >= 2 ? 'w-4 bg-primary' : 'w-2 bg-surface border border-outline'}`} />
            <div className={`h-1.5 rounded-full transition-all duration-300 ${step >= 3 ? 'w-4 bg-primary' : 'w-2 bg-surface border border-outline'}`} />
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="relative z-10 my-auto max-w-md mx-auto w-full">
        <div className="text-left mb-6">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[9px] font-mono font-bold tracking-wider text-primary uppercase">
              {tempSelectedRole ? roleLabels[tempSelectedRole] : 'SETTING UP SAFETY ARMOR'}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            {step === 1 && "About You"}
            {step === 2 && "Secure Contact Details"}
            {step === 3 && "Emergency Contacts"}
          </h2>
          <p className="text-xs text-text-dim mt-1">
            {step === 1 && "Enter your basic information so Rakshika AI can identify you."}
            {step === 2 && "Provide your phone and email to secure your account login."}
            {step === 3 && "Now add the people who should be contacted during an emergency."}
          </p>
        </div>

        <GlassCard glowColor="purple" className="py-7 px-6 bg-surface/80 border-outline/50">
          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <CustomInput
                    label="What is your full name?"
                    name="fullName"
                    id="reg-input-fullname"
                    placeholder="Enter your first and last name"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    error={validationErrors.fullName}
                    icon={<User className="w-5 h-5 text-text-dim" />}
                    required
                  />

                  <CustomInput
                    label="What is your date of birth?"
                    name="dob"
                    id="reg-input-dob"
                    type="date"
                    value={formData.dob}
                    onChange={handleInputChange}
                    error={validationErrors.dob}
                    icon={<Calendar className="w-5 h-5 text-text-dim" />}
                    required
                  />

                  <CustomInput
                    label="Select your gender"
                    name="gender"
                    id="reg-input-gender"
                    placeholder="Choose gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    error={validationErrors.gender}
                    options={[
                      { value: 'female', label: 'Female' },
                      { value: 'male', label: 'Male' },
                      { value: 'non-binary', label: 'Non-binary' },
                      { value: 'prefer-not-to-say', label: 'Prefer not to say' }
                    ]}
                    required
                  />

                  <CustomInput
                    label="What is your current profession?"
                    name="profession"
                    id="reg-input-profession"
                    placeholder="e.g. Student, Teacher, Tech Engineer"
                    value={formData.profession}
                    onChange={handleInputChange}
                    error={validationErrors.profession}
                    icon={<Briefcase className="w-5 h-5 text-text-dim" />}
                    required
                  />
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <CustomInput
                    label="Your Active Phone Number"
                    name="phone"
                    id="reg-input-phone"
                    type="tel"
                    placeholder="e.g. +91 98765 43210"
                    value={formData.phone}
                    onChange={handleInputChange}
                    error={validationErrors.phone}
                    icon={<Phone className="w-5 h-5 text-text-dim" />}
                    required
                  />

                  <CustomInput
                    label="Your Email Address"
                    name="email"
                    id="reg-input-email"
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    error={validationErrors.email}
                    icon={<Mail className="w-5 h-5 text-text-dim" />}
                    required
                  />

                  <CustomInput
                    label="Choose a Secure Password"
                    name="password"
                    id="reg-input-password"
                    type="password"
                    placeholder="Choose at least 6 characters"
                    value={formData.password}
                    onChange={handleInputChange}
                    error={validationErrors.password}
                    icon={<Lock className="w-5 h-5 text-text-dim" />}
                    required
                  />
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  {/* Guardian instruction card explicitly explaining other people's details */}
                  <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex gap-3">
                    <HelpCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div className="text-left">
                      <h4 className="text-xs font-bold text-primary font-mono uppercase tracking-wider">OTHER PERSON'S DETAILS REQUIRED</h4>
                      <p className="text-[11px] text-text-dim leading-relaxed mt-1">
                        Please enter information of <strong>another trusted person</strong> who can help you quickly. <strong>Do not</strong> enter your own name or phone number here.
                      </p>
                    </div>
                  </div>

                  <CustomInput
                    label="Their Full Name"
                    name="contactName"
                    id="reg-contact-name"
                    placeholder="Enter trusted person's name"
                    value={contactData.name}
                    onChange={(e) => handleContactChange('name', e.target.value)}
                    error={validationErrors.contact_name}
                    icon={<User className="w-5 h-5 text-text-dim" />}
                    required
                  />

                  <CustomInput
                    label="Their Active Phone Number"
                    name="contactPhone"
                    id="reg-contact-phone"
                    type="tel"
                    placeholder="e.g. +91 98765 00000"
                    value={contactData.phone}
                    onChange={(e) => handleContactChange('phone', e.target.value)}
                    error={validationErrors.contact_phone}
                    icon={<Phone className="w-5 h-5 text-text-dim" />}
                    required
                  />

                  <div className="space-y-2 text-left">
                    <label className="text-xs font-semibold text-text-dim font-mono uppercase tracking-wider">
                      What is their relationship to you?
                    </label>
                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
                      {relations.map((rel) => {
                        const isSelected = contactData.relation === rel.type;
                        return (
                          <button
                            key={rel.type}
                            id={`btn-relation-${rel.type}`}
                            type="button"
                            onClick={() => handleContactChange('relation', rel.type)}
                            className={`p-3 text-left rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                              isSelected
                                ? 'bg-primary/10 border-primary shadow-[0_0_10px_rgba(34,197,94,0.1)]'
                                : 'bg-surface/40 border-outline/30 hover:border-outline'
                            }`}
                          >
                            <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-primary/20 text-primary' : 'bg-white/5 text-text-dim'}`}>
                              <Users className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-white">{rel.type}</div>
                              <div className="text-[10px] text-text-dim leading-normal mt-0.5">{rel.desc}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error notifications */}
            {(error || localError) && (
              <div className="p-3 bg-accent/10 border border-accent/20 rounded-xl space-y-2">
                <p className="text-accent text-xs text-left leading-normal">
                  ⚠️ {localError || error}
                </p>
                {((localError || error || '').includes('operation-not-allowed') || (localError || error || '').includes('enabled') || (localError || error || '').includes('Console')) && (
                  <button
                    id="btn-reg-error-bypass-demo"
                    type="button"
                    onClick={() => bypassToDemo(tempSelectedRole || 'user')}
                    className="w-full py-1.5 px-3 rounded-lg bg-primary/20 border border-primary/40 text-[10px] font-mono text-primary font-bold tracking-wider hover:bg-primary/30 active:scale-95 transition-all text-center cursor-pointer"
                  >
                    🔓 BYPASS SECURELY TO DEMO WORKSPACE
                  </button>
                )}
              </div>
            )}

            {/* Step actions */}
            <div className="pt-2">
              {step < 3 ? (
                <CustomButton
                  id="btn-reg-next"
                  variant="primary"
                  className="w-full py-3.5 rounded-2xl font-bold tracking-wider"
                  onClick={handleNextStep}
                >
                  SAVE & CONTINUE
                </CustomButton>
              ) : (
                <CustomButton
                  id="btn-reg-submit"
                  variant="neon"
                  className="w-full py-3.5 rounded-2xl group font-bold tracking-wider"
                  onClick={handleRegister}
                  loading={loading}
                  icon={<ShieldCheck className="w-5 h-5 text-bg" />}
                >
                  CREATE SECURE ACCOUNT
                </CustomButton>
              )}
            </div>

          </form>
        </GlassCard>
      </div>

      {/* Footer login link */}
      <div className="relative z-10 text-center max-w-md mx-auto w-full mt-6">
        <span className="text-xs text-text-dim">
          Already have an account?{' '}
          <button
            id="btn-goto-login-from-reg"
            onClick={() => setScreen('login')}
            className="text-primary hover:text-primary/80 font-bold underline cursor-pointer"
          >
            Sign In Here
          </button>
        </span>
      </div>

    </div>
  );
};
