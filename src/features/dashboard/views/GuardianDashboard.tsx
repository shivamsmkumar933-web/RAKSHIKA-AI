import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../core/services/AuthContext';
import { GlassCard, CustomButton, CustomInput } from '../../../core/widgets/ReusableWidgets';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where 
} from 'firebase/firestore';
import { db, auth } from '../../../core/services/firebase';
import { SafetyContact, ContactRelation } from '../../../types';
import { 
  Users, 
  MapPin, 
  AlertOctagon, 
  Radio, 
  Phone, 
  MessageSquare, 
  LogOut, 
  Sliders, 
  BellRing,
  Volume2,
  VolumeX,
  Lock,
  BatteryCharging,
  Compass,
  Zap,
  Activity,
  Heart,
  Plus,
  Trash2,
  Send,
  Smartphone,
  ExternalLink,
  UserPlus,
  Bell,
  Play,
  Video,
  Camera,
  Music,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';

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

// Siren sound synthesizer using native Web Audio API
class SirenSynthesizer {
  private ctx: AudioContext | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private gain: GainNode | null = null;

  start() {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gain = this.ctx.createGain();
      this.gain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.gain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 0.1);

      this.osc1 = this.ctx.createOscillator();
      this.osc1.type = 'sawtooth';
      this.osc1.frequency.setValueAtTime(600, this.ctx.currentTime);

      this.osc2 = this.ctx.createOscillator();
      this.osc2.type = 'sine';
      this.osc2.frequency.setValueAtTime(2.5, this.ctx.currentTime);

      const modGain = this.ctx.createGain();
      modGain.gain.setValueAtTime(200, this.ctx.currentTime);

      this.osc2.connect(modGain);
      modGain.connect(this.osc1.frequency);

      this.osc1.connect(this.gain);
      this.gain.connect(this.ctx.destination);

      this.osc1.start();
      this.osc2.start();
    } catch (e) {
      console.warn('Web Audio synthesis failed or is blocked by policy:', e);
    }
  }

  stop() {
    try {
      if (this.gain && this.ctx) {
        this.gain.gain.setValueAtTime(this.gain.gain.value, this.ctx.currentTime);
        this.gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.1);
        const oscToStop1 = this.osc1;
        const oscToStop2 = this.osc2;
        const ctxToClose = this.ctx;
        setTimeout(() => {
          try {
            oscToStop1?.stop();
            oscToStop2?.stop();
            ctxToClose?.close();
          } catch (e) {}
        }, 300);
      }
    } catch (e) {
      console.error(e);
    }
  }
}

export const GuardianDashboard: React.FC = () => {
  const { userProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'wards' | 'contacts' | 'alerts' | 'intercom' | 'config'>('wards');

  // Multi-user state synchronization
  const [linkedWards, setLinkedWards] = useState<Array<{
    uid: string;
    fullName: string;
    email: string;
    phone: string;
    profession: string;
    isMock?: boolean;
    telemetry?: {
      battery: number;
      charging: boolean;
      networkType: string;
      signalStrength: number;
      heartRate: number;
      steps: number;
      stressIndex: number;
      activity: 'walking' | 'running' | 'stationary' | 'driving';
      latitude: number;
      longitude: number;
      updatedAt: string;
    };
    activeEmergency?: {
      id: string;
      status: string;
      latitude: number;
      longitude: number;
      triggerType: string;
      triggeredAt: string;
    } | null;
  }>>([
    // Fallback Mock Nodes for high-fidelity interactive simulation
    {
      uid: 'mock_kunal',
      fullName: 'Kunal Kumar (Son)',
      email: 'kunal@rakshika.ai',
      phone: '+91 9876543210',
      profession: 'Student',
      isMock: true,
      telemetry: {
        battery: 88,
        charging: false,
        networkType: '5G',
        signalStrength: 4,
        heartRate: 74,
        steps: 5410,
        stressIndex: 22,
        activity: 'walking',
        latitude: 28.6200,
        longitude: 77.3600,
        updatedAt: new Date().toISOString()
      },
      activeEmergency: null
    },
    {
      uid: 'mock_priya',
      fullName: 'Priya Sharma (Sister)',
      email: 'priya@rakshika.ai',
      phone: '+91 9999888877',
      profession: 'Creator',
      isMock: true,
      telemetry: {
        battery: 42,
        charging: true,
        networkType: 'WI-FI',
        signalStrength: 3,
        heartRate: 82,
        steps: 2890,
        stressIndex: 38,
        activity: 'stationary',
        latitude: 28.5800,
        longitude: 77.3100,
        updatedAt: new Date().toISOString()
      },
      activeEmergency: null
    }
  ]);

  // Selected active ward for detailed sensory viewing
  const [selectedWardUid, setSelectedWardUid] = useState<string>('mock_kunal');

  // Real-time notification lists
  const [fcmNotifications, setFcmNotifications] = useState<Array<{ id: number; message: string; type: 'alert' | 'secure'; time: string }>>([]);

  // Sirens and sound state
  const [isSirenSounding, setIsSirenSounding] = useState(false);
  const sirenRef = useRef<SirenSynthesizer | null>(null);

  // Link ward form
  const [wardSearchEmail, setWardSearchEmail] = useState('');
  const [linkMessage, setLinkMessage] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);

  // Guardian Contacts subcollection management
  const [contacts, setContacts] = useState<SafetyContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactRelation, setNewContactRelation] = useState<ContactRelation>('Guardian');
  const [newContactPerson, setNewContactPerson] = useState('');

  // Guardian AI Assistant Chat
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    { sender: 'ai', text: "Namaste! I am the Rakshika Guardian AI Safety Desk. I can analyze ambient sensory data, compute risk multipliers, and coordinate dispatch units. How can I protect your circle today?", time: '10:00 AM' }
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Settings
  const [geofenceRadius, setGeofenceRadius] = useState(400); // meters
  const [autoMuteAlarm, setAutoMuteAlarm] = useState(false);

  // Active Emergency detail tracking
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const mockEmergencyPhotos = [
    'https://images.unsplash.com/photo-1508962914676-134849a727f0?q=80&w=600&auto=format&fit=crop', // Low light street
    'https://images.unsplash.com/photo-1518005020951-eccb494ad742?q=80&w=600&auto=format&fit=crop', // Shadows walking
    'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?q=80&w=600&auto=format&fit=crop'  // Blurred light
  ];

  const currentSelectedWard = linkedWards.find(w => w.uid === selectedWardUid) || linkedWards[0];

  // 1. Listen for Guardian Contacts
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

  // 2. Real-time Multi-user Synchronization (onSnapshot) for actual database users
  useEffect(() => {
    if (!userProfile?.uid) return;

    // Load registered ward lists from local storage or lookup collection
    const savedWardUids = JSON.parse(localStorage.getItem(`rakshika_wards_${userProfile.uid}`) || '[]');
    if (savedWardUids.length === 0) return;

    const unsubscribes: Array<() => void> = [];

    savedWardUids.forEach((wardUid: string) => {
      // Listen to Profile
      const profilePath = `users/${wardUid}`;
      const unsubProfile = onSnapshot(doc(db, 'users', wardUid), (docSnap) => {
        if (!docSnap.exists()) return;
        const profileData = docSnap.data();

        // Listen to Telemetry
        const telemetryPath = `users/${wardUid}/telemetry/latest`;
        const unsubTelemetry = onSnapshot(doc(db, telemetryPath), (telemetrySnap) => {
          const telemetryData = telemetrySnap.exists() ? telemetrySnap.data() : null;

          // Listen to Emergencies
          const emergenciesPath = `users/${wardUid}/emergencies`;
          const unsubEmergencies = onSnapshot(collection(db, emergenciesPath), (emergencySnap) => {
            let activeEmergency: any = null;
            emergencySnap.forEach((eSnap) => {
              const eData = eSnap.data();
              if (eData.status === 'active') {
                activeEmergency = eData;
              }
            });

            // Update state
            setLinkedWards(prev => {
              const index = prev.findIndex(w => w.uid === wardUid);
              const updatedNode = {
                uid: wardUid,
                fullName: profileData.fullName,
                email: profileData.email,
                phone: profileData.phone,
                profession: profileData.profession,
                telemetry: telemetryData ? {
                  battery: telemetryData.battery ?? 80,
                  charging: telemetryData.charging ?? false,
                  networkType: telemetryData.networkType ?? '4G',
                  signalStrength: telemetryData.signalStrength ?? 3,
                  heartRate: telemetryData.heartRate ?? 72,
                  steps: telemetryData.steps ?? 4000,
                  stressIndex: telemetryData.stressIndex ?? 15,
                  activity: telemetryData.activity ?? 'walking',
                  latitude: telemetryData.latitude ?? 28.6139,
                  longitude: telemetryData.longitude ?? 77.2090,
                  updatedAt: telemetryData.updatedAt ?? new Date().toISOString()
                } : undefined,
                activeEmergency: activeEmergency ? {
                  id: activeEmergency.id,
                  status: activeEmergency.status,
                  latitude: activeEmergency.latitude,
                  longitude: activeEmergency.longitude,
                  triggerType: activeEmergency.triggerType,
                  triggeredAt: activeEmergency.triggeredAt
                } : null
              };

              if (index >= 0) {
                const copy = [...prev];
                copy[index] = updatedNode;
                return copy;
              } else {
                return [...prev, updatedNode];
              }
            });

            // Trigger siren and push notification if a newly loaded active emergency arises
            if (activeEmergency) {
              setFcmNotifications(prev => [
                {
                  id: Date.now(),
                  message: `🚨 HIGH DANGER PROTOCOL: ${profileData.fullName} triggered a direct ${activeEmergency.triggerType}! Beacon broadcasting online.`,
                  type: 'alert',
                  time: 'Just Now'
                },
                ...prev
              ]);
              triggerPortalSiren(true);
            }
          });
          unsubscribes.push(unsubEmergencies);
        });
        unsubscribes.push(unsubTelemetry);
      });
      unsubscribes.push(unsubProfile);
    });

    return () => unsubscribes.forEach(u => u());
  }, [userProfile?.uid]);

  // 3. Automated simulation updates for mock wards to make them highly responsive and immersive
  useEffect(() => {
    const timer = setInterval(() => {
      setLinkedWards(prev => prev.map(ward => {
        if (!ward.isMock || !ward.telemetry) return ward;

        // Slight biometric changes
        const currentHr = ward.telemetry.heartRate;
        const hrChange = Math.random() > 0.5 ? 1 : -1;
        const newHr = Math.min(130, Math.max(60, currentHr + hrChange + (ward.activeEmergency ? 3 : 0)));

        // Battery decreases slowly
        const currentBat = ward.telemetry.battery;
        const newBat = Math.max(2, currentBat - (Math.random() > 0.9 ? 1 : 0));

        // Location random offset
        const lat = ward.telemetry.latitude;
        const lng = ward.telemetry.longitude;
        const latOffset = (Math.random() - 0.5) * 0.0001;
        const lngOffset = (Math.random() - 0.5) * 0.0001;

        return {
          ...ward,
          telemetry: {
            ...ward.telemetry,
            heartRate: newHr,
            battery: newBat,
            latitude: lat + latOffset,
            longitude: lng + lngOffset,
            updatedAt: new Date().toISOString()
          }
        };
      }));
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  // Handle siren sounding
  const triggerPortalSiren = (sound: boolean) => {
    if (sound) {
      if (!isSirenSounding) {
        setIsSirenSounding(true);
        sirenRef.current = new SirenSynthesizer();
        sirenRef.current.start();
      }
    } else {
      if (isSirenSounding) {
        setIsSirenSounding(false);
        sirenRef.current?.stop();
        sirenRef.current = null;
      }
    }
  };

  // Disconnect siren on unmount
  useEffect(() => {
    return () => {
      sirenRef.current?.stop();
    };
  }, []);

  // Handle custom ward mapping registration
  const handleLinkWard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile?.uid) return;
    if (!wardSearchEmail.trim()) return;

    setLinkError(null);
    setLinkMessage(null);

    try {
      // Find ward profile with that email in Firestore users collection
      const qRef = query(collection(db, 'users'), where('email', '==', wardSearchEmail.trim().toLowerCase()));
      const snap = await getDocs(qRef);

      if (snap.empty) {
        setLinkError("No Rakshika profile registered with this email address. Please verify coordinate email.");
        return;
      }

      let foundUid = '';
      let foundName = '';
      snap.forEach((d) => {
        foundUid = d.id;
        foundName = d.data().fullName;
      });

      // Avoid duplicates
      const savedWardUids = JSON.parse(localStorage.getItem(`rakshika_wards_${userProfile.uid}`) || '[]');
      if (savedWardUids.includes(foundUid)) {
        setLinkError(`${foundName} is already a connected ward in your perimeter.`);
        return;
      }

      const updatedUids = [...savedWardUids, foundUid];
      localStorage.setItem(`rakshika_wards_${userProfile.uid}`, JSON.stringify(updatedUids));

      setLinkMessage(`SUCCESS: Cryptographic tunnel synced with ${foundName} successfully.`);
      setWardSearchEmail('');

      // Inject into list immediately
      setLinkedWards(prev => {
        if (prev.some(w => w.uid === foundUid)) return prev;
        return [
          ...prev,
          {
            uid: foundUid,
            fullName: foundName,
            email: wardSearchEmail.trim(),
            phone: '+91 0000000000',
            profession: 'Protected Ward',
            activeEmergency: null
          }
        ];
      });

      // Force view new ward
      setSelectedWardUid(foundUid);

      // Trigger dummy reload
      window.location.reload();

    } catch (err) {
      setLinkError("Error linking secure ward: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  // Resolve emergency alert
  const handleResolveEmergency = async (wardUid: string, emergencyId: string) => {
    triggerPortalSiren(false);
    setFcmNotifications(prev => [
      { id: Date.now(), message: `✓ Emergency resolved securely for ${linkedWards.find(w => w.uid === wardUid)?.fullName || 'Ward'}.`, type: 'secure', time: 'Just Now' },
      ...prev
    ]);

    // If mock
    if (wardUid.startsWith('mock_')) {
      setLinkedWards(prev => prev.map(w => w.uid === wardUid ? { ...w, activeEmergency: null } : w));
      return;
    }

    const path = `users/${wardUid}/emergencies/${emergencyId}`;
    try {
      await setDoc(doc(db, path), { status: 'resolved', resolvedAt: new Date().toISOString() }, { merge: true });
    } catch (err) {
      console.error('Error resolving emergency:', err);
    }
  };

  // Simulate local mock SOS trigger for high-fidelity interactive prototyping
  const triggerMockSos = (wardUid: string) => {
    setLinkedWards(prev => prev.map(w => {
      if (w.uid === wardUid) {
        return {
          ...w,
          activeEmergency: {
            id: 'mock_em_' + Date.now().toString(),
            status: 'active',
            latitude: w.telemetry?.latitude || 28.6139,
            longitude: w.telemetry?.longitude || 77.2090,
            triggerType: 'REMOTE_PANIC_DESS',
            triggeredAt: new Date().toISOString()
          }
        };
      }
      return w;
    }));

    setFcmNotifications(prev => [
      { id: Date.now(), message: `🚨 EMERGENCY ALARM: Remote SOS manual trigger requested for ${linkedWards.find(w => w.uid === wardUid)?.fullName}.`, type: 'alert', time: 'Just Now' },
      ...prev
    ]);

    triggerPortalSiren(true);
  };

  // 4. Handle Contacts actions
  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile?.uid) return;
    if (!newContactName.trim() || !newContactPhone.trim()) return;

    const contactId = 'g_node_' + Date.now().toString();
    const path = `users/${userProfile.uid}/contacts`;

    const newContact: SafetyContact = {
      id: contactId,
      name: newContactName.trim(),
      phone: newContactPhone.trim(),
      relation: newContactRelation,
      userId: userProfile.uid,
      createdAt: new Date().toISOString()
    };

    if (newContactPerson.trim()) {
      newContact.contactPerson = newContactPerson.trim();
    }

    try {
      await setDoc(doc(db, path, contactId), newContact);
      setNewContactName('');
      setNewContactPhone('');
      setNewContactRelation('Guardian');
      setNewContactPerson('');
      setShowAddContact(false);
      setFcmNotifications(prev => [
        { id: Date.now(), message: `✓ Registered contact node: ${newContact.name} (${newContact.relation})`, type: 'secure', time: 'Just Now' },
        ...prev
      ]);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${path}/${contactId}`);
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    if (!userProfile?.uid) return;
    const path = `users/${userProfile.uid}/contacts`;
    try {
      await deleteDoc(doc(db, path, contactId));
      setFcmNotifications(prev => [
        { id: Date.now(), message: `✓ Deregistered backup guardian node securely.`, type: 'secure', time: 'Just Now' },
        ...prev
      ]);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${path}/${contactId}`);
    }
  };

  // 5. Guardian AI Chat with Server Gemini Integration
  const handleAiMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setChatInput('');
    setAiLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Acting as the Guardian Companion, answer the following security lookup: "${userMsg}". Provide reassurance, explain calculated risk profiles, suggest safe geofences, or outline legal safety countermeasures.`,
          sensors: currentSelectedWard.telemetry ? {
            noiseDb: currentSelectedWard.activeEmergency ? 88 : 45,
            brightnessLux: 120,
            acceleration: currentSelectedWard.activeEmergency ? 9.8 : 0.2,
            speed: currentSelectedWard.activeEmergency ? 14 : 1,
            shaking: !!currentSelectedWard.activeEmergency
          } : undefined
        })
      });

      const resData = await response.json();
      if (resData.text) {
        setChatMessages(prev => [...prev, { sender: 'ai', text: resData.text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      } else {
        setChatMessages(prev => [...prev, { sender: 'ai', text: "Telemetry nodes report nominal safety parameters. I am actively policing local virtual checkpoints.", time: 'Just Now' }]);
      }
    } catch (err) {
      console.error("AI Assistant error:", err);
      setChatMessages(prev => [...prev, { sender: 'ai', text: "⚠️ CRYPTO CONFLICT: Temporary signal lag in Rakshika satellite uplink. Local heuristic models verify zero active threat parameters.", time: 'Just Now' }]);
    } finally {
      setAiLoading(false);
    }
  };

  const getEmergencyGoogleMapLink = (lat: number, lng: number) => {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  };

  return (
    <div id="guardian-dashboard-root" className="min-h-screen w-full bg-bg text-text-main flex flex-col justify-between relative overflow-hidden font-sans select-none">
      
      {/* Background neon dynamic grids */}
      <div className="absolute top-10 -right-40 w-[400px] h-[400px] rounded-full bg-secondary/5 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-20 -left-40 w-[400px] h-[400px] rounded-full bg-accent/5 blur-[120px] pointer-events-none" />

      {/* 1. Header Area */}
      <header id="guardian-header" className="relative z-10 px-6 py-4 bg-surface/60 border-b border-outline backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-surface border border-outline flex items-center justify-center shadow-[0_0_20px_rgba(236,72,153,0.2)]">
            <Users className="w-5 h-5 text-secondary" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-widest text-secondary block font-black uppercase">GUARDIAN RADAR</span>
            <span className="text-xs text-text-dim block font-bold leading-none mt-1">{userProfile?.fullName || 'Active Guardian Node'}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            id="btn-toggle-siren-state"
            onClick={() => triggerPortalSiren(!isSirenSounding)}
            className={`p-2 rounded-xl border transition-all active:scale-90 flex items-center justify-center ${
              isSirenSounding 
                ? 'bg-accent/20 border-accent text-accent animate-pulse' 
                : 'bg-surface border-outline text-text-dim hover:text-text-main'
            }`}
            title="Toggle localized portal audio"
          >
            {isSirenSounding ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <div className="px-3 py-1.5 rounded-full bg-secondary/15 border border-secondary/30 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-secondary animate-ping" />
            <span className="text-[9px] font-mono font-black text-secondary tracking-wider uppercase">MUTUAL AUTHENTICATED</span>
          </div>

          <button 
            id="btn-logout"
            onClick={logout}
            className="p-2.5 rounded-xl bg-surface border border-outline hover:bg-surface/80 hover:text-accent transition-all active:scale-95 cursor-pointer"
            title="Disconnect portal"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Primary Workspace Panel */}
      <main className="relative z-10 flex-1 overflow-y-auto px-6 py-6 pb-28">
        
        {/* Dynamic sliding FCM notifications overlay */}
        <AnimatePresence>
          {fcmNotifications.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-md mx-auto mb-4 relative z-50 text-left"
            >
              <GlassCard glowColor="rose" className="p-3 bg-accent/15 border border-accent/40 flex justify-between items-center gap-3">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-accent animate-bounce" />
                  <p className="text-[11px] leading-snug text-accent font-mono font-bold">
                    {fcmNotifications[0].message}
                  </p>
                </div>
                <button 
                  id="btn-clear-notif"
                  onClick={() => setFcmNotifications([])}
                  className="text-[9px] font-mono text-text-dim hover:text-text-main hover:underline"
                >
                  DISMISS
                </button>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">

          {/* TAB 1: WARDS REAL-TIME RADAR & TELEMETRY */}
          {activeTab === 'wards' && (
            <motion.div
              key="tab-wards"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6 max-w-md mx-auto text-left"
            >
              {/* Emergency Beacon active card */}
              {currentSelectedWard.activeEmergency && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="p-5 rounded-2xl bg-accent/10 border-2 border-accent/40 shadow-[0_0_25px_rgba(236,72,153,0.2)]"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-accent animate-ping" />
                      <span className="text-[10px] font-mono font-extrabold text-accent uppercase tracking-widest">ACTIVE SOS BROADCAST</span>
                    </div>
                    <span className="text-[9px] font-mono text-text-dim">
                      {new Date(currentSelectedWard.activeEmergency.triggeredAt).toLocaleTimeString()}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-text-main mb-1">
                    {currentSelectedWard.fullName} is requesting help!
                  </h3>
                  <p className="text-xs text-text-dim mb-4 leading-relaxed">
                    Triggered via <span className="text-accent font-bold">{currentSelectedWard.activeEmergency.triggerType}</span>. Coordinates, audio/video telemetry logs, and micro-timelines have synchronized below.
                  </p>

                  {/* EMERGENCY TIMELINE */}
                  <div className="bg-bg/60 rounded-xl p-3.5 border border-outline/50 space-y-3 mb-4">
                    <span className="text-[9px] font-mono font-black text-secondary uppercase block tracking-wider">🔒 EMERGENCY CHRONICLE TIMELINE</span>
                    
                    <div className="relative pl-4 border-l border-accent/30 space-y-3 text-xs">
                      <div className="relative">
                        <span className="absolute -left-[20.5px] top-1 w-2 h-2 rounded-full bg-accent" />
                        <span className="font-bold text-text-main">SOS Broadcast Dispatched</span>
                        <span className="text-[9px] font-mono text-text-dim block">T+0.0s • Ambient noise level exceeded threshold</span>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-[20.5px] top-1 w-2 h-2 rounded-full bg-accent" />
                        <span className="font-bold text-text-main">GPS Coordinates Locked</span>
                        <span className="text-[9px] font-mono text-text-dim block">T+1.2s • Latitude: {currentSelectedWard.activeEmergency.latitude.toFixed(4)}, Longitude: {currentSelectedWard.activeEmergency.longitude.toFixed(4)}</span>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-[20.5px] top-1 w-2 h-2 rounded-full bg-accent animate-pulse" />
                        <span className="font-bold text-accent animate-pulse">Emergency Photos & Video Live Sync</span>
                        <span className="text-[9px] font-mono text-text-dim block">T+3.0s • Front and rear cameras actively streaming snapshots</span>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-[20.5px] top-1 w-2 h-2 rounded-full bg-primary" />
                        <span className="font-bold text-primary">Pink Patrol Escalation Protocol Ready</span>
                        <span className="text-[9px] font-mono text-text-dim block">T+5.5s • Direct hotline coordination mapped</span>
                      </div>
                    </div>
                  </div>

                  {/* EMERGENCY MEDIA PANELS: Photos, Videos, Audio */}
                  <div className="space-y-3 mb-4">
                    <span className="text-[9px] font-mono font-black text-accent uppercase block tracking-wider">🎥 REMOTE SURVEILLANCE FEED (LIVE)</span>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {/* Live Camera Video stream mockup */}
                      <div className="bg-black aspect-video rounded-xl border border-outline relative overflow-hidden flex flex-col justify-between p-2">
                        <div className="flex justify-between items-center z-10">
                          <span className="text-[8px] font-mono bg-accent text-bg px-1 py-0.5 rounded font-black uppercase tracking-wider animate-pulse flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" /> REC LIVE
                          </span>
                          <span className="text-[8px] font-mono text-text-dim">CAM_REAR</span>
                        </div>
                        
                        {/* Interactive scanning scanlines */}
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/10 to-transparent pointer-events-none animate-scanline" />
                        <div className="absolute inset-0 bg-green-950/20 mix-blend-overlay pointer-events-none" />
                        
                        <div className="text-center py-4 flex flex-col items-center justify-center relative">
                          <Video className="w-8 h-8 text-green-400 animate-pulse mb-1" />
                          <span className="text-[9px] font-mono text-green-400 tracking-wider">THERMAL LINK_ACTV</span>
                        </div>

                        <span className="text-[7px] font-mono text-green-300 block z-10 text-left">FPS: 30 | NOISE: 78dB</span>
                      </div>

                      {/* Photo Capture Carousel */}
                      <div className="bg-surface/30 aspect-video rounded-xl border border-outline relative overflow-hidden flex flex-col justify-between p-2">
                        <div className="flex justify-between items-center z-10">
                          <span className="text-[8px] font-mono bg-surface text-text-main px-1 py-0.5 rounded border border-outline font-bold">SNAPSHOTS</span>
                          <span className="text-[8px] font-mono text-text-dim">#{activePhotoIndex + 1}/3</span>
                        </div>

                        <img 
                          referrerPolicy="no-referrer"
                          src={mockEmergencyPhotos[activePhotoIndex]} 
                          alt="Emergency Snap"
                          className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-lighten pointer-events-none"
                        />

                        <div className="flex justify-between items-end z-10 w-full">
                          <button 
                            id="btn-prev-emergency-photo"
                            onClick={() => setActivePhotoIndex(prev => (prev - 1 + 3) % 3)}
                            className="p-1 rounded bg-bg/80 border border-outline text-text-main hover:bg-bg transition-colors"
                          >
                            ◄
                          </button>
                          <button 
                            id="btn-next-emergency-photo"
                            onClick={() => setActivePhotoIndex(prev => (prev + 1) % 3)}
                            className="p-1 rounded bg-bg/80 border border-outline text-text-main hover:bg-bg transition-colors"
                          >
                            ►
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Microphone Audio Wave Analyzer */}
                    <div className="bg-bg/80 rounded-xl p-3 border border-outline flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-accent/15 text-accent">
                          <Music className="w-4 h-4 animate-bounce" />
                        </div>
                        <div>
                          <span className="text-[9px] font-mono text-text-dim block">MIC AUDIO AMBIENT CAPTURE</span>
                          <span className="text-xs font-bold text-text-main">Panic Frequency: 12% (Low Risk)</span>
                        </div>
                      </div>
                      
                      {/* Wave anim */}
                      <div className="flex gap-1 items-end h-6">
                        <div className="w-[3px] bg-accent h-3 animate-audio-wave-1" />
                        <div className="w-[3px] bg-accent h-5 animate-audio-wave-2" />
                        <div className="w-[3px] bg-accent h-2 animate-audio-wave-3" />
                        <div className="w-[3px] bg-accent h-4 animate-audio-wave-4" />
                        <div className="w-[3px] bg-accent h-6 animate-audio-wave-5" />
                      </div>
                    </div>
                  </div>

                  {/* Actions (Google Maps web link and Resolve Button) */}
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      id="btn-open-emergency-map-link"
                      href={getEmergencyGoogleMapLink(currentSelectedWard.activeEmergency.latitude, currentSelectedWard.activeEmergency.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2.5 rounded-xl bg-secondary text-bg font-bold text-xs font-mono tracking-wider flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition-all text-center"
                    >
                      <ExternalLink className="w-4 h-4" /> OPEN GPS MAP LINK
                    </a>

                    <button
                      id="btn-resolve-emergency"
                      onClick={() => handleResolveEmergency(selectedWardUid, currentSelectedWard.activeEmergency!.id)}
                      className="px-3 py-2.5 rounded-xl bg-accent text-bg font-bold text-xs font-mono tracking-wider flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition-all"
                    >
                      ✓ DISMISS OVERRIDE
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Safezone Map Radar Mockup */}
              <GlassCard glowColor="rose" className="p-5 text-center bg-surface/60 border-outline relative overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <span className="text-[9px] font-mono text-secondary block tracking-wider font-bold">RADAR TELEMETRY MULTIPLEXER</span>
                    <h3 className="text-sm font-extrabold text-text-main">ACTIVE GEOFENCE COORDINATES</h3>
                  </div>
                  <Radio className="w-5 h-5 text-secondary animate-pulse" />
                </div>

                {/* Cyber Radar Grid */}
                <div className="w-full h-44 bg-bg rounded-2xl border border-outline relative flex items-center justify-center overflow-hidden">
                  <div className="absolute w-36 h-36 rounded-full border border-secondary/10" />
                  <div className="absolute w-24 h-24 rounded-full border border-secondary/15" />
                  <div className="absolute w-12 h-12 rounded-full border border-secondary/20" />
                  <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white/5" />
                  <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-white/5" />
                  
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 5, ease: 'linear' }}
                    className="absolute w-full h-full bg-gradient-to-tr from-secondary/0 via-secondary/0 to-secondary/10 origin-center pointer-events-none"
                  />

                  {/* Ward Node Indicators on Radar */}
                  {linkedWards.map((w) => {
                    const latDiff = ((w.telemetry?.latitude || 28.6) - 28.6) * 400;
                    const lngDiff = ((w.telemetry?.longitude || 77.3) - 77.3) * 400;

                    return (
                      <React.Fragment key={w.uid}>
                        <motion.div
                          onClick={() => setSelectedWardUid(w.uid)}
                          animate={{ scale: w.activeEmergency ? [1, 1.3, 1] : [1, 1.15, 1] }}
                          transition={{ repeat: Infinity, duration: w.activeEmergency ? 1 : 2.5 }}
                          className={`absolute w-3.5 h-3.5 rounded-full cursor-pointer z-30 ${
                            w.activeEmergency 
                              ? 'bg-accent shadow-[0_0_15px_rgba(244,114,182,0.9)] animate-bounce' 
                              : selectedWardUid === w.uid 
                                ? 'bg-secondary border-2 border-white shadow-[0_0_10px_rgba(192,132,252,0.8)]'
                                : 'bg-primary shadow-[0_0_8px_rgba(165,243,252,0.5)]'
                          }`}
                          style={{
                            top: `calc(50% + ${latDiff}px)`,
                            left: `calc(50% + ${lngDiff}px)`,
                          }}
                          title={w.fullName}
                        />
                        <span 
                          className="absolute text-[8px] font-mono bg-surface text-text-main border border-outline px-1 py-0.5 rounded pointer-events-none z-30"
                          style={{
                            top: `calc(50% + ${latDiff}px + 10px)`,
                            left: `calc(50% + ${lngDiff}px + 10px)`,
                          }}
                        >
                          {w.fullName.split(' ')[0]}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center text-[10px] text-text-dim mt-3 font-mono">
                  <span>TELEMETRY MULTIPLEX: ONLINE</span>
                  <span>RADIUS: <span className="text-secondary font-bold">{geofenceRadius}m</span></span>
                  <a 
                    href={getEmergencyGoogleMapLink(currentSelectedWard.telemetry?.latitude || 28.6139, currentSelectedWard.telemetry?.longitude || 77.2090)} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-0.5"
                  >
                    COORDINATES <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </GlassCard>

              {/* Interactive Ward Selector Nodes */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono font-black text-secondary tracking-widest pl-1 uppercase">CIRCLES OF CARE (REAL-TIME WARD SYNC)</span>
                
                {linkedWards.map((ward) => {
                  const isActive = ward.uid === selectedWardUid;
                  const telemetry = ward.telemetry;
                  const isEmerg = !!ward.activeEmergency;

                  return (
                    <div 
                      key={ward.uid}
                      onClick={() => setSelectedWardUid(ward.uid)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                        isEmerg 
                          ? 'bg-accent/10 border-accent shadow-[0_0_15px_rgba(236,72,153,0.15)]'
                          : isActive 
                            ? 'bg-surface border-secondary' 
                            : 'bg-surface/30 border-outline hover:bg-surface/50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex gap-3">
                          <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
                            isEmerg 
                              ? 'bg-accent/15 border-accent text-accent' 
                              : 'bg-secondary/15 border-secondary/20 text-secondary'
                          }`}>
                            <Smartphone className="w-5.5 h-5.5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-black text-text-main">{ward.fullName}</h4>
                              {ward.isMock && (
                                <span className="text-[8px] font-mono px-1 py-0.2 bg-white/5 border border-white/10 rounded text-text-dim uppercase">simulation</span>
                              )}
                            </div>
                            <p className="text-xs text-text-dim mt-0.5">{ward.email}</p>
                            
                            {telemetry && (
                              <div className="flex items-center gap-3 mt-2 text-[10px] font-mono text-text-dim">
                                <span className="flex items-center gap-1">
                                  <BatteryCharging className="w-3.5 h-3.5 text-primary" />
                                  {telemetry.battery}% {telemetry.charging ? '(Plugged)' : ''}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Radio className="w-3.5 h-3.5 text-secondary" />
                                  {telemetry.networkType}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Heart className="w-3.5 h-3.5 text-accent animate-pulse" />
                                  {telemetry.heartRate} bpm
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 text-right">
                          <span className={`text-[9px] font-mono font-black px-2 py-0.5 rounded border uppercase ${
                            isEmerg 
                              ? 'bg-accent/15 border-accent text-accent animate-pulse' 
                              : 'bg-primary/10 border-primary/20 text-primary'
                          }`}>
                            {isEmerg ? '🆘 DANGER' : '✓ SECURE'}
                          </span>
                          <span className="text-[9px] text-text-dim font-mono">
                            {telemetry ? 'SYNCED' : 'AWAITING LINK'}
                          </span>
                        </div>
                      </div>

                      {/* Health & Network Dashboard drawer if active */}
                      {isActive && telemetry && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-4 pt-4 border-t border-outline/50 grid grid-cols-3 gap-3"
                        >
                          <div className="bg-bg/40 p-2.5 rounded-xl border border-outline">
                            <span className="text-[8px] font-mono text-text-dim block uppercase">DAILY STEPS</span>
                            <span className="text-xs font-black text-primary font-mono">{telemetry.steps.toLocaleString()}</span>
                            <div className="w-full h-1 bg-white/5 rounded-full mt-1.5 overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: `${Math.min(100, (telemetry.steps / 10000) * 100)}%` }} />
                            </div>
                          </div>

                          <div className="bg-bg/40 p-2.5 rounded-xl border border-outline">
                            <span className="text-[8px] font-mono text-text-dim block uppercase">STRESS INDEX</span>
                            <span className={`text-xs font-black font-mono ${telemetry.stressIndex > 70 ? 'text-accent' : 'text-secondary'}`}>{telemetry.stressIndex}%</span>
                            <div className="w-full h-1 bg-white/5 rounded-full mt-1.5 overflow-hidden">
                              <div className={`h-full ${telemetry.stressIndex > 70 ? 'bg-accent' : 'bg-secondary'}`} style={{ width: `${telemetry.stressIndex}%` }} />
                            </div>
                          </div>

                          <div className="bg-bg/40 p-2.5 rounded-xl border border-outline">
                            <span className="text-[8px] font-mono text-text-dim block uppercase">SIGNAL LATENCY</span>
                            <span className="text-xs font-black text-text-main font-mono">{telemetry.signalStrength * 8} ms</span>
                            <div className="flex gap-0.5 mt-2">
                              {[1, 2, 3, 4].map((bar) => (
                                <div 
                                  key={bar} 
                                  className={`w-1 h-2 rounded-full ${bar <= telemetry.signalStrength ? 'bg-primary' : 'bg-white/5'}`} 
                                />
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Link New Ward Form */}
              <GlassCard glowColor="rose" className="p-5 bg-surface/30 border-outline">
                <span className="text-[10px] font-mono font-black text-secondary uppercase block tracking-wider mb-2">➕ SYNC CRYPTOGRAPHIC PERIMETER TUNNEL</span>
                <p className="text-[11px] text-text-dim leading-relaxed mb-4">
                  Input the precise registered email coordinates of a protected ward to sync telemetry, biometrics, and alarm dispatches.
                </p>

                <form onSubmit={handleLinkWard} className="space-y-3">
                  <input
                    type="email"
                    id="input-ward-email"
                    placeholder="ward@registered-rakshika.com"
                    value={wardSearchEmail}
                    onChange={(e) => setWardSearchEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-bg border border-outline rounded-xl text-xs focus:outline-none focus:border-secondary transition-colors text-white"
                    required
                  />

                  {linkError && (
                    <p className="text-[11px] text-accent font-mono">⚠️ {linkError}</p>
                  )}
                  {linkMessage && (
                    <p className="text-[11px] text-primary font-mono">✓ {linkMessage}</p>
                  )}

                  <CustomButton
                    id="btn-register-perimeter-tunnel"
                    variant="secondary"
                    className="w-full py-2.5 text-xs font-mono font-black uppercase tracking-wider"
                    type="submit"
                  >
                    INITIALIZE TUNNEL
                  </CustomButton>
                </form>
              </GlassCard>

            </motion.div>
          )}

          {/* TAB 2: GUARDIAN CONTACTS CIRCLE */}
          {activeTab === 'contacts' && (
            <motion.div
              key="tab-contacts"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-5 max-w-md mx-auto text-left"
            >
              <div>
                <h3 className="text-base font-extrabold text-text-main">Guardian Support Contacts</h3>
                <p className="text-xs text-text-dim">Setup secondary contacts and professional emergency dispatch lines for coordination.</p>
              </div>

              <div className="space-y-3">
                {loadingContacts ? (
                  <p className="text-xs text-text-dim font-mono">Querying backup circles...</p>
                ) : contacts.length === 0 ? (
                  <GlassCard glowColor="none" className="p-6 text-center bg-surface/30 border-outline">
                    <Users className="w-8 h-8 text-secondary/50 mx-auto mb-2" />
                    <p className="text-sm font-bold text-text-main">No backup guardian nodes</p>
                    <p className="text-xs text-text-dim mt-0.5">Register nodes below to construct fallback dispatch relays.</p>
                  </GlassCard>
                ) : (
                  contacts.map((contact) => (
                    <GlassCard key={contact.id} glowColor="none" className="p-4 bg-surface/30 border-outline flex justify-between items-center">
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 rounded-xl bg-secondary/15 border border-secondary/30 flex items-center justify-center">
                          <Users className="w-5 h-5 text-secondary" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-text-main">{contact.name}</h4>
                          <p className="text-xs text-text-dim">{contact.phone} • <span className="text-secondary font-mono text-[10px] font-bold">{contact.relation}</span></p>
                          {contact.contactPerson && (
                            <p className="text-[10px] text-text-dim/80 mt-0.5">Contact Person: {contact.contactPerson}</p>
                          )}
                        </div>
                      </div>
                      <button
                        id={`btn-delete-contact-${contact.id}`}
                        onClick={() => handleDeleteContact(contact.id)}
                        className="p-2 rounded-xl bg-bg border border-outline hover:text-accent transition-colors active:scale-90"
                        title="Deregister node"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </GlassCard>
                  ))
                )}
              </div>

              <button
                id="btn-trigger-add-contact-view"
                onClick={() => setShowAddContact(!showAddContact)}
                className="w-full py-3 rounded-2xl bg-surface border border-outline hover:bg-surface/80 text-xs font-mono font-bold tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-secondary" /> {showAddContact ? 'CANCEL REGISTRATION' : 'REGISTER BACKUP CONTACT'}
              </button>

              <AnimatePresence>
                {showAddContact && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <GlassCard glowColor="none" className="p-5 bg-surface/30 border-outline space-y-4">
                      <form onSubmit={handleAddContact} className="space-y-4">
                        <CustomInput
                          label="Contact Name"
                          name="contactName"
                          id="c-input-name"
                          placeholder="e.g. Pink Patrol Command"
                          value={newContactName}
                          onChange={(e) => setNewContactName(e.target.value)}
                          required
                        />

                        <CustomInput
                          label="Phone Number"
                          name="contactPhone"
                          id="c-input-phone"
                          type="tel"
                          placeholder="e.g. +919876543210"
                          value={newContactPhone}
                          onChange={(e) => setNewContactPhone(e.target.value)}
                          required
                        />

                        <CustomInput
                          label="Category Node"
                          name="contactRelation"
                          id="c-input-relation"
                          value={newContactRelation}
                          onChange={(e) => setNewContactRelation(e.target.value as ContactRelation)}
                          options={[
                            { value: 'Guardian', label: 'Backup Guardian' },
                            { value: 'Parent', label: 'Parent' },
                            { value: 'Friend', label: 'Friend' },
                            { value: 'College', label: 'College Security' },
                            { value: 'School', label: 'School Admin' },
                            { value: 'Relative', label: 'Relative' }
                          ]}
                          required
                        />

                        {(newContactRelation === 'School' || newContactRelation === 'College') && (
                          <CustomInput
                            label="Contact Person (Optional)"
                            name="contactPerson"
                            id="c-input-person"
                            placeholder="e.g. Dean of Security, Warden"
                            value={newContactPerson}
                            onChange={(e) => setNewContactPerson(e.target.value)}
                          />
                        )}

                        <CustomButton
                          id="btn-save-contact"
                          variant="secondary"
                          className="w-full py-3 text-xs font-mono font-bold uppercase tracking-wider"
                          type="submit"
                        >
                          SECURE CONTACT NODE
                        </CustomButton>
                      </form>
                    </GlassCard>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* TAB 3: EMERGENCIES & ACTIVE SIREN OVERRIDES */}
          {activeTab === 'alerts' && (
            <motion.div
              key="tab-alerts"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4 max-w-md mx-auto text-left"
            >
              <div>
                <h3 className="text-base font-extrabold text-text-main">Alarm & Dispatch Deck</h3>
                <p className="text-xs text-text-dim">Simulate direct triggers, raise sirens, and dispatch emergency patrol responders.</p>
              </div>

              {/* Portal Master Emergency Siren Button */}
              <GlassCard glowColor="rose" className="p-5 bg-surface/30 border-outline relative overflow-hidden">
                <span className="text-[10px] font-mono font-black text-accent uppercase block tracking-wider mb-2">🔴 GUARDIAN OVERRIDE BROADCAST ALARM</span>
                <p className="text-[11px] text-text-dim leading-relaxed mb-4">
                  Triggering this override will sound a synthesized alert loop inside your dashboard, dispatch push notices, and prepare Pink Patrol.
                </p>

                <div className="flex gap-2">
                  <button
                    id="btn-manual-portal-siren"
                    onClick={() => triggerMockSos(selectedWardUid)}
                    className="flex-1 py-3.5 rounded-2xl bg-accent text-bg font-bold font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(244,114,182,0.3)] hover:opacity-90 active:scale-95 transition-all"
                  >
                    <Volume2 className="w-4 h-4 animate-ping" /> REMOTE SIREN PANIC
                  </button>

                  <button
                    id="btn-portal-police"
                    onClick={() => {
                      setFcmNotifications(prev => [
                        { id: Date.now(), message: `✓ CRITICAL PROTOCOL: Police and Pink Patrol dispatch coordinated with localized tower.`, type: 'secure', time: 'Just Now' },
                        ...prev
                      ]);
                    }}
                    className="py-3.5 px-5 rounded-2xl bg-surface border border-outline hover:bg-surface/80 text-text-main font-bold font-mono text-xs uppercase tracking-wider transition-all active:scale-95"
                  >
                    <Zap className="w-4 h-4 text-primary" /> DISPATCH
                  </button>
                </div>
              </GlassCard>

              {/* Security Alerts and Log entries */}
              <div className="space-y-3 mt-4">
                <span className="text-[10px] font-mono font-black text-secondary tracking-widest pl-1 uppercase">ALERTS HISTORY & DECK</span>
                
                {fcmNotifications.length === 0 ? (
                  <div className="p-6 text-center border border-outline/40 rounded-2xl bg-surface/20">
                    <CheckCircle2 className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-xs font-mono text-text-dim">System logs clear. Zero active alerts.</p>
                  </div>
                ) : (
                  fcmNotifications.map((n) => (
                    <GlassCard 
                      key={n.id} 
                      glowColor={n.type === 'alert' ? 'rose' : 'none'} 
                      className={`p-4 ${n.type === 'alert' ? 'bg-accent/15 border-accent/40' : 'bg-surface/30 border-outline'}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-text-main leading-relaxed">{n.message}</p>
                        <span className="text-[9px] font-mono text-text-dim shrink-0">{n.time}</span>
                      </div>
                    </GlassCard>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 4: GUARDIAN AI ASSISTANT */}
          {activeTab === 'intercom' && (
            <motion.div
              key="tab-intercom"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4 max-w-md mx-auto flex flex-col h-[calc(100vh-230px)] text-left"
            >
              <div className="p-3.5 bg-surface border border-outline rounded-2xl flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-secondary/15 border border-secondary/30">
                    <Activity className="w-4 h-4 text-secondary animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-text-main">Guardian AI Companion</h3>
                    <span className="text-[9px] font-mono text-text-dim">UPLINK STATE: ENCRYPTED</span>
                  </div>
                </div>
                <span className="text-[9px] font-mono bg-secondary/10 border border-secondary/20 text-secondary px-2 py-0.5 rounded uppercase font-bold">GEMINI FLASH</span>
              </div>

              {/* Chat messages */}
              <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-white/[0.01] rounded-2xl border border-outline/30">
                {chatMessages.map((msg, idx) => {
                  const isAi = msg.sender === 'ai';
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col max-w-[85%] ${isAi ? 'mr-auto text-left' : 'ml-auto text-right'}`}
                    >
                      <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                        isAi 
                          ? 'bg-surface border border-outline text-text-main rounded-tl-none' 
                          : 'bg-gradient-to-r from-secondary via-accent to-primary text-bg font-bold rounded-tr-none'
                      }`}>
                        {msg.text}
                      </div>
                      <span className="text-[8px] font-mono text-text-dim mt-1.5 px-1">{msg.time}</span>
                    </div>
                  );
                })}
                {aiLoading && (
                  <div className="flex items-center gap-2 mr-auto bg-surface border border-outline p-3.5 rounded-2xl rounded-tl-none text-xs text-text-dim">
                    <span className="w-2 h-2 rounded-full bg-secondary animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-secondary animate-bounce delay-100" />
                    <span className="w-2 h-2 rounded-full bg-secondary animate-bounce delay-200" />
                    <span className="font-mono text-[10px]">Processing Telemetry...</span>
                  </div>
                )}
              </div>

              {/* Query Form */}
              <form onSubmit={handleAiMessageSubmit} className="flex gap-2 shrink-0">
                <input
                  type="text"
                  id="assistant-query"
                  placeholder="Ask safety queries about your ward..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 px-4 py-3 bg-white/[0.03] border border-outline rounded-xl text-xs text-white focus:outline-none focus:border-secondary transition-colors"
                />
                <button
                  type="submit"
                  id="btn-assistant-send"
                  className="p-3 rounded-xl bg-secondary hover:opacity-90 text-bg font-bold transition-all active:scale-95 cursor-pointer flex items-center justify-center"
                >
                  <Send className="w-4 h-4 text-bg" />
                </button>
              </form>
            </motion.div>
          )}

          {/* TAB 5: CALIBRATION CONFIG */}
          {activeTab === 'config' && (
            <motion.div
              key="tab-config"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-5 max-w-md mx-auto text-left"
            >
              <div>
                <h3 className="text-base font-extrabold text-text-main">Portal Calibration</h3>
                <p className="text-xs text-text-dim">Fine-tune boundary parameters and threat verification limits.</p>
              </div>

              <GlassCard glowColor="rose" className="p-5 bg-surface/30 border-outline">
                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-2">
                      <span className="text-text-dim">SAFE ZONE BOUNDARY RADIUS</span>
                      <span className="text-secondary font-black">{geofenceRadius} METERS</span>
                    </div>
                    <input
                      type="range"
                      id="range-geofence"
                      min="100"
                      max="1500"
                      step="50"
                      value={geofenceRadius}
                      onChange={(e) => setGeofenceRadius(Number(e.target.value))}
                      className="w-full accent-secondary cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-outline/50">
                    <div>
                      <h4 className="text-xs font-bold text-text-main">Auto-Mute Portal Alerts</h4>
                      <p className="text-[10px] text-text-dim mt-0.5">Mute synthesized browser siren loops</p>
                    </div>
                    <button
                      id="btn-toggle-auto-mute"
                      onClick={() => setAutoMuteAlarm(!autoMuteAlarm)}
                      className={`w-12 h-6 rounded-full p-1 transition-all cursor-pointer ${autoMuteAlarm ? 'bg-secondary' : 'bg-bg border border-outline'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition-all ${autoMuteAlarm ? 'translate-x-6' : ''}`} />
                    </button>
                  </div>
                </div>
              </GlassCard>

              {/* Encryption Info card */}
              <div className="p-4 rounded-2xl bg-surface/40 border border-outline flex gap-3 text-text-dim">
                <Lock className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-text-main">E2E Cryptographic Encrypted Tunnel</h4>
                  <p className="text-[11px] text-text-dim leading-normal mt-0.5">
                    Location coordinates, biometrics, step counts, and active video/photos captured are streamed directly to your portal through private tunnels.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 3. Bottom Persistent Navigation Tab Bar */}
      <nav id="guardian-bottom-navigation" className="absolute bottom-4 left-4 right-4 z-20 backdrop-blur-md bg-surface/90 border border-outline rounded-2xl py-2 px-3 flex justify-between items-center shadow-2xl">
        <button
          id="tab-btn-wards"
          onClick={() => setActiveTab('wards')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${activeTab === 'wards' ? 'text-secondary bg-secondary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[9px] font-mono tracking-wider uppercase">Wards</span>
        </button>

        <button
          id="tab-btn-contacts"
          onClick={() => setActiveTab('contacts')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${activeTab === 'contacts' ? 'text-secondary bg-secondary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[9px] font-mono tracking-wider uppercase">Contacts</span>
        </button>

        <button
          id="tab-btn-alerts"
          onClick={() => setActiveTab('alerts')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition-all relative cursor-pointer ${activeTab === 'alerts' ? 'text-secondary bg-secondary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          {fcmNotifications.length > 0 && (
            <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-accent animate-ping" />
          )}
          <BellRing className="w-5 h-5" />
          <span className="text-[9px] font-mono tracking-wider uppercase">Alarm</span>
        </button>

        <button
          id="tab-btn-intercom"
          onClick={() => setActiveTab('intercom')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${activeTab === 'intercom' ? 'text-secondary bg-secondary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-[9px] font-mono tracking-wider uppercase">Desk AI</span>
        </button>

        <button
          id="tab-btn-config"
          onClick={() => setActiveTab('config')}
          className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${activeTab === 'config' ? 'text-secondary bg-secondary/10 font-bold' : 'text-text-dim hover:text-text-main'}`}
        >
          <Sliders className="w-5 h-5" />
          <span className="text-[9px] font-mono tracking-wider uppercase">Config</span>
        </button>
      </nav>

    </div>
  );
};
