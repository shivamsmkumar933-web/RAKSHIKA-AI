export type UserRole = 'user' | 'guardian' | 'admin';

export type Gender = 'female' | 'male' | 'non-binary' | 'prefer-not-to-say';

export type AIPreference = 'friendly' | 'professional' | 'assertive' | 'empathetic';

export interface UserProfile {
  uid: string;
  fullName: string;
  dob: string;
  gender: string;
  profession: string;
  email: string;
  phone: string;
  instagram?: string;
  snapchat?: string;
  aiPreference?: string;
  role: UserRole;
  createdAt: string;
}

export interface OnboardingSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  iconName: string;
  gradient: string;
}

export type ContactRelation = 'Parent' | 'Guardian' | 'Friend' | 'College' | 'School' | 'Relative';

export interface SafetyContact {
  id: string;
  name: string;
  phone: string;
  relation: ContactRelation;
  contactPerson?: string; // Optional (e.g. for School/College principal/dean/warden)
  userId: string;
  createdAt: string;
}

