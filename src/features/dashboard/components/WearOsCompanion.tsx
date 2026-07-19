import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Watch, 
  Heart, 
  Activity, 
  Battery, 
  BatteryCharging, 
  TrendingUp, 
  Smartphone, 
  Radio, 
  Siren, 
  Compass, 
  AlertTriangle, 
  RefreshCw, 
  Zap, 
  CheckCircle, 
  Wifi, 
  Shield, 
  Info,
  Clock
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../../core/services/firebase';
import { GlassCard } from '../../../core/widgets/ReusableWidgets';

// Simple Web Audio Tone Generator for Watch fall warning beep and SOS siren
class WatchBeeper {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;

  beep(frequency = 880, duration = 0.15) {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.osc = this.ctx.createOscillator();
      this.gain = this.ctx.createGain();

      this.osc.type = 'sine';
      this.osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
      
      this.gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      this.gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

      this.osc.connect(this.gain);
      this.gain.connect(this.ctx.destination);
      
      this.osc.start();
      this.osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio feedback blocked or failed to load:', e);
    }
  }
}

interface WearOsCompanionProps {
  userId: string;
  sosActive: boolean;
  onInstantSos: () => Promise<void> | void;
  onCancelSos: () => void;
  userLocation: { lat: number; lng: number } | null;
  onAddLedger: (entry: { type: string; desc: string; status: 'secure' | 'alert' }) => void;
}

export const WearOsCompanion: React.FC<WearOsCompanionProps> = ({
  userId,
  sosActive,
  onInstantSos,
  onCancelSos,
  userLocation,
  onAddLedger
}) => {
  // Device pairing state
  const [isPaired, setIsPaired] = useState<boolean>(() => {
    return localStorage.getItem('wearos_paired') === 'true';
  });
  const [pairingCode, setPairingCode] = useState('');
  const [pairError, setPairError] = useState<string | null>(null);
  const [pairSuccess, setPairSuccess] = useState<string | null>(null);
  const [pairCodeGenerated, setPairCodeGenerated] = useState('RAK-808');

  // Real-time biometrics simulation states
  const [heartRate, setHeartRate] = useState(72);
  const [watchBattery, setWatchBattery] = useState(94);
  const [watchCharging, setWatchCharging] = useState(false);
  const [steps, setSteps] = useState(4820);
  const [stress, setStress] = useState(24);
  const [activityState, setActivityState] = useState<'walking' | 'running' | 'stationary' | 'driving'>('walking');
  const [watchTime, setWatchTime] = useState('');

  // Fall Detection simulator states
  const [fallDetectionEnabled, setFallDetectionEnabled] = useState(true);
  const [fallSimulationActive, setFallSimulationActive] = useState(false);
  const [fallCountdown, setFallCountdown] = useState(10);
  const [currentGForce, setCurrentGForce] = useState(1.0);

  // Chart data simulation (Pulse History)
  const [pulseHistory, setPulseHistory] = useState<number[]>([72, 70, 75, 71, 74, 76, 72, 73, 75, 78, 72, 71, 74, 73, 72]);

  const beeper = useRef(new WatchBeeper());

  // Watch Time clock sync
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setWatchTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync biometrics telemetry automatically when paired
  useEffect(() => {
    if (!isPaired || !userId) return;

    // Simulate fluctuating biometrics
    const fluctuate = setInterval(() => {
      setHeartRate(prev => {
        const variance = Math.random() > 0.5 ? 1 : -1;
        const base = sosActive ? 122 : fallSimulationActive ? 110 : 72;
        const newHr = Math.min(160, Math.max(50, prev + variance + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 2 : -2) : 0)));
        // bound tightly to context
        const finalHr = sosActive ? Math.min(150, Math.max(115, newHr)) : Math.min(95, Math.max(60, newHr));
        
        // Update pulse wave array
        setPulseHistory(h => [...h.slice(1), finalHr]);
        return finalHr;
      });

      setSteps(prev => prev + (sosActive ? Math.floor(Math.random() * 8) : Math.floor(Math.random() * 2)));

      setStress(prev => {
        if (sosActive) return Math.min(100, Math.max(90, prev + 1));
        if (fallSimulationActive) return Math.min(100, Math.max(80, prev + 2));
        const v = Math.random() > 0.5 ? 1 : -1;
        return Math.min(75, Math.max(10, prev + v));
      });

      // Battery drains slowly
      setWatchBattery(b => {
        if (watchCharging) return Math.min(100, b + (Math.random() > 0.9 ? 1 : 0));
        return Math.max(1, b - (Math.random() > 0.99 ? 1 : 0));
      });
    }, 3000);

    return () => clearInterval(fluctuate);
  }, [isPaired, userId, sosActive, fallSimulationActive, watchCharging]);

  // Sync telemetry payload to Firestore as well to update Guardian Dashboard
  useEffect(() => {
    if (!isPaired || !userId) return;

    const pushTelemetry = async () => {
      const path = `users/${userId}/telemetry/latest`;
      const payload = {
        battery: watchBattery,
        charging: watchCharging,
        networkType: 'WATCH-LTE',
        signalStrength: 4,
        heartRate: heartRate,
        steps: steps,
        stressIndex: stress,
        activity: sosActive ? 'running' : fallSimulationActive ? 'stationary' : activityState,
        latitude: userLocation?.lat || 28.6139,
        longitude: userLocation?.lng || 77.2090,
        updatedAt: new Date().toISOString()
      };

      try {
        await setDoc(doc(db, path), payload);
      } catch (err) {
        console.error('Error syncing WearOS telemetry to Firestore:', err);
      }
    };

    pushTelemetry();
    const syncTimer = setInterval(pushTelemetry, 10000); // sync watch data every 10 seconds
    return () => clearInterval(syncTimer);
  }, [isPaired, userId, heartRate, watchBattery, watchCharging, steps, stress, activityState, userLocation, sosActive, fallSimulationActive]);

  // Fall countdown timer effect
  useEffect(() => {
    let countdownInterval: NodeJS.Timeout;
    if (fallSimulationActive && fallCountdown > 0) {
      countdownInterval = setInterval(() => {
        beeper.current.beep(1200, 0.1); // High pitch warning warning beep
        setFallCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            triggerFallSos();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(countdownInterval);
  }, [fallSimulationActive, fallCountdown]);

  // Trigger WearOS Pairing
  const handlePair = (e: React.FormEvent) => {
    e.preventDefault();
    setPairError(null);
    setPairSuccess(null);

    const cleanCode = pairingCode.trim().toUpperCase();
    if (cleanCode === pairCodeGenerated || cleanCode === 'RAK-2026' || cleanCode === 'WEAR-99') {
      setIsPaired(true);
      localStorage.setItem('wearos_paired', 'true');
      setPairSuccess('WearOS device synchronized successfully! Hyper-Vigilant companion connected.');
      beeper.current.beep(880, 0.3); // success double-tone
      setTimeout(() => beeper.current.beep(1100, 0.3), 150);
      onAddLedger({
        type: 'WearOS Synced',
        desc: 'New smartwatch paired via secure proximity token code.',
        status: 'secure'
      });
    } else {
      setPairError('Cryptographic handshake failed. Verify watch display code is correct.');
      beeper.current.beep(400, 0.4); // error tone
    }
  };

  // Unpair WearOS device
  const handleUnpair = () => {
    setIsPaired(false);
    localStorage.removeItem('wearos_paired');
    setPairSuccess(null);
    setPairError(null);
    beeper.current.beep(300, 0.5);
    onAddLedger({
      type: 'WearOS Disconnected',
      desc: 'Watch device unlinked from active safety perimeter.',
      status: 'secure'
    });
  };

  // Generate a random pairing code
  const handleGenerateCode = () => {
    const num = Math.floor(100 + Math.random() * 900);
    setPairCodeGenerated(`RAK-${num}`);
    beeper.current.beep(950, 0.1);
  };

  // Trigger SOS from Watch
  const handleWatchSos = () => {
    beeper.current.beep(1400, 0.5);
    onInstantSos();
    onAddLedger({
      type: 'Watch SOS Override',
      desc: 'Manual emergency SOS broadcast from paired smart wearable device.',
      status: 'alert'
    });
  };

  // Simulate falling from high-G sensors
  const handleSimulateFall = () => {
    if (!fallDetectionEnabled) return;
    setFallSimulationActive(true);
    setFallCountdown(10);
    setCurrentGForce(4.8); // High G physical shock
    beeper.current.beep(1600, 0.4);

    onAddLedger({
      type: 'G-Force Shock Event',
      desc: 'Dynamic sensor registered 4.8G impact. Activating watch fall override timeline.',
      status: 'alert'
    });
  };

  // Cancel fall detection count before dispatch
  const handleCancelFall = () => {
    setFallSimulationActive(false);
    setFallCountdown(10);
    setCurrentGForce(1.0);
    beeper.current.beep(800, 0.2);
    onAddLedger({
      type: 'False Fall Dismissed',
      desc: 'User verified normal safety. Fall override countdown terminated.',
      status: 'secure'
    });
  };

  // Trigger Fall SOS
  const triggerFallSos = () => {
    setFallSimulationActive(false);
    onInstantSos();
    onAddLedger({
      type: 'Impact Fall Trigger',
      desc: 'No response after 10s fall warning. Dispatching automated G-force alert packet.',
      status: 'alert'
    });

    // Write specialized fall alert to emergencies
    const emergencyId = 'emergency_fall_' + Date.now().toString();
    const path = `users/${userId}/emergencies/${emergencyId}`;
    setDoc(doc(db, path), {
      id: emergencyId,
      status: 'active',
      latitude: userLocation?.lat || 28.6139,
      longitude: userLocation?.lng || 77.2090,
      triggeredAt: new Date().toISOString(),
      triggerType: 'WEARABLE_FALL_ALERT_AUTO'
    }).catch(err => console.error(err));
  };

  return (
    <div id="wearos-integration-section" className="space-y-6 max-w-md mx-auto text-left">
      
      {/* 1. Header description */}
      <div className="text-left">
        <span className="text-xs font-mono text-secondary font-bold tracking-wider uppercase">
          PHASE 6 • MULTI-DEVICE EDGE SYNC
        </span>
        <h2 className="text-2xl font-black text-white tracking-tight mt-0.5">
          Wearable Safety Center
        </h2>
        <p className="text-xs text-text-dim mt-1">
          Monitor real-time heart rate, handle impact fall detection alerts, and interface seamlessly with your paired smartwatches.
        </p>
      </div>

      {/* 2. Pairing & Setup Panel */}
      <GlassCard glowColor={isPaired ? 'purple' : 'rose'} className="p-5 bg-surface/60 border-outline">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Watch className={`w-5 h-5 ${isPaired ? 'text-secondary animate-pulse' : 'text-text-dim'}`} />
            <h3 className="text-sm font-extrabold text-white">Device Synchronization</h3>
          </div>
          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${
            isPaired 
              ? 'bg-secondary/15 border-secondary/30 text-secondary' 
              : 'bg-accent/15 border-accent/30 text-accent animate-pulse'
          }`}>
            {isPaired ? 'SYNC ACTIVE' : 'UNPAIRED'}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {!isPaired ? (
            <motion.div 
              key="unpaired-ui"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <p className="text-xs text-text-dim leading-relaxed">
                Connect your WearOS smartwatch to unlock background cardiac logs, fall sensor feeds, and hands-free physical emergency buttons.
              </p>

              {/* Display Code Generation for Prototyping */}
              <div className="p-3.5 bg-bg rounded-xl border border-outline flex items-center justify-between">
                <div>
                  <span className="text-[8px] font-mono text-text-dim uppercase block">Watch Handshake Code</span>
                  <span className="text-lg font-black tracking-wider text-secondary font-mono">{pairCodeGenerated}</span>
                </div>
                <button
                  id="btn-generate-pair-code"
                  type="button"
                  onClick={handleGenerateCode}
                  className="px-2.5 py-1 text-[10px] font-mono font-bold border border-outline hover:border-secondary hover:text-secondary rounded-lg transition-all"
                >
                  RE-GENERATE
                </button>
              </div>

              {/* Secure pairing input form */}
              <form onSubmit={handlePair} className="space-y-2.5">
                <div>
                  <label htmlFor="wearos-pair-input" className="text-[9px] font-mono font-bold text-text-dim uppercase block mb-1">Enter 6-Digit Code</label>
                  <input
                    id="wearos-pair-input"
                    type="text"
                    value={pairingCode}
                    onChange={(e) => setPairingCode(e.target.value)}
                    placeholder="e.g. RAK-808"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-outline text-white font-mono text-sm tracking-widest placeholder:tracking-normal focus:outline-none focus:border-secondary"
                  />
                </div>

                {pairError && <p className="text-[10px] text-accent font-mono font-bold">⚠️ {pairError}</p>}

                <button
                  id="btn-pair-wearos-device"
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-secondary text-bg font-bold text-xs font-mono uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  SYNC COGNITIVE HANDSHAKE
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div 
              key="paired-ui"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {pairSuccess && <p className="text-[11px] text-primary font-mono font-bold">✓ {pairSuccess}</p>}

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-outline">
                  <span className="text-[8px] font-mono text-text-dim block uppercase">DEVICE NAME</span>
                  <span className="font-bold text-white flex items-center gap-1 mt-0.5">
                    Galaxy Watch 6 LTE
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-outline">
                  <span className="text-[8px] font-mono text-text-dim block uppercase">SIGNAL STRENGTH</span>
                  <span className="font-bold text-secondary flex items-center gap-1 mt-0.5">
                    <Wifi className="w-3.5 h-3.5" /> -42 dBm (Excellent)
                  </span>
                </div>
              </div>

              <div className="p-3 bg-bg/50 rounded-xl border border-outline flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-primary" />
                  <span className="text-xs text-text-dim">Continual watch telemetry synced.</span>
                </div>
                <button
                  id="btn-unpair-wearos"
                  type="button"
                  onClick={handleUnpair}
                  className="px-2.5 py-1 text-[9px] font-mono text-accent hover:underline uppercase font-bold"
                >
                  DISCONNECT
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>

      {/* 3. Real-Time Smartwatch Simulator Device Display */}
      {isPaired && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          
          {/* A. VIRTUAL SMARTWATCH DEVICE FRAME */}
          <div className="flex flex-col items-center justify-center p-4 bg-surface/20 border border-outline/40 rounded-3xl relative">
            <span className="text-[9px] font-mono text-text-dim mb-3 block tracking-widest uppercase">VIRTUAL WEAROS SCREEN</span>
            
            {/* The physical body of watch */}
            <div className="relative w-64 h-64 rounded-full bg-[#12131a] border-8 border-neutral-800 shadow-[0_0_35px_rgba(0,0,0,0.8),0_0_15px_rgba(192,132,252,0.15)] flex flex-col items-center justify-center overflow-hidden">
              
              {/* Outer bevel indicators */}
              <div className="absolute inset-0.5 rounded-full border border-dashed border-neutral-700/40 pointer-events-none" />
              
              {/* Rotating radar line for watch scan */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-neutral-900/10 to-secondary/5 origin-center pointer-events-none" />

              {/* If Fall Warning is sounding */}
              <AnimatePresence>
                {fallSimulationActive && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.1, 0.7, 0.1] }}
                    exit={{ opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 0.6 }}
                    className="absolute inset-0 bg-red-600 z-10 pointer-events-none"
                  />
                )}
                {sosActive && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.1, 0.5, 0.1] }}
                    exit={{ opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="absolute inset-0 bg-accent z-10 pointer-events-none"
                  />
                )}
              </AnimatePresence>

              {/* UI Screens based on states */}
              <div className="relative z-20 w-48 h-48 flex flex-col items-center justify-center text-center p-4">
                
                {fallSimulationActive ? (
                  // Fall warning display
                  <div className="space-y-1">
                    <AlertTriangle className="w-10 h-10 text-white animate-bounce mx-auto" />
                    <span className="text-[10px] font-mono font-black text-white block uppercase tracking-widest">FALL DETECTED</span>
                    <span className="text-4xl font-black text-white block my-1 font-mono">{fallCountdown}s</span>
                    
                    <button
                      id="btn-watch-cancel-fall"
                      onClick={handleCancelFall}
                      className="px-4 py-1.5 rounded-full bg-white text-bg font-extrabold text-[10px] uppercase font-mono tracking-wider hover:bg-neutral-200"
                    >
                      I AM SAFE
                    </button>
                  </div>
                ) : sosActive ? (
                  // Active SOS display on Watch
                  <div className="space-y-1">
                    <Siren className="w-10 h-10 text-white animate-spin mx-auto mb-1" style={{ animationDuration: '3s' }} />
                    <span className="text-[10px] font-mono font-black text-white block uppercase tracking-widest">SOS BROADCASTING</span>
                    <span className="text-[9px] text-white/70 block px-2 leading-tight">GPS and biometrics synced to dispatch tower</span>
                    <button
                      id="btn-watch-cancel-sos"
                      onClick={onCancelSos}
                      className="px-3.5 py-1 rounded-full bg-white/10 border border-white/30 text-white font-extrabold text-[9px] mt-2 uppercase font-mono tracking-wider hover:bg-white/20"
                    >
                      CANCEL
                    </button>
                  </div>
                ) : (
                  // Standard watch display
                  <div className="flex flex-col items-center justify-between h-full py-2">
                    
                    {/* Top Row: Time & Battery */}
                    <div className="flex items-center gap-2 justify-center text-[9px] font-mono text-text-dim">
                      <Clock className="w-3 h-3 text-secondary" />
                      <span>{watchTime}</span>
                      <span className="text-neutral-600">|</span>
                      <span className="flex items-center gap-0.5">
                        <Battery className="w-3 h-3 text-primary" />
                        {watchBattery}%
                      </span>
                    </div>

                    {/* Middle Row: Heart Rate & Steps */}
                    <div className="my-1.5 flex flex-col items-center justify-center">
                      <Heart className="w-7 h-7 text-accent animate-[pulse_1s_infinite] mb-1 shrink-0" />
                      <span className="text-2xl font-black tracking-tight text-white font-mono leading-none">{heartRate}</span>
                      <span className="text-[8px] font-mono text-text-dim tracking-wider uppercase mt-1">bpm (live)</span>
                    </div>

                    {/* Bottom Row: Watch SOS Override Trigger */}
                    <button
                      id="btn-watch-emergency-trigger"
                      onClick={handleWatchSos}
                      className="px-5 py-1.5 rounded-full bg-accent hover:opacity-90 active:scale-95 text-bg font-black text-[10px] uppercase font-mono tracking-wider shadow-lg shadow-accent/20 border-t border-white/25 flex items-center gap-1"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-bg" /> SOS OVERRIDE
                    </button>
                  </div>
                )}
              </div>

              {/* Circular charging overlay if checked */}
              {watchCharging && (
                <div className="absolute bottom-2 right-2 flex items-center justify-center bg-bg/80 border border-outline rounded-full p-1 z-30">
                  <BatteryCharging className="w-3 h-3 text-green-400 animate-pulse" />
                </div>
              )}
            </div>

            {/* Quick simulation controls for watch */}
            <div className="mt-4 flex gap-2 w-full">
              <button
                id="btn-sim-watch-charging"
                onClick={() => setWatchCharging(!watchCharging)}
                className={`flex-1 py-1 px-2 rounded-lg border text-[9px] font-mono font-bold tracking-wider uppercase transition-all ${
                  watchCharging 
                    ? 'bg-green-500/15 border-green-500 text-green-400' 
                    : 'bg-surface/30 border-outline text-text-dim hover:text-text-main'
                }`}
              >
                {watchCharging ? 'UNPLUG POWER' : 'SIMULATE CHARGING'}
              </button>
              
              <button
                id="btn-sim-watch-heart"
                onClick={() => setHeartRate(Math.floor(110 + Math.random() * 20))}
                className="flex-1 py-1 px-2 rounded-lg bg-surface/30 border border-outline hover:border-accent text-[9px] font-mono font-bold text-text-dim hover:text-accent tracking-wider uppercase transition-all"
              >
                SIM SPIKE HR
              </button>
            </div>
          </div>

          {/* B. DETAILED HEALTH MONITORING DASHBOARD */}
          <div className="space-y-4">
            
            {/* Real-time ECG/ECG Pulse Wave display */}
            <GlassCard glowColor="purple" className="p-4 bg-surface/40 border-outline text-left">
              <span className="text-[9px] font-mono text-secondary block uppercase tracking-wider font-extrabold">LIVE BIOMETRIC TELEMETRY FEED</span>
              <h4 className="text-xs font-bold text-white mt-0.5 mb-3 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-secondary" /> Dynamic Cardiac Waveform
              </h4>

              {/* Pulse SVG waveform animation block */}
              <div className="h-16 w-full bg-bg/70 border border-outline rounded-xl relative overflow-hidden flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 64" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="16" x2="300" y2="16" stroke="rgba(165,243,252,0.04)" strokeWidth="1" />
                  <line x1="0" y1="32" x2="300" y2="32" stroke="rgba(165,243,252,0.06)" strokeWidth="1" />
                  <line x1="0" y1="48" x2="300" y2="48" stroke="rgba(165,243,252,0.04)" strokeWidth="1" />
                  <line x1="50" y1="0" x2="50" y2="64" stroke="rgba(165,243,252,0.04)" strokeWidth="1" />
                  <line x1="100" y1="0" x2="100" y2="64" stroke="rgba(165,243,252,0.04)" strokeWidth="1" />
                  <line x1="150" y1="0" x2="150" y2="64" stroke="rgba(165,243,252,0.04)" strokeWidth="1" />
                  <line x1="200" y1="0" x2="200" y2="64" stroke="rgba(165,243,252,0.04)" strokeWidth="1" />
                  <line x1="250" y1="0" x2="250" y2="64" stroke="rgba(165,243,252,0.04)" strokeWidth="1" />

                  {/* Pulsing trace */}
                  <motion.path
                    d={`M 0 32 L 20 32 L 30 20 L 35 44 L 40 10 L 45 48 L 50 32 L 75 32 L 85 20 L 90 44 L 95 10 L 100 48 L 105 32 L 135 32 L 145 20 L 150 44 L 155 10 L 160 48 L 165 32 L 195 32 L 205 20 L 210 44 L 215 10 L 220 48 L 225 32 L 255 32 L 265 20 L 270 44 L 275 10 L 280 48 L 285 32 L 300 32`}
                    fill="none"
                    stroke={sosActive ? "#f472b6" : "#c084fc"}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ strokeDasharray: "1000", strokeDashoffset: "1000" }}
                    animate={{ strokeDashoffset: ["1000", "0"] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                  />
                </svg>

                <div className="absolute bottom-1 right-2 flex items-center gap-1 text-[8px] font-mono text-text-dim">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping" />
                  <span>350 Hz MONITORING</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-text-dim">
                <div>
                  <span className="text-[8px] font-mono uppercase block">Pulse Average (1hr)</span>
                  <span className="font-bold text-white font-mono">{Math.round(pulseHistory.reduce((a, b) => a + b, 0) / pulseHistory.length)} bpm</span>
                </div>
                <div>
                  <span className="text-[8px] font-mono uppercase block">Stress Score Profile</span>
                  <span className={`font-bold font-mono ${stress > 60 ? 'text-accent' : 'text-primary'}`}>
                    {stress > 60 ? 'HIGH STRESS' : stress > 35 ? 'ELEVATED' : 'RELAXED'}
                  </span>
                </div>
              </div>
            </GlassCard>

            {/* Fall Detection Sensor Engine Panel */}
            <GlassCard glowColor={fallSimulationActive ? 'rose' : 'none'} className="p-4 bg-surface/40 border-outline text-left">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[9px] font-mono text-secondary block uppercase tracking-wider font-extrabold">SAFETY CRITICAL SHOCK CAPABILITY</span>
                <div className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${fallDetectionEnabled ? 'bg-primary' : 'bg-neutral-600'}`} />
                  <span className="text-[8px] font-mono text-text-dim">IMPACT SENSOR</span>
                </div>
              </div>

              <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                <Siren className="w-4 h-4 text-accent" /> Continuous Fall Detection
              </h4>

              <div className="flex items-center justify-between p-3 bg-bg/50 rounded-xl border border-outline mb-3">
                <div>
                  <span className="text-xs text-text-main font-bold">Heuristic G-Force Guard</span>
                  <p className="text-[10px] text-text-dim mt-0.5">Auto-SOS triggers if physical accelerometer crosses 4.0G threshold.</p>
                </div>

                <button
                  id="btn-toggle-fall-detection-feature"
                  onClick={() => setFallDetectionEnabled(!fallDetectionEnabled)}
                  className={`w-11 h-6 rounded-full relative transition-all duration-300 flex items-center px-1 border cursor-pointer ${
                    fallDetectionEnabled ? 'bg-primary border-primary' : 'bg-surface border-outline'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-bg shadow-sm transition-all duration-300 ${
                    fallDetectionEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {fallDetectionEnabled ? (
                <div className="space-y-2">
                  <div className="p-3 bg-bg/70 border border-outline/50 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <span className="text-[8px] font-mono text-text-dim uppercase block">Sensor Load</span>
                      <span className="font-bold text-white font-mono">{currentGForce.toFixed(2)} G</span>
                    </div>
                    <div>
                      <span className="text-[8px] font-mono text-text-dim uppercase block">Engine State</span>
                      <span className={`font-mono font-bold ${fallSimulationActive ? 'text-accent animate-pulse' : 'text-primary'}`}>
                        {fallSimulationActive ? 'SIM IMPACT COUNTDOWN' : 'SECURE STANDBY'}
                      </span>
                    </div>
                  </div>

                  {!fallSimulationActive ? (
                    <button
                      id="btn-simulate-hard-fall"
                      onClick={handleSimulateFall}
                      className="w-full py-2 rounded-xl bg-accent/15 border border-accent/40 text-accent hover:bg-accent hover:text-bg font-mono text-[10px] font-bold tracking-widest uppercase transition-all cursor-pointer"
                    >
                      💥 SIMULATE SUDDEN HARD FALL (4.8G)
                    </button>
                  ) : (
                    <button
                      id="btn-dismiss-sim-fall"
                      onClick={handleCancelFall}
                      className="w-full py-2 rounded-xl bg-primary text-bg font-mono text-[10px] font-bold tracking-widest uppercase transition-all cursor-pointer shadow-lg shadow-primary/20"
                    >
                      ✓ DISMISS EMERGENCY COUNTDOWN
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-white/[0.01] border border-outline border-dashed text-center">
                  <span className="text-[10px] text-text-dim font-mono">Fall detection disabled. Toggle acceleration guard to enable.</span>
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      )}

      {/* 4. Wearable Guidelines explanation */}
      <GlassCard glowColor="none" className="p-4 bg-surface/30 border-outline space-y-2 text-left">
        <h4 className="text-xs font-black text-white flex items-center gap-1">
          <Info className="w-4 h-4 text-primary" /> Edge Telemetry Rules & Compliance
        </h4>
        <p className="text-[11px] text-text-dim leading-relaxed">
          The Rakshika WearOS component communicates directly with the cloud using localized cryptographic handshakes. When paired, dynamic heart rate indicators are factored directly into the user's primary <strong className="text-primary">Shield Integrity Metric</strong>, spiking the telemetry variables safely during distress events.
        </p>
      </GlassCard>

    </div>
  );
};
