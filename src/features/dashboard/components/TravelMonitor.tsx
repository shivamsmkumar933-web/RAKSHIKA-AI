import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertOctagon, Clock, ShieldCheck, Navigation, Trash2, ArrowRight, X } from 'lucide-react';
import { GlassCard, CustomButton } from '../../../core/widgets/ReusableWidgets';
import { db, auth } from '../../../core/services/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

interface TravelMonitorProps {
  userId: string;
  onAutoTriggerSos: () => void;
  onAddLedger: (type: string, desc: string, status: 'secure' | 'alert') => void;
}

export const TravelMonitor: React.FC<TravelMonitorProps> = ({
  userId,
  onAutoTriggerSos,
  onAddLedger
}) => {
  // Input form states
  const [destination, setDestination] = useState('Home');
  const [customDestination, setCustomDestination] = useState('');
  const [duration, setDuration] = useState(1); // minutes
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Active tracking state
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [transitProgress, setTransitProgress] = useState(0);

  // Quick destinations
  const QUICK_DESTINATIONS = ['Home', 'Office', 'Metro Station', 'College Campus', 'Other'];

  const getDestinationName = () => {
    return destination === 'Other' ? customDestination || 'Custom Area' : destination;
  };

  // Start travel monitoring
  const handleStartMonitoring = async () => {
    const destName = getDestinationName();
    const durationSec = duration * 60; // convert to seconds
    setTimeLeft(durationSec);
    setTotalSeconds(durationSec);
    setTransitProgress(0);
    setIsMonitoring(true);

    const checkinId = 'checkin_' + Date.now().toString();
    const path = `users/${userId}/checkins/${checkinId}`;

    onAddLedger(
      'Transit Monitor Engaged',
      `Actively tracking route to ${destName}. Target ETA: ${duration} minutes.`,
      'secure'
    );

    try {
      await setDoc(doc(db, path), {
        id: checkinId,
        destination: destName,
        durationMinutes: duration,
        status: 'in_progress',
        createdAt: new Date().toISOString(),
        userId
      });
    } catch (err) {
      console.error('Error recording checkin node to database:', err);
    }
  };

  // Safe Check-in (Success completion)
  const handleSafeCheckIn = async () => {
    setIsMonitoring(false);
    const destName = getDestinationName();

    onAddLedger(
      'Safe Check-In Verified',
      `User confirmed safe arrival at ${destName}. Transit monitor deactivated.`,
      'secure'
    );

    const checkinId = 'checkin_completed_' + Date.now().toString();
    const path = `users/${userId}/checkins/${checkinId}`;

    try {
      await setDoc(doc(db, path), {
        id: checkinId,
        destination: destName,
        status: 'completed',
        completedAt: new Date().toISOString(),
        userId
      });
    } catch (err) {
      console.error('Error saving checkin completion to database:', err);
    }
  };

  // Abort / Cancel
  const handleAbort = () => {
    setIsMonitoring(false);
    onAddLedger(
      'Transit Cancelled',
      `Active corridor tracking to ${getDestinationName()} has been suspended.`,
      'secure'
    );
  };

  // Live countdown and progress emulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isMonitoring && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          const nextVal = prev - 1;
          // Calculate progress percentage moving from 0 to 100
          const elapsed = totalSeconds - nextVal;
          const progressPercent = Math.min(100, Math.round((elapsed / totalSeconds) * 100));
          setTransitProgress(progressPercent);

          if (nextVal <= 0) {
            clearInterval(interval);
            setIsMonitoring(false);
            // TRIGGER AUTOMATIC SOS OVERFLOW
            onAutoTriggerSos();
            onAddLedger(
              'ETA TIMEOUT EXPIRED',
              `User failed to check-in at ${getDestinationName()} on time. Automatic high-priority SOS alert broadcasted!`,
              'alert'
            );
          }
          return nextVal;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isMonitoring, timeLeft, totalSeconds]);

  // Format seconds to MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <GlassCard glowColor="purple" id="travel-corridor-monitor" className="p-5 text-left bg-surface/50 border-outline space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider block">Smart Transit Corridors</span>
          <h3 className="text-sm font-bold text-white mt-0.5">Travel Guard & Check-In</h3>
        </div>
        <Navigation className={`w-5 h-5 text-primary ${isMonitoring ? 'animate-bounce' : ''}`} />
      </div>

      <AnimatePresence mode="wait">
        {!isMonitoring ? (
          <motion.div
            key="setup-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4 text-xs"
          >
            {/* Quick selector options */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-text-dim uppercase font-bold tracking-wider">Select Destination</label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_DESTINATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDestination(d)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-semibold border transition-all cursor-pointer ${
                      destination === d
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-white/[0.02] border-outline text-text-dim hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom input if Other is selected */}
            {destination === 'Other' && (
              <div>
                <label htmlFor="custom-destination-input" className="text-[10px] font-mono text-text-dim uppercase font-bold tracking-wider">Destination Name</label>
                <input
                  type="text"
                  id="custom-destination-input"
                  placeholder="Enter location address or name"
                  value={customDestination}
                  onChange={(e) => setCustomDestination(e.target.value)}
                  className="w-full px-3 py-2 mt-1 bg-white/[0.03] border border-outline rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-primary"
                  maxLength={100}
                />
              </div>
            )}

            {/* Travel Duration Selector with test options */}
            <div className="space-y-1.5">
              <label htmlFor="duration-selector" className="text-[10px] font-mono text-text-dim uppercase font-bold tracking-wider">Estimated Transit Duration</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: '15s Test', val: 0.25 },
                  { label: '5 Mins', val: 5 },
                  { label: '15 Mins', val: 15 },
                  { label: '30 Mins', val: 30 }
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setDuration(item.val)}
                    className={`py-2 rounded-xl text-[10px] font-mono font-bold border transition-all cursor-pointer ${
                      duration === item.val
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-white/[0.02] border-outline text-text-dim hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartMonitoring}
              className="w-full py-3 mt-1 rounded-2xl bg-gradient-to-r from-primary to-secondary text-bg font-extrabold text-xs tracking-wider uppercase shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
            >
              <Navigation className="w-3.5 h-3.5" />
              Begin Travel Guard Relay
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="active-monitor"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Active details layout */}
            <div className="bg-bg/40 border border-outline/50 rounded-2xl p-4 flex justify-between items-center text-left">
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-accent font-bold tracking-widest uppercase flex items-center gap-1 animate-pulse">
                  <Clock className="w-3 h-3 text-accent" /> Live Corridor Tracking
                </span>
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  Transit to {getDestinationName()}
                </h4>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-text-dim block">TIME REMAINING</span>
                <span className="text-xl font-mono font-black text-accent">{formatTime(timeLeft)}</span>
              </div>
            </div>

            {/* Progress Bar visualizer */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[9px] font-mono text-text-dim">
                <span>STARTING STATION</span>
                <span>{transitProgress}% COMPLETED</span>
                <span>SAFE DESTINATION</span>
              </div>
              <div className="w-full h-2 bg-white/5 border border-outline/50 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-accent"
                  style={{ width: `${transitProgress}%` }}
                />
              </div>
            </div>

            <p className="text-[10px] text-text-dim/90 leading-relaxed text-center">
              ⚠️ If you do not perform a secure check-in before the timer expires, an high-priority emergency SOS alarm will be automatically synchronized with your circles.
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleAbort}
                className="py-3 rounded-2xl bg-surface border border-outline hover:border-outline/80 text-xs font-bold text-text-main uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
              >
                Abort
              </button>
              <button
                onClick={handleSafeCheckIn}
                className="py-3 rounded-2xl bg-primary text-bg font-black text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-md shadow-primary/20 hover:opacity-95 transition-all active:scale-95 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" /> Check-In Safe
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
};
