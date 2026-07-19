import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, UserRole } from '../../types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  error: string | null;
  currentScreen: 'splash' | 'welcome' | 'language' | 'onboarding' | 'roleSelection' | 'roleConfirmation' | 'login' | 'register' | 'dashboard';
  tempSelectedRole: UserRole | null;
  setScreen: (screen: 'splash' | 'welcome' | 'language' | 'onboarding' | 'roleSelection' | 'roleConfirmation' | 'login' | 'register' | 'dashboard') => void;
  setTempSelectedRole: (role: UserRole | null) => void;
  signUp: (email: string, password: string, profileData: Omit<UserProfile, 'uid' | 'createdAt' | 'email'>) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  setErrorMsg: (msg: string) => void;
  bypassToDemo: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentScreen, setScreenState] = useState<'splash' | 'welcome' | 'language' | 'onboarding' | 'roleSelection' | 'roleConfirmation' | 'login' | 'register' | 'dashboard'>('splash');
  const [tempSelectedRole, setTempSelectedRole] = useState<UserRole | null>(null);

  // Clear or set navigation screen
  const setScreen = (screen: 'splash' | 'welcome' | 'language' | 'onboarding' | 'roleSelection' | 'roleConfirmation' | 'login' | 'register' | 'dashboard') => {
    setScreenState(screen);
  };

  const clearError = () => setError(null);
  const setErrorMsg = (msg: string) => setError(msg);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          // Fetch user profile from Firestore
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            setUserProfile(data);
            setScreenState('dashboard');
          } else {
            // Profile not created yet or missing
            setError('User profile not found. Please register.');
            setScreenState('roleSelection');
          }
        } catch (err: any) {
          console.error("Error loading user profile:", err);
          setError(err.message || "Failed to load user profile");
          setScreenState('login');
        }
      } else {
        setUserProfile(null);
        // If not logged in, go to login (or onboarding initially handled in App.tsx)
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Sign Up
  const signUp = async (
    email: string, 
    password: string, 
    profileData: Omit<UserProfile, 'uid' | 'createdAt' | 'email'>
  ) => {
    setLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const newProfile: UserProfile = {
        uid: user.uid,
        email,
        ...profileData,
        createdAt: new Date().toISOString()
      };

      // Save user to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        ...newProfile,
        timestamp: serverTimestamp()
      });

      setUserProfile(newProfile);
      setScreenState('dashboard');
    } catch (err: any) {
      console.error("Sign up error:", err);
      let errMsg = err.message || "Registration failed";
      if (err.code === 'auth/operation-not-allowed' || errMsg.includes('operation-not-allowed')) {
        errMsg = "Email/Password authentication is not enabled in Firebase Console. Please go to your Firebase Console, navigate to 'Authentication' > 'Sign-in method', and enable 'Email/Password'. Alternatively, click 'TEST-NODE QUICK INGRESS' or 'Offline Demo Sandbox' to bypass securely.";
      }
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Login
  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Load profile
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setUserProfile(data);
        setScreenState('dashboard');
      } else {
        throw new Error("User profile not found in database.");
      }
    } catch (err: any) {
      console.error("Login error:", err);
      let errMsg = err.message || "Authentication failed";
      if (err.code === 'auth/operation-not-allowed' || errMsg.includes('operation-not-allowed')) {
        errMsg = "Email/Password authentication is not enabled in Firebase Console. Please go to your Firebase Console, navigate to 'Authentication' > 'Sign-in method', and enable 'Email/Password'. Alternatively, click 'TEST-NODE QUICK INGRESS' or 'Offline Demo Sandbox' to bypass securely.";
      }
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUserProfile(null);
      setTempSelectedRole(null);
      setScreenState('login');
    } catch (err: any) {
      console.error("Logout error:", err);
      setError(err.message || "Sign out failed");
    } finally {
      setLoading(false);
    }
  };

  const bypassToDemo = (role: UserRole) => {
    setLoading(true);
    setError(null);
    const mockUid = `demo_${role}_uid`;
    const mockProfile: UserProfile = {
      uid: mockUid,
      email: `${role}@rakshika.ai`,
      fullName: role === 'admin' ? 'Root Administrator (Demo Mode)' : role === 'guardian' ? 'Trusted Guardian Node' : 'Jane Doe (Demo)',
      dob: '1998-05-20',
      gender: 'female',
      profession: role === 'admin' ? 'Security Architect' : role === 'guardian' ? 'Corporate Manager' : 'Research Scholar',
      phone: '+919876543210',
      role: role,
      createdAt: new Date().toISOString()
    };
    setCurrentUser({
      uid: mockUid,
      email: `${role}@rakshika.ai`,
      emailVerified: true,
      isAnonymous: false,
      metadata: {},
      providerData: [],
      refreshToken: '',
      tenantId: null,
      delete: async () => {},
      getIdToken: async () => 'demo-token',
      getIdTokenResult: async () => ({ token: 'demo-token', authTime: '', expirationTime: '', signInProvider: '', claims: {} }),
      reload: async () => {},
      toJSON: () => ({})
    } as any);
    setUserProfile(mockProfile);
    setScreenState('dashboard');
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        error,
        currentScreen,
        tempSelectedRole,
        setScreen,
        setTempSelectedRole,
        signUp,
        login,
        logout,
        clearError,
        setErrorMsg,
        bypassToDemo
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
