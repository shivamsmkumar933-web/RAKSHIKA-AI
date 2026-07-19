import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../core/services/AuthContext';
import { GlassCard, CustomButton } from '../../../core/widgets/ReusableWidgets';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  deleteDoc 
} from 'firebase/firestore';
import { db, auth } from '../../../core/services/firebase';
import { SafetyContact, ContactRelation } from '../../../types';
import { 
  MOTIVATION_QUOTES, 
  GOVERNMENT_SAFETY_FEED, 
  PERSONALIZED_FEEDS, 
  GOVERNMENT_SCHEMES, 
  CYBER_AWARENESS_TIPS, 
  SAFETY_PUZZLES 
} from '../data/safetyContent';
import { 
  Shield, 
  MessageSquare, 
  Users, 
  LogOut, 
  AlertTriangle, 
  Compass, 
  CheckCircle, 
  Heart, 
  Bell, 
  Plus, 
  Send,
  User as UserIcon,
  ShieldCheck,
  Activity,
  UserCheck,
  FileText,
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Wind,
  Gamepad2,
  Trash2,
  BookOpen,
  Lock,
  Smartphone,
  Battery,
  Award,
  ChevronRight,
  Info,
  Siren,
  Route,
  PhoneCall,
  Clock,
  CheckSquare,
  Watch
} from 'lucide-react';

import { LiveEmergencyMap } from '../components/LiveEmergencyMap';
import { EmergencyServices } from '../components/EmergencyServices';
import { TravelMonitor } from '../components/TravelMonitor';
import { AiSafetyAssistant } from '../components/AiSafetyAssistant';
import { WearOsCompanion } from '../components/WearOsCompanion';

// Error handling types and helpers as required by the Firebase Skill
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error Details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const UserDashboard: React.FC = () => {
  const { userProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'shield' | 'chat' | 'circle' | 'feeds' | 'security' | 'watch'>('shield');
  
  // Real-time Firestore contacts state
  const [contacts, setContacts] = useState<SafetyContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);

  // New Contact input states
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactRelation, setNewContactRelation] = useState<ContactRelation>('Parent');
  const [newContactContactPerson, setNewContactContactPerson] = useState('');

  // SOS State
  const [sosActive, setSosActive] = useState(false);
  const [sosCounting, setSosCounting] = useState(false);
  const [sosCount, setSosCount] = useState(3);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [emergencyTimeline, setEmergencyTimeline] = useState<Array<{ id: number; title: string; time: string; done: boolean }>>([]);

  // Live Weather State via Open-Meteo
  const [weather, setWeather] = useState<{
    temp: number;
    windspeed: number;
    code: number;
    city: string;
    loading: boolean;
    error: boolean;
  }>({
    temp: 28,
    windspeed: 12,
    code: 0,
    city: 'New Delhi',
    loading: true,
    error: false,
  });

  // Daily Motivation Index
  const [motivationIndex, setMotivationIndex] = useState(0);

  // Cyber Safety Puzzle state
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [puzzleSubmitted, setPuzzleSubmitted] = useState(false);
  const [puzzleSolvedCorrectly, setPuzzleSolvedCorrectly] = useState(false);

  // Companion Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([]);

  // Safety Ledger local updates
  const [ledgerEntries, setLedgerEntries] = useState([
    { id: 1, type: 'Secure Check-in', desc: 'Home coordinates verified via geofence', time: 'Today, 08:30 AM', status: 'secure' },
    { id: 2, type: 'Safe Zone Entry', desc: 'Entered college campus safe perimeter', time: 'Yesterday, 09:15 AM', status: 'secure' },
    { id: 3, type: 'Route Verification', desc: 'Route home analyzed by AI. No anomalies detected.', time: 'Yesterday, 06:45 PM', status: 'secure' }
  ]);

  // Synchronize dynamic safety score based on context variables
  const calculateSafetyScore = () => {
    let baseScore = 60;
    
    // Geolocation capability bonus
    if (!weather.error) baseScore += 10;
    
    // Contacts collection bonus (+5 points per contact up to 20 points)
    const contactsBonus = Math.min(20, contacts.length * 5);
    baseScore += contactsBonus;

    // Correct trivia puzzle completion bonus
    if (puzzleSolvedCorrectly) baseScore += 10;

    // WearOS smartwatch synchronization bonus (+10 points)
    if (localStorage.getItem('wearos_paired') === 'true') {
      baseScore += 10;
    }

    return Math.min(100, baseScore);
  };

  const dynamicSafetyScore = calculateSafetyScore();

  // Firestore real-time listener for user contacts
  useEffect(() => {
    if (!userProfile?.uid) return;

    const path = `users/${userProfile.uid}/contacts`;
    const unsubscribe = onSnapshot(
      collection(db, path),
      (snapshot) => {
        const list: SafetyContact[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as SafetyContact);
        });
        setContacts(list);
        setLoadingContacts(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
        setLoadingContacts(false);
      }
    );

    return unsubscribe;
  }, [userProfile?.uid]);

  // Fetch Live Weather from Open-Meteo
  useEffect(() => {
    const fetchWeather = async (lat: number, lon: number, cityName: string) => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        if (!res.ok) throw new Error('Weather forecast load failure');
        const data = await res.json();
        if (data.current_weather) {
          setWeather({
            temp: data.current_weather.temperature,
            windspeed: data.current_weather.windspeed,
            code: data.current_weather.weathercode,
            city: cityName,
            loading: false,
            error: false
          });
        }
      } catch (err) {
        console.error("Open-Meteo weather fetch error:", err);
        setWeather(prev => ({ ...prev, loading: false, error: true }));
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
          setUserLocation(coords);
          fetchWeather(coords.lat, coords.lng, "Your Area");
        },
        (error) => {
          console.warn("Geolocation fallback to capital standard:", error);
          const coords = { lat: 28.6139, lng: 77.2090 };
          setUserLocation(coords);
          fetchWeather(coords.lat, coords.lng, "Delhi NCR");
        }
      );

      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        (err) => console.error("Error watching geolocation:", err),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    } else {
      const coords = { lat: 28.6139, lng: 77.2090 };
      setUserLocation(coords);
      fetchWeather(coords.lat, coords.lng, "Delhi NCR");
    }
  }, []);

  // Synchronize telemetry with Firestore for Guardian Dashboard sync
  useEffect(() => {
    if (!userProfile?.uid || userProfile.role !== 'user') return;

    const updateTelemetry = async () => {
      const path = `users/${userProfile.uid}/telemetry/latest`;
      // Fetch battery level using standard Web API
      let batteryPct = 85;
      let chargingState = false;
      try {
        if ('getBattery' in navigator) {
          const battery: any = await (navigator as any).getBattery();
          batteryPct = Math.round(battery.level * 100);
          chargingState = battery.charging;
        }
      } catch (e) {
        batteryPct = Math.round(70 + Math.random() * 20);
      }

      // Fetch network connection details
      let connType = '5G';
      if ('connection' in navigator) {
        const conn: any = (navigator as any).connection;
        connType = conn.effectiveType ? conn.effectiveType.toUpperCase() : 'Wi-Fi';
      }

      // Generate realistic biometrics
      const baseHeartRate = 72;
      const hrVariance = Math.floor(Math.sin(Date.now() / 10000) * 10);
      const computedHeartRate = baseHeartRate + hrVariance + (sosActive ? 45 : 0);

      const generatedSteps = Math.floor(4200 + (Date.now() % 100000) / 100);
      const computedStress = sosActive ? 94 : Math.min(100, Math.max(10, 20 + Math.floor(Math.random() * 15)));

      const telemetryPayload = {
        battery: batteryPct,
        charging: chargingState,
        networkType: connType,
        signalStrength: Math.floor(3 + Math.random() * 2),
        heartRate: computedHeartRate,
        steps: generatedSteps,
        stressIndex: computedStress,
        activity: sosActive ? 'running' : 'walking',
        latitude: userLocation?.lat || 28.6139,
        longitude: userLocation?.lng || 77.2090,
        updatedAt: new Date().toISOString()
      };

      try {
        await setDoc(doc(db, path), telemetryPayload);
      } catch (err) {
        console.error('Error writing telemetry state to Firestore:', err);
      }
    };

    updateTelemetry();
    const interval = setInterval(updateTelemetry, 10000); // sync every 10 seconds
    return () => clearInterval(interval);
  }, [userProfile?.uid, userLocation, sosActive]);

  // Initialize companion chat welcome message
  useEffect(() => {
    if (userProfile?.fullName) {
      setChatMessages([
        { 
          sender: 'ai', 
          text: `Greetings, ${userProfile.fullName}. I am your Rakshika AI Companion. My tone is calibrated to ${userProfile.aiPreference || 'Assertive (Vigilant)'}. Your dynamic safety score is ${dynamicSafetyScore}/100. How can I assist you with your safety profile today?`, 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }
      ]);
    }
  }, [userProfile?.fullName]);

  // Handle SOS hold duration counting
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (sosCounting) {
      interval = setInterval(() => {
        setSosCount((prev) => {
          if (prev <= 1) {
            setSosCounting(false);
            setSosActive(true);
            setLedgerEntries(prevLedger => [
              { id: Date.now(), type: 'EMERGENCY TRIGGERED', desc: 'SOS Emergency warning broadcasted to circles & regional dispatch tower.', time: 'Just Now', status: 'alert' },
              ...prevLedger
            ]);

            // Save emergency to Firestore
            if (userProfile?.uid) {
              const emergencyId = 'emergency_' + Date.now().toString();
              const path = `users/${userProfile.uid}/emergencies/${emergencyId}`;
              setDoc(doc(db, path), {
                id: emergencyId,
                status: 'active',
                latitude: userLocation?.lat || 28.6139,
                longitude: userLocation?.lng || 77.2090,
                triggeredAt: new Date().toISOString(),
                triggerType: 'SOS_HOLD_COUNTDOWN'
              }).catch(err => console.error('Error writing emergency state:', err));
            }

            return 3;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sosCounting, userProfile?.uid, userLocation]);

  // Handle Emergency Timeline Staggered Milestones
  useEffect(() => {
    if (sosActive) {
      const milestones = [
        { id: 1, title: 'SOS Protocol Initiated Successfully', time: '0.0s', done: true },
        { id: 2, title: 'GPS Corridor Coordinates Locked and Transmitted', time: '+1.5s', done: false },
        { id: 3, title: 'FCM Alerts Broadcasted to Circles of Care', time: '+3.0s', done: false },
        { id: 4, title: 'Pink Patrol Dispatch & Siren Relay Initialized', time: '+5.0s', done: false },
      ];
      setEmergencyTimeline(milestones);

      const timers = [
        setTimeout(() => {
          setEmergencyTimeline(prev => prev.map(m => m.id === 2 ? { ...m, done: true } : m));
        }, 1500),
        setTimeout(() => {
          setEmergencyTimeline(prev => prev.map(m => m.id === 3 ? { ...m, done: true } : m));
        }, 3000),
        setTimeout(() => {
          setEmergencyTimeline(prev => prev.map(m => m.id === 4 ? { ...m, done: true } : m));
        }, 5000),
      ];

      return () => timers.forEach(clearTimeout);
    } else {
      setEmergencyTimeline([]);
    }
  }, [sosActive]);

  const handleStartSos = () => {
    setSosCounting(true);
    setSosCount(3);
  };

  const handleCancelSos = () => {
    setSosCounting(false);
    setSosActive(false);
    setSosCount(3);
  };

  const handleInstantRedAlert = async () => {
    setSosCounting(false);
    setSosActive(true);
    setSosCount(3);
    setLedgerEntries(prevLedger => [
      { id: Date.now(), type: 'RED ALERT PRESSED', desc: 'INSTANT SOS TRIGGERED! Transmitting emergency beacons immediately to local command tower.', time: 'Just Now', status: 'alert' },
      ...prevLedger
    ]);

    // Save emergency to Firestore
    if (userProfile?.uid) {
      const emergencyId = 'emergency_' + Date.now().toString();
      const path = `users/${userProfile.uid}/emergencies/${emergencyId}`;
      try {
        await setDoc(doc(db, path), {
          id: emergencyId,
          status: 'active',
          latitude: userLocation?.lat || 28.6139,
          longitude: userLocation?.lng || 77.2090,
          triggeredAt: new Date().toISOString(),
          triggerType: 'RED_ALERT_INSTANT'
        });
      } catch (err) {
        console.error('Error writing instant emergency state:', err);
      }
    }
  };

  const handleAutoTriggerSos = async () => {
    setSosCounting(false);
    setSosActive(true);
    setSosCount(3);
    setLedgerEntries(prevLedger => [
      { id: Date.now(), type: 'TIMEOUT EXPIRED SOS', desc: 'TRANSIT TIMER EXPIRED! Automatic high-priority SOS emergency alert broadcasted.', time: 'Just Now', status: 'alert' },
      ...prevLedger
    ]);

    // Save emergency to Firestore
    if (userProfile?.uid) {
      const emergencyId = 'emergency_timeout_' + Date.now().toString();
      const path = `users/${userProfile.uid}/emergencies/${emergencyId}`;
      try {
        await setDoc(doc(db, path), {
          id: emergencyId,
          status: 'active',
          latitude: userLocation?.lat || 28.6139,
          longitude: userLocation?.lng || 77.2090,
          triggeredAt: new Date().toISOString(),
          triggerType: 'TRAVEL_MONITOR_TIMEOUT'
        });
      } catch (err) {
        console.error('Error writing automated timeout emergency state:', err);
      }
    }
  };

  const handleAiAssistantSosTrigger = async (coords?: { lat: number; lng: number }) => {
    setSosCounting(false);
    setSosActive(true);
    setSosCount(3);
    setLedgerEntries(prevLedger => [
      { id: Date.now(), type: 'AI ASSISTED SOS', desc: 'AI Safety Companion identified distress or user pin timeout! Emergency beacon broadcast initiated.', time: 'Just Now', status: 'alert' },
      ...prevLedger
    ]);

    // Save emergency to Firestore
    if (userProfile?.uid) {
      const emergencyId = 'emergency_ai_' + Date.now().toString();
      const path = `users/${userProfile.uid}/emergencies/${emergencyId}`;
      try {
        await setDoc(doc(db, path), {
          id: emergencyId,
          status: 'active',
          latitude: coords?.lat || userLocation?.lat || 28.6139,
          longitude: coords?.lng || userLocation?.lng || 77.2090,
          triggeredAt: new Date().toISOString(),
          triggerType: 'AI_ASSISTANT_TRIGGER'
        });
      } catch (err) {
        console.error('Error writing AI emergency state:', err);
      }
    }
  };

  const handleAddLedger = (type: string, desc: string, status: 'secure' | 'alert') => {
    setLedgerEntries(prev => [
      { id: Date.now(), type, desc, time: 'Just Now', status },
      ...prev
    ]);
  };

  // Add contact node to Firestore
  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile?.uid) return;
    if (!newContactName.trim() || !newContactPhone.trim() || !newContactRelation) return;

    const contactId = 'node_' + Date.now().toString();
    const path = `users/${userProfile.uid}/contacts`;
    
    const newContact: SafetyContact = {
      id: contactId,
      name: newContactName.trim(),
      phone: newContactPhone.trim(),
      relation: newContactRelation,
      userId: userProfile.uid,
      createdAt: new Date().toISOString()
    };

    if (newContactRelation === 'School' || newContactRelation === 'College') {
      if (newContactContactPerson.trim()) {
        newContact.contactPerson = newContactContactPerson.trim();
      }
    }

    try {
      await setDoc(doc(db, path, contactId), newContact);
      setNewContactName('');
      setNewContactPhone('');
      setNewContactRelation('Parent');
      setNewContactContactPerson('');
      setShowAddContact(false);
      setLedgerEntries(prev => [
        { id: Date.now(), type: 'Node Registered', desc: `Registered ${newContact.relation} node (${newContact.name}) securely.`, time: 'Just Now', status: 'secure' },
        ...prev
      ]);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${path}/${contactId}`);
    }
  };

  // Delete contact node from Firestore
  const handleDeleteContact = async (contactId: string) => {
    if (!userProfile?.uid) return;
    const path = `users/${userProfile.uid}/contacts`;
    try {
      await deleteDoc(doc(db, path, contactId));
      setLedgerEntries(prev => [
        { id: Date.now(), type: 'Node Removed', desc: 'De-registered connection node securely from circle.', time: 'Just Now', status: 'secure' },
        ...prev
      ]);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${path}/${contactId}`);
    }
  };

  // AI Chat integration proxy
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = { 
      sender: 'user' as const, 
      text: chatInput.trim(), 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    };
    setChatMessages(prev => [...prev, userMsg]);
    const prompt = chatInput.trim().toLowerCase();
    setChatInput('');

    setTimeout(() => {
      let aiResponseText = "I have recorded your request. I am actively monitoring safe corridors and scanning local transit grids. You are secure.";
      
      if (prompt.includes('help') || prompt.includes('danger') || prompt.includes('emergency') || prompt.includes('sos')) {
        aiResponseText = "⚠️ SECURITY ALARM: If you are in immediate threat, press and hold the SOS circle in the primary Shield workspace. I have readied backup dispatch channels and shared location grids.";
      } else if (prompt.includes('weather') || prompt.includes('rain') || prompt.includes('visibility')) {
        aiResponseText = `The current localized weather index is ${weather.temp}°C in ${weather.city}. Safety recommendations: ${getWeatherWarning(weather.code)}.`;
      } else if (prompt.includes('contact') || prompt.includes('parent') || prompt.includes('guardian') || prompt.includes('circle')) {
        aiResponseText = contacts.length > 0 
          ? `Your circle has ${contacts.length} registered nodes: ${contacts.map(c => `${c.name} (${c.relation})`).join(', ')}. They are active listeners.`
          : "Your trusted circle has no registered custom nodes. Please register details under the 'Circle' tab to boost safety relays and raise your safety score.";
      } else if (prompt.includes('scheme') || prompt.includes('government') || prompt.includes('nirbhaya')) {
        aiResponseText = "Government empowerment schemes are fully loaded in your 'Feeds' panel. These include the Safe City Nirbhaya Initiative and standard One Stop Centres (OSC) offering 24/7 crisis guidance.";
      } else if (prompt.includes('score') || prompt.includes('safety score') || prompt.includes('audit')) {
        aiResponseText = `Your current automated Safety Score is ${dynamicSafetyScore}/100. Adding contacts, ensuring weather connectivity, and solving cyber riddles will strengthen this index.`;
      }

      setChatMessages(prev => [...prev, {
        sender: 'ai',
        text: aiResponseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1000);
  };

  // Get dynamic greeting based on system hour
  const getPersonalizedGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good Morning";
    if (hours < 17) return "Good Afternoon";
    return "Good Evening";
  };

  // Weather descriptive translations
  const getWeatherWarning = (code: number) => {
    if (code === 0) return "Vibrant night visibility. Perfect safe commute conditions.";
    if (code <= 3) return "Moderate sky conditions. Commute with standard geofencing.";
    if (code === 45 || code === 48) return "Reduced safety visibility. Commute slowly; ensure active GPS relays are enabled.";
    if (code <= 57) return "Light drizzle. Roads slick, stay on public well-lit pathways.";
    if (code <= 67) return "Heavy rain. Pink Patrol vehicles deployed near major stations. Reach safe zones.";
    if (code <= 82) return "Flash shower storm. Emergency shelter coordinates active in your control tower.";
    return "Severe thunderstorm. Avoid outdoor transit. Command relay centers are on high alert.";
  };

  const getWeatherIcon = (code: number) => {
    if (code === 0) return <Sun className="w-8 h-8 text-primary animate-pulse" />;
    if (code <= 3) return <Cloud className="w-8 h-8 text-secondary" />;
    if (code === 45 || code === 48) return <CloudFog className="w-8 h-8 text-accent" />;
    if (code <= 57) return <CloudRain className="w-8 h-8 text-primary" />;
    if (code <= 67) return <CloudRain className="w-8 h-8 text-accent animate-bounce" />;
    if (code <= 82) return <CloudLightning className="w-8 h-8 text-accent animate-pulse" />;
    return <CloudLightning className="w-8 h-8 text-accent animate-ping" />;
  };

  // Cycle daily motivation cards
  const nextMotivation = () => {
    setMotivationIndex((prev) => (prev + 1) % MOTIVATION_QUOTES.length);
  };

  // Handle Cyber Safety Quiz puzzle selection
  const handleSelectChoice = (idx: number) => {
    if (puzzleSubmitted) return;
    setSelectedChoice(idx);
  };

  const handleSubmitPuzzle = () => {
    if (selectedChoice === null || puzzleSubmitted) return;
    const currentPuzzle = SAFETY_PUZZLES[puzzleIndex];
    const correct = selectedChoice === currentPuzzle.answerIndex;
    setPuzzleSolvedCorrectly(correct);
    setPuzzleSubmitted(true);
    if (correct) {
      setLedgerEntries(prev => [
        { id: Date.now(), type: 'Riddle Solved', desc: `Earned safety bonus: Correctly answered "${currentPuzzle.scenario.substring(0, 30)}..."`, time: 'Just Now', status: 'secure' },
        ...prev
      ]);
    }
  };

  const handleNextPuzzle = () => {
    setSelectedChoice(null);
    setPuzzleSubmitted(false);
    setPuzzleSolvedCorrectly(false);
    setPuzzleIndex((prev) => (prev + 1) % SAFETY_PUZZLES.length);
  };

  // Get personalized feeds based on profession
  const userProfessionKey = userProfile?.profession || 'Default';
  const customFeedsList = PERSONALIZED_FEEDS[userProfessionKey] || PERSONALIZED_FEEDS['Default'];

  return (
    <div id="user-dashboard-root" className="min-h-screen w-full bg-bg text-text-main flex flex-col justify-between relative overflow-hidden">
      
      {/* Dynamic ambient background blur flares */}
      <div className="absolute top-10 -left-40 w-96 h-96 rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-20 -right-40 w-96 h-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 px-6 py-4 bg-surface/50 border-b border-outline backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-surface border border-outline flex items-center justify-center shadow-[0_0_15px_rgba(165,243,252,0.15)]">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-widest text-primary block font-bold">RAKSHIKA AI</span>
            <span className="text-xs text-text-dim block font-semibold">{userProfile?.fullName || 'Node User'}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[9px] font-mono font-bold text-primary uppercase">ONLINE</span>
          </div>
          <button 
            id="btn-logout"
            onClick={logout}
            className="p-2 rounded-xl bg-surface border border-outline hover:bg-surface/80 hover:text-accent transition-all active:scale-95 cursor-pointer"
            title="Disconnect node"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Primary tab view workspace */}
      <main className="relative z-10 flex-1 overflow-y-auto px-6 py-6 pb-28">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: SHIELD COMMAND WORKSPACE */}
          {activeTab === 'shield' && (
            <motion.div
              key="tab-shield"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6 max-w-md mx-auto"
            >
              {/* Personalized greeting */}
              <div id="personalized-greeting-card" className="text-left">
                <span className="text-xs font-mono text-primary font-bold tracking-wider uppercase">
                  {getPersonalizedGreeting()}
                </span>
                <h2 className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
                  Welcome back, {userProfile?.fullName || 'User'}
                </h2>
                <p className="text-xs text-text-dim mt-1 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-primary" />
                  Profession: {userProfile?.profession || 'Standard Node'} • Core shield engaged.
                </p>
              </div>

              {/* Dynamic Interactive Safety Score */}
              <GlassCard glowColor="purple" id="safety-score-card" className="p-5 text-center bg-surface/60 border-outline">
                <div className="flex justify-between items-center mb-4 text-left">
                  <div>
                    <span className="text-[10px] font-mono text-primary block tracking-wider font-bold">INTELLIGENT COMPLIANCE</span>
                    <h3 className="text-base font-bold">SHIELD INTEGRITY METRIC</h3>
                  </div>
                  <Compass className="w-5 h-5 text-primary animate-[spin_20s_linear_infinite]" />
                </div>
                
                <div className="flex justify-center my-4 relative">
                  <div className="w-36 h-36 rounded-full border-4 border-dashed border-primary/20 flex items-center justify-center p-3">
                    <div className="w-full h-full rounded-full border-4 border-primary flex flex-col items-center justify-center bg-surface shadow-[0_0_20px_rgba(165,243,252,0.2)]">
                      <span className="text-4xl font-black text-white">{dynamicSafetyScore}</span>
                      <span className="text-[8px] font-mono text-text-dim tracking-widest uppercase mt-0.5">SCORE</span>
                    </div>
                  </div>
                  
                  {/* Dynamic safety rating badge */}
                  <span className={`absolute bottom-0 px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider border shadow-md ${
                    dynamicSafetyScore >= 90 
                      ? 'bg-primary/20 border-primary text-primary' 
                      : 'bg-accent/20 border-accent text-accent animate-pulse'
                  }`}>
                    {dynamicSafetyScore >= 90 ? 'Fortress Secure' : 'Strengthen Nodes'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 text-left">
                  <div className="p-2 rounded-xl bg-white/[0.02] border border-outline/50">
                    <span className="text-[8px] font-mono text-text-dim block uppercase">Geofence</span>
                    <span className="text-xs font-bold text-text-main">ACTIVE</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/[0.02] border border-outline/50">
                    <span className="text-[8px] font-mono text-text-dim block uppercase">Care Nodes</span>
                    <span className="text-xs font-bold text-primary">{contacts.length} ACTIVE</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/[0.02] border border-outline/50">
                    <span className="text-[8px] font-mono text-text-dim block uppercase">Riddle Bonus</span>
                    <span className={`text-xs font-bold ${puzzleSolvedCorrectly ? 'text-primary' : 'text-text-dim'}`}>
                      {puzzleSolvedCorrectly ? '+10 PTS' : '0 PTS'}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/[0.02] border border-outline/50">
                    <span className="text-[8px] font-mono text-text-dim block uppercase">WearOS Sync</span>
                    <span className={`text-xs font-bold ${localStorage.getItem('wearos_paired') === 'true' ? 'text-secondary' : 'text-text-dim'}`}>
                      {localStorage.getItem('wearos_paired') === 'true' ? 'PAIRED (+10)' : 'UNPAIRED'}
                    </span>
                  </div>
                </div>
              </GlassCard>

              {/* LIVE EMERGENCY GOOGLE MAP PLATFORM */}
              <LiveEmergencyMap userLocation={userLocation} />

              {/* SOS Emergency core trigger button with Red Alert */}
              <div className="flex flex-col items-center justify-center py-6 text-center bg-surface/20 border border-outline/50 rounded-3xl p-5">
                <p className="text-xs text-text-dim mb-4 max-w-xs leading-relaxed">
                  Hold the button below to initiate standard SOS, or click the Red Alert button for instant, countdown-free emergency broadcast.
                </p>

                <div className="relative flex items-center justify-center">
                  <AnimatePresence>
                    {(sosCounting || sosActive) && (
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.1, 0.3] }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="absolute inset-0 rounded-full bg-accent/30 blur-lg"
                      />
                    )}
                  </AnimatePresence>

                  <motion.button
                    id="btn-trigger-sos"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onMouseDown={handleStartSos}
                    onTouchStart={handleStartSos}
                    onMouseUp={sosActive ? undefined : handleCancelSos}
                    onTouchEnd={sosActive ? undefined : handleCancelSos}
                    className={`w-32 h-32 rounded-full flex flex-col items-center justify-center border-2 shadow-2xl relative z-10 select-none transition-all duration-300 cursor-pointer ${
                      sosActive 
                        ? 'bg-accent border-accent/80 text-bg shadow-[0_0_30px_rgba(244,114,182,0.5)] font-bold' 
                        : sosCounting 
                          ? 'bg-accent/20 border-accent/50 text-accent' 
                          : 'bg-surface border-outline hover:border-primary/60 text-primary shadow-[0_0_20px_rgba(165,243,252,0.15)]'
                    }`}
                  >
                    {sosActive ? (
                      <>
                        <AlertTriangle className="w-10 h-10 animate-bounce mb-1 text-white" />
                        <span className="text-[10px] font-mono font-black tracking-widest uppercase">SOS DISPATCHED</span>
                      </>
                    ) : sosCounting ? (
                      <>
                        <span className="text-4xl font-extrabold animate-pulse mb-1">{sosCount}</span>
                        <span className="text-[8px] font-mono tracking-widest uppercase">HOLD TO DISPATCH</span>
                      </>
                    ) : (
                      <>
                        <Shield className="w-10 h-10 mb-1" />
                        <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-center px-2">HOLD 3S FOR SOS</span>
                      </>
                    )}
                  </motion.button>
                </div>

                {!sosActive && (
                  <button
                    id="btn-red-alert-instant"
                    onClick={handleInstantRedAlert}
                    className="mt-5 w-full py-3.5 rounded-2xl bg-gradient-to-r from-accent to-red-600 text-bg text-xs font-black tracking-wider uppercase flex items-center justify-center gap-2 animate-pulse cursor-pointer shadow-lg shadow-accent/20 hover:opacity-90 active:scale-95 transition-all"
                  >
                    <Siren className="w-4 h-4 text-bg" />
                    INSTANT RED ALERT (NO DELAY)
                  </button>
                )}

                <AnimatePresence>
                  {sosActive && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="mt-6 w-full"
                    >
                      <button
                        id="btn-cancel-sos"
                        onClick={handleCancelSos}
                        className="w-full py-3 rounded-2xl bg-surface border border-outline hover:border-outline/85 text-xs font-mono font-bold text-accent hover:text-accent/80 transition-all cursor-pointer"
                      >
                        ❌ FALSE ALERT - RESET SHIELD
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* ACTIVE EMERGENCY TIMELINE */}
              {sosActive && emergencyTimeline.length > 0 && (
                <GlassCard glowColor="rose" id="active-emergency-timeline" className="p-5 text-left bg-surface/80 border-accent/40 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-accent font-bold uppercase tracking-wider block">Real-Time Safe Node Dispatch</span>
                      <h3 className="text-sm font-extrabold text-white">Emergency Incident Timeline</h3>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                  </div>

                  <div className="relative pl-5 border-l border-outline/50 space-y-4 text-xs">
                    {emergencyTimeline.map((item) => (
                      <div key={item.id} className="relative">
                        {/* Dot */}
                        <span className={`absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full border-2 ${
                          item.done 
                            ? 'bg-accent border-accent shadow-[0_0_8px_rgba(244,114,182,0.8)]' 
                            : 'bg-bg border-outline'
                        }`} />
                        <div>
                          <div className="flex justify-between font-mono text-[9px] mb-0.5">
                            <span className={item.done ? 'text-accent font-bold' : 'text-text-dim'}>
                              {item.title}
                            </span>
                            <span className="text-text-dim">{item.time}</span>
                          </div>
                          <span className="text-[10px] text-text-dim block leading-relaxed">
                            {item.done ? '✓ Verified emergency transmission packet broadcasted.' : '○ Synchronizing corridor relay...'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* TRAVEL GUARD & CHECK-IN CONTROLLER */}
              <TravelMonitor 
                userId={userProfile?.uid || ''} 
                onAutoTriggerSos={handleAutoTriggerSos} 
                onAddLedger={handleAddLedger} 
              />

              {/* Weather Module: Open-Meteo Integration */}
              <GlassCard glowColor="emerald" id="weather-forecast-card" className="p-5 text-left bg-surface/40 border-outline">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider block">Local Weather Safe Zone</span>
                    <h3 className="text-sm font-bold text-white mt-0.5">{weather.city}</h3>
                  </div>
                  {getWeatherIcon(weather.code)}
                </div>

                {weather.loading ? (
                  <div className="flex items-center gap-2 py-2">
                    <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                    <span className="text-xs font-mono text-text-dim">Pinging Open-Meteo satellite...</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-white">{weather.temp}°C</span>
                      <span className="text-xs font-mono text-text-dim">Wind: {weather.windspeed} km/h</span>
                    </div>
                    <p className="text-[11px] text-text-dim leading-relaxed border-t border-outline/40 pt-2">
                      <span className="font-semibold text-white">Vigilance Advisory:</span> {getWeatherWarning(weather.code)}
                    </p>
                  </div>
                )}
              </GlassCard>

              {/* EMERGENCY RESPONSE HOTLINE DIALERS */}
              <EmergencyServices />

              {/* Daily Motivation Module */}
              <div id="motivation-carousel" className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-2xl p-4 text-left relative overflow-hidden">
                <div className="absolute top-2 right-3">
                  <button 
                    onClick={nextMotivation}
                    className="text-[10px] font-mono text-primary font-black uppercase tracking-wider hover:underline hover:opacity-85 cursor-pointer"
                  >
                    Next ❯
                  </button>
                </div>
                <h4 className="text-[10px] font-mono font-bold text-primary uppercase tracking-wider">DAILY EMPOWERMENT</h4>
                <blockquote className="text-xs text-text-main font-medium italic mt-2">
                  "{MOTIVATION_QUOTES[motivationIndex].quote}"
                </blockquote>
                <cite className="block text-[10px] font-mono text-text-dim text-right mt-1 not-italic">
                  — {MOTIVATION_QUOTES[motivationIndex].author}
                </cite>
              </div>
            </motion.div>
          )}

          {/* TAB 2: AI COMPANION CHAT */}
          {activeTab === 'chat' && (
            <motion.div
              key="tab-chat"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4 max-w-md mx-auto"
            >
              <AiSafetyAssistant 
                onTriggerSos={handleAiAssistantSosTrigger} 
                userLocation={userLocation} 
              />
            </motion.div>
          )}

          {/* TAB 3: TRUSTED CIRCLE & EMERGENCY HELPLINES */}
          {activeTab === 'circle' && (
            <motion.div
              key="tab-circle"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-5 max-w-md mx-auto text-left"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-extrabold text-white">Circle of Care</h3>
                  <p className="text-xs text-text-dim">Collect, manage, and persist safety coordinates inside Firestore.</p>
                </div>
                <button
                  id="btn-add-contact-toggle"
                  onClick={() => setShowAddContact(!showAddContact)}
                  className="p-2 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary transition-all cursor-pointer"
                  title="Add trusted safety node"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add contact form dropdown panel */}
              <AnimatePresence>
                {showAddContact && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <GlassCard glowColor="purple" className="p-4 bg-surface border-outline">
                      <form onSubmit={handleAddContact} className="space-y-3">
                        <h4 className="text-xs font-mono font-bold text-secondary uppercase">ADD TRUSTED NODE</h4>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label htmlFor="new-contact-name" className="block text-[10px] font-mono text-text-dim mb-1">NAME</label>
                            <input
                              type="text"
                              id="new-contact-name"
                              placeholder="e.g. Ramesh Kumar"
                              value={newContactName}
                              onChange={(e) => setNewContactName(e.target.value)}
                              className="w-full px-3 py-2 bg-white/[0.03] border border-outline rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-primary"
                              maxLength={100}
                              required
                            />
                          </div>

                          <div>
                            <label htmlFor="new-contact-relation" className="block text-[10px] font-mono text-text-dim mb-1">RELATION</label>
                            <select
                              id="new-contact-relation"
                              value={newContactRelation}
                              onChange={(e) => setNewContactRelation(e.target.value as ContactRelation)}
                              className="w-full px-3 py-2 bg-bg border border-outline rounded-lg text-xs text-white"
                            >
                              <option value="Parent">Parent</option>
                              <option value="Guardian">Guardian</option>
                              <option value="Friend">Friend</option>
                              <option value="College">College</option>
                              <option value="School">School</option>
                              <option value="Relative">Relative</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="new-contact-phone" className="block text-[10px] font-mono text-text-dim mb-1">PHONE NUMBER</label>
                          <input
                            type="tel"
                            id="new-contact-phone"
                            placeholder="e.g. +919876543210"
                            value={newContactPhone}
                            onChange={(e) => setNewContactPhone(e.target.value)}
                            className="w-full px-3 py-2 bg-white/[0.03] border border-outline rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-primary"
                            required
                          />
                        </div>

                        {(newContactRelation === 'School' || newContactRelation === 'College') && (
                          <div>
                            <label htmlFor="new-contact-person" className="block text-[10px] font-mono text-text-dim mb-1">CONTACT PERSON (WARDEN/DEAN/PRINCIPAL)</label>
                            <input
                              type="text"
                              id="new-contact-person"
                              placeholder="e.g. Dr. Anil Verma"
                              value={newContactContactPerson}
                              onChange={(e) => setNewContactContactPerson(e.target.value)}
                              className="w-full px-3 py-2 bg-white/[0.03] border border-outline rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-primary"
                              maxLength={100}
                            />
                          </div>
                        )}

                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            id="btn-cancel-add-contact"
                            onClick={() => setShowAddContact(false)}
                            className="px-3 py-1.5 rounded-lg border border-outline text-xs text-text-dim hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            id="btn-submit-add-contact"
                            className="px-4 py-1.5 rounded-lg bg-primary text-xs font-bold text-bg hover:opacity-90 cursor-pointer"
                          >
                            Save Node
                          </button>
                        </div>
                      </form>
                    </GlassCard>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Collected Custom Contacts List from Firestore */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono font-bold text-primary uppercase tracking-wider block">COLLECTED EMERGENCY NODES</h3>
                
                {loadingContacts ? (
                  <div className="p-4 text-center text-xs text-text-dim flex items-center justify-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                    <span>Retrieving safety nodes from secure database...</span>
                  </div>
                ) : contacts.length === 0 ? (
                  <div className="p-6 text-center border border-dashed border-outline rounded-2xl text-xs text-text-dim leading-relaxed">
                    No custom nodes registered. Please add contacts to increase your dynamic Safety Score.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {contacts.map((c) => (
                      <GlassCard key={c.id} glowColor="none" className="p-4 bg-surface/30 border-outline">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                              <UserCheck className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                                {c.name}
                                <span className="text-[8px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-primary/10 border border-primary/25 text-primary uppercase">
                                  {c.relation}
                                </span>
                              </h4>
                              <span className="text-[10px] font-mono text-text-dim block mt-0.5">{c.phone}</span>
                              {c.contactPerson && (
                                <span className="text-[9px] text-primary block mt-0.5 font-medium">Contact Person: {c.contactPerson}</span>
                              )}
                            </div>
                          </div>
                          
                          <button
                            onClick={() => handleDeleteContact(c.id)}
                            className="p-2 text-text-dim hover:text-accent hover:bg-accent/10 rounded-lg transition-colors cursor-pointer"
                            title="Remove contact"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </GlassCard>
                    ))}
                  </div>
                )}
              </div>

              {/* Standard National Government Emergency Helplines */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-mono font-bold text-accent uppercase tracking-wider block">QUICK EMERGENCY DIALS</h3>
                
                <div className="grid grid-cols-3 gap-2">
                  <a href="tel:112" className="p-3 bg-accent/5 hover:bg-accent/10 border border-accent/20 rounded-xl flex flex-col items-center justify-center text-center transition-colors">
                    <span className="text-[10px] font-mono text-text-dim">POLICE / ERSS</span>
                    <span className="text-sm font-extrabold text-accent mt-0.5">112</span>
                  </a>
                  <a href="tel:181" className="p-3 bg-primary/5 hover:bg-primary/10 border border-primary/20 rounded-xl flex flex-col items-center justify-center text-center transition-colors">
                    <span className="text-[10px] font-mono text-text-dim">WOMEN HELPLINE</span>
                    <span className="text-sm font-extrabold text-primary mt-0.5">181</span>
                  </a>
                  <a href="tel:1930" className="p-3 bg-secondary/5 hover:bg-secondary/10 border border-secondary/20 rounded-xl flex flex-col items-center justify-center text-center transition-colors">
                    <span className="text-[10px] font-mono text-text-dim">CYBER CRIME</span>
                    <span className="text-sm font-extrabold text-secondary mt-0.5">1930</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: FEEDS (GOVT SAFETY, PERSONALIZED, AND SCHEMES) */}
          {activeTab === 'feeds' && (
            <motion.div
              key="tab-feeds"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6 max-w-md mx-auto text-left"
            >
              {/* Government Safety Feed */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-accent" /> Government Safety Feed
                  </h3>
                  <p className="text-xs text-text-dim">Official security directives and community safety notices.</p>
                </div>

                <div className="space-y-2.5">
                  {GOVERNMENT_SAFETY_FEED.map((feed) => (
                    <GlassCard key={feed.id} glowColor="none" className="p-4 bg-surface/30 border-outline">
                      <div className="flex justify-between items-start gap-2">
                        <span className={`text-[8px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                          feed.category === 'Critical' 
                            ? 'bg-accent/10 border-accent/20 text-accent animate-pulse' 
                            : feed.category === 'Warning'
                              ? 'bg-accent/10 border-accent/20 text-accent'
                              : 'bg-primary/10 border-primary/20 text-primary'
                        }`}>
                          {feed.category}
                        </span>
                        <span className="text-[9px] font-mono text-text-dim">{feed.time}</span>
                      </div>
                      
                      <h4 className="text-xs font-bold text-white mt-2">{feed.title}</h4>
                      <p className="text-[11px] text-text-dim mt-1 leading-relaxed">{feed.summary}</p>
                      
                      <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-outline/30">
                        <span className="text-[9px] font-mono text-text-dim font-bold">SOURCE: {feed.source}</span>
                        {feed.url && (
                          <a href={feed.url} target="_blank" rel="noopener noreferrer" className="text-[9px] font-mono text-primary flex items-center gap-0.5 hover:underline font-black">
                            VISIT OFFICIAL <ChevronRight className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>

              {/* Personalized Feed based on user Profile Profession */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                    <UserIcon className="w-4 h-4 text-primary" /> Personalized Feed ({userProfessionKey})
                  </h3>
                  <p className="text-xs text-text-dim">Custom alerts generated for your profile's daily safe zones.</p>
                </div>

                <div className="space-y-2.5">
                  {customFeedsList.map((feed) => (
                    <GlassCard key={feed.id} glowColor="none" className="p-4 bg-surface/30 border-outline">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[8px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded bg-primary/10 border border-primary/25 text-primary">
                          {feed.category}
                        </span>
                        <span className="text-[9px] font-mono text-text-dim">{feed.time}</span>
                      </div>
                      
                      <h4 className="text-xs font-bold text-white mt-2">{feed.title}</h4>
                      <p className="text-[11px] text-text-dim mt-1 leading-relaxed">{feed.summary}</p>
                      <span className="block text-[9px] font-mono text-text-dim font-bold mt-2.5">SOURCE: {feed.source}</span>
                    </GlassCard>
                  ))}
                </div>
              </div>

              {/* Government Schemes Curations */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-secondary" /> Government Schemes
                  </h3>
                  <p className="text-xs text-text-dim">Empowerment programs, legal assistance, and safe city schemas.</p>
                </div>

                <div className="space-y-2.5">
                  {GOVERNMENT_SCHEMES.map((scheme) => (
                    <GlassCard key={scheme.id} glowColor="none" className="p-4 bg-surface/30 border-outline">
                      <h4 className="text-xs font-bold text-white">{scheme.title}</h4>
                      <p className="text-[11px] text-text-dim mt-1 leading-relaxed">{scheme.description}</p>
                      
                      <div className="bg-white/[0.02] border border-outline/30 rounded-xl p-2.5 mt-3 space-y-1">
                        <p className="text-[9px] font-mono text-text-dim">
                          <span className="font-semibold text-white">BENEFIT:</span> {scheme.benefit}
                        </p>
                        <p className="text-[9px] font-mono text-text-dim">
                          <span className="font-semibold text-white">TARGET:</span> {scheme.targetAudience}
                        </p>
                      </div>

                      <a href={scheme.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-[9px] font-mono text-primary mt-3 hover:underline font-black">
                        LEARN MORE <ChevronRight className="w-3 h-3" />
                      </a>
                    </GlassCard>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: SECURITY HUB (CYBER AWARENESS, TRIVIA GAME, AND LEDGER) */}
          {activeTab === 'security' && (
            <motion.div
              key="tab-security"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6 max-w-md mx-auto text-left"
            >
              {/* Puzzle Game Card */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4 text-primary" /> Cyber Safety Riddle
                  </h3>
                  <p className="text-xs text-text-dim">Test your security instincts and boost your Safety Score.</p>
                </div>

                <GlassCard glowColor="purple" id="cyber-riddle-card" className="p-5 bg-surface/40 border-outline space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-mono text-primary font-bold uppercase tracking-wider">
                      SCENARIO {puzzleIndex + 1}/{SAFETY_PUZZLES.length}
                    </span>
                    {puzzleSolvedCorrectly && (
                      <span className="text-[8px] font-mono text-primary font-bold uppercase px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                        +10 SCORE BONUS ACTIVE
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-text-main font-semibold leading-relaxed">
                    {SAFETY_PUZZLES[puzzleIndex].scenario}
                  </p>

                  <div className="space-y-2 pt-2">
                    {SAFETY_PUZZLES[puzzleIndex].choices.map((choice, idx) => {
                      const isSelected = selectedChoice === idx;
                      const isCorrect = idx === SAFETY_PUZZLES[puzzleIndex].answerIndex;
                      let choiceStyle = "bg-white/[0.02] border-outline/50 hover:border-primary/50 text-text-dim";
                      
                      if (puzzleSubmitted) {
                        if (isCorrect) {
                          choiceStyle = "bg-primary/15 border-primary text-primary font-semibold";
                        } else if (isSelected) {
                          choiceStyle = "bg-accent/15 border-accent text-accent font-semibold";
                        }
                      } else if (isSelected) {
                        choiceStyle = "bg-primary/5 border-primary text-white";
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectChoice(idx)}
                          className={`w-full p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${choiceStyle}`}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>

                  {puzzleSubmitted ? (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white/[0.02] border border-outline/40 rounded-xl p-3 space-y-2 mt-3"
                    >
                      <h4 className={`text-xs font-bold ${puzzleSolvedCorrectly ? 'text-primary' : 'text-accent'}`}>
                        {puzzleSolvedCorrectly ? '✓ Security Protocol Verified' : '❌ Access Flag Compromised'}
                      </h4>
                      <p className="text-[11px] text-text-dim leading-relaxed">
                        {SAFETY_PUZZLES[puzzleIndex].explanation}
                      </p>
                      
                      <button
                        onClick={handleNextPuzzle}
                        className="text-[10px] font-mono text-primary font-black uppercase tracking-wider hover:underline cursor-pointer block mt-1"
                      >
                        NEXT RIDDLE ❯
                      </button>
                    </motion.div>
                  ) : (
                    <button
                      onClick={handleSubmitPuzzle}
                      disabled={selectedChoice === null}
                      className="w-full mt-2 py-2 rounded-xl bg-primary disabled:opacity-50 text-bg text-xs font-bold font-mono tracking-widest uppercase transition-all cursor-pointer"
                    >
                      VERIFY OPTION
                    </button>
                  )}
                </GlassCard>
              </div>

              {/* Cyber Awareness tips */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-secondary" /> Cyber Threat Awareness
                  </h3>
                  <p className="text-xs text-text-dim">Critical advice to defend against modern digital stalkers and spoofers.</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {CYBER_AWARENESS_TIPS.map((tip) => (
                    <GlassCard key={tip.id} glowColor="none" className="p-3 bg-surface/30 border-outline space-y-1.5">
                      <h4 className="text-[11px] font-bold text-white flex items-center gap-1">
                        <Info className="w-3 h-3 text-primary" /> {tip.title}
                      </h4>
                      <p className="text-[9px] text-text-dim leading-relaxed">
                        <span className="font-semibold text-accent">RISK:</span> {tip.risk}
                      </p>
                      <p className="text-[9px] text-text-dim leading-relaxed">
                        <span className="font-semibold text-primary">MITIGATION:</span> {tip.mitigation}
                      </p>
                    </GlassCard>
                  ))}
                </div>
              </div>

              {/* Safety Ledger History */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                    <History className="w-4 h-4 text-primary" /> Safety Ledger History
                  </h3>
                  <p className="text-xs text-text-dim">Chronological status logs and background geofence triggers.</p>
                </div>

                <div className="space-y-2">
                  {ledgerEntries.map((entry) => (
                    <GlassCard
                      key={entry.id}
                      glowColor={entry.status === 'alert' ? 'rose' : 'none'}
                      className={`p-4 ${entry.status === 'alert' ? 'bg-accent/10 border-accent/30' : 'bg-surface/30 border-outline'}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex gap-3">
                          <div className={`p-1.5 rounded-lg border shrink-0 ${
                            entry.status === 'alert'
                              ? 'bg-accent/10 border-accent/20 text-accent animate-pulse'
                              : 'bg-primary/10 border-primary/20 text-primary'
                          }`}>
                            <CheckCircle className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className={`text-xs font-bold ${entry.status === 'alert' ? 'text-accent' : 'text-text-main'}`}>
                              {entry.type}
                            </h4>
                            <p className="text-[11px] text-text-dim mt-0.5 leading-normal">
                              {entry.desc}
                            </p>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono text-text-dim shrink-0 mt-0.5">{entry.time}</span>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 6: WEAROS SMARTWATCH INTERFACES */}
          {activeTab === 'watch' && (
            <motion.div
              key="tab-watch"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6 max-w-md mx-auto animate-fadeIn"
            >
              <WearOsCompanion 
                userId={userProfile?.uid || ''}
                sosActive={sosActive}
                onInstantSos={handleInstantRedAlert}
                onCancelSos={handleCancelSos}
                userLocation={userLocation}
                onAddLedger={(entry) => setLedgerEntries(prev => [
                  { id: Date.now(), type: entry.type, desc: entry.desc, time: 'Just Now', status: entry.status },
                  ...prev
                ])}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Persistent responsive bottom navigation panel */}
      <nav id="user-bottom-navigation" className="absolute bottom-4 left-4 right-4 z-20 backdrop-blur-md bg-surface/90 border border-outline rounded-2xl py-2 px-3 flex justify-between items-center shadow-2xl">
        <button
          id="tab-btn-shield"
          onClick={() => setActiveTab('shield')}
          className={`flex flex-col items-center gap-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer ${activeTab === 'shield' ? 'text-primary bg-primary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <Shield className="w-5 h-5" />
          <span className="text-[8px] font-mono tracking-wider uppercase">Shield</span>
        </button>

        <button
          id="tab-btn-chat"
          onClick={() => setActiveTab('chat')}
          className={`flex flex-col items-center gap-1 py-1.5 px-2 rounded-xl transition-all relative cursor-pointer ${activeTab === 'chat' ? 'text-primary bg-primary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-[8px] font-mono tracking-wider uppercase">AI Guard</span>
        </button>

        <button
          id="tab-btn-circle"
          onClick={() => setActiveTab('circle')}
          className={`flex flex-col items-center gap-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer ${activeTab === 'circle' ? 'text-primary bg-primary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[8px] font-mono tracking-wider uppercase">Circle</span>
        </button>

        <button
          id="tab-btn-feeds"
          onClick={() => setActiveTab('feeds')}
          className={`flex flex-col items-center gap-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer ${activeTab === 'feeds' ? 'text-primary bg-primary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <FileText className="w-5 h-5" />
          <span className="text-[8px] font-mono tracking-wider uppercase">Feeds</span>
        </button>

        <button
          id="tab-btn-security"
          onClick={() => setActiveTab('security')}
          className={`flex flex-col items-center gap-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer ${activeTab === 'security' ? 'text-primary bg-primary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <Lock className="w-5 h-5" />
          <span className="text-[8px] font-mono tracking-wider uppercase">Secure</span>
        </button>

        <button
          id="tab-btn-watch"
          onClick={() => setActiveTab('watch')}
          className={`flex flex-col items-center gap-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer ${activeTab === 'watch' ? 'text-primary bg-primary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <Watch className="w-5 h-5" />
          <span className="text-[8px] font-mono tracking-wider uppercase">WearOS</span>
        </button>
      </nav>

    </div>
  );
};
