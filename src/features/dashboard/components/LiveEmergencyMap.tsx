import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Compass, 
  AlertCircle, 
  ExternalLink, 
  ShieldAlert, 
  Activity, 
  Navigation, 
  Clock, 
  Gauge, 
  Zap, 
  RefreshCw 
} from 'lucide-react';
import { GlassCard } from '../../../core/widgets/ReusableWidgets';

interface LiveGpsData {
  latitude: number;
  longitude: number;
  speed: number | null; // in m/s
  accuracy: number | null; // in meters
  heading: number | null; // in degrees
  timestamp: string;
}

interface LiveEmergencyMapProps {
  userLocation: { lat: number; lng: number } | null;
}

export const LiveEmergencyMap: React.FC<LiveEmergencyMapProps> = ({ userLocation }) => {
  const [gpsData, setGpsData] = useState<LiveGpsData | null>(null);
  const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied' | 'unsupported'>('prompt');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isWatching, setIsWatching] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Check if Geolocation is supported
  useEffect(() => {
    if (!navigator.geolocation) {
      setPermissionState('unsupported');
      setErrorMsg('GPS Geolocation API is not supported by your browser/device.');
    } else {
      // Check permission state if supported by Permission API
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'geolocation' }).then((result) => {
          setPermissionState(result.state as any);
          result.onchange = () => {
            setPermissionState(result.state as any);
          };
        }).catch(() => {
          // Fallback if permission query fails
          setPermissionState('prompt');
        });
      }
    }
  }, []);

  // Request location permission and start tracking
  const startTracking = () => {
    if (!navigator.geolocation) return;

    setErrorMsg(null);
    setIsWatching(true);

    // Initial fetch
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPermissionState('granted');
        const coords = position.coords;
        setGpsData({
          latitude: coords.latitude,
          longitude: coords.longitude,
          speed: coords.speed,
          accuracy: coords.accuracy,
          heading: coords.heading,
          timestamp: new Date(position.timestamp).toLocaleTimeString()
        });
      },
      (err) => {
        setIsWatching(false);
        if (err.code === err.PERMISSION_DENIED) {
          setPermissionState('denied');
          setErrorMsg('Location access was denied. Please allow GPS permission in your browser settings.');
        } else {
          setErrorMsg(`GPS signal failure: ${err.message}`);
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );

    // Continuous watch
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setPermissionState('granted');
        const coords = position.coords;
        setGpsData({
          latitude: coords.latitude,
          longitude: coords.longitude,
          speed: coords.speed,
          accuracy: coords.accuracy,
          heading: coords.heading,
          timestamp: new Date(position.timestamp).toLocaleTimeString()
        });
      },
      (err) => {
        console.warn('Geolocation watch error:', err);
        // Do not crash, keep last known position or update error message
        if (err.code === err.PERMISSION_DENIED) {
          setPermissionState('denied');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );

    return watchId;
  };

  // Run startTracking on mount if permission was already granted or prompt
  useEffect(() => {
    let watchId: number | undefined;
    if (navigator.geolocation && permissionState !== 'denied') {
      watchId = startTracking();
    }
    return () => {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [permissionState, retryCount]);

  // Generate Google Maps Web link
  const getGoogleMapsLink = () => {
    const lat = gpsData?.latitude ?? userLocation?.lat ?? 28.6139;
    const lng = gpsData?.longitude ?? userLocation?.lng ?? 77.2090;
    return `https://www.google.com/maps?q=${lat},${lng}`;
  };

  const speedKmh = gpsData?.speed !== null && gpsData?.speed !== undefined
    ? (gpsData.speed * 3.6).toFixed(1)
    : '0.0';

  const headingText = (deg: number | null) => {
    if (deg === null || deg === undefined) return 'N/A';
    const directions = ['N 🧭', 'NE 🧭', 'E 🧭', 'SE 🧭', 'S 🧭', 'SW 🧭', 'W 🧭', 'NW 🧭'];
    const index = Math.round(deg / 45) % 8;
    return `${deg.toFixed(0)}° (${directions[index]})`;
  };

  return (
    <div id="live-emergency-gps-root" className="space-y-4">
      {/* Visual GPS Telemetry HUD */}
      <GlassCard glowColor={permissionState === 'granted' ? 'emerald' : 'rose'} className="p-5 text-left bg-surface/80 border-outline space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl border shrink-0 ${
              permissionState === 'granted' 
                ? 'bg-primary/10 border-primary/20 text-primary animate-pulse' 
                : 'bg-accent/10 border-accent/20 text-accent'
            }`}>
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-white">Live GPS Telemetry Service</h3>
                <span className={`px-2 py-0.5 rounded-full text-[8px] font-mono font-bold tracking-wider uppercase border ${
                  permissionState === 'granted'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                  {permissionState === 'granted' ? 'CONNECTED' : 'DISCONNECTED'}
                </span>
              </div>
              <span className="text-[10px] font-mono text-text-dim block mt-0.5">HIGH-ACCURACY GEOLOCATOR SENSOR</span>
            </div>
          </div>

          <button
            id="btn-recalibrate-gps"
            onClick={() => setRetryCount(prev => prev + 1)}
            className="p-2 rounded-xl bg-surface border border-outline text-text-dim hover:text-white transition-all active:scale-90"
            title="Recalibrate GPS Stream"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* GPS Permission Prompt Panel */}
        {permissionState !== 'granted' && (
          <div className="bg-bg/60 p-4 rounded-2xl border border-outline/50 space-y-3">
            <div className="flex gap-2 text-xs text-text-dim leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">GPS Permission Required</span>
                <p className="text-[11px] mt-0.5">
                  Rakshika uses device-level secure satellite coordinates to construct private safety geofences and stream location packets during critical SOS states.
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-2 bg-accent/5 border border-accent/20 rounded-xl text-[10px] font-mono text-accent">
                ⚠️ {errorMsg}
              </div>
            )}

            <button
              id="btn-request-location-permission"
              onClick={startTracking}
              className="w-full py-2.5 rounded-xl bg-primary text-bg font-bold text-xs tracking-wider uppercase hover:opacity-90 active:scale-95 transition-all"
            >
              Authorize GPS Location Sensor
            </button>
          </div>
        )}

        {/* Real-time Telemetry Data Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {/* Latitude */}
          <div className="p-3 rounded-2xl bg-bg/50 border border-outline/50 flex flex-col justify-between">
            <span className="text-[8px] font-mono text-text-dim uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3 h-3 text-primary" /> LATITUDE
            </span>
            <span className="text-xs font-mono font-bold text-white mt-1">
              {gpsData ? `${gpsData.latitude.toFixed(6)}°` : userLocation ? `${userLocation.lat.toFixed(6)}°` : 'Searching...'}
            </span>
          </div>

          {/* Longitude */}
          <div className="p-3 rounded-2xl bg-bg/50 border border-outline/50 flex flex-col justify-between">
            <span className="text-[8px] font-mono text-text-dim uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3 h-3 text-primary" /> LONGITUDE
            </span>
            <span className="text-xs font-mono font-bold text-white mt-1">
              {gpsData ? `${gpsData.longitude.toFixed(6)}°` : userLocation ? `${userLocation.lng.toFixed(6)}°` : 'Searching...'}
            </span>
          </div>

          {/* Speed */}
          <div className="p-3 rounded-2xl bg-bg/50 border border-outline/50 flex flex-col justify-between">
            <span className="text-[8px] font-mono text-text-dim uppercase tracking-wider flex items-center gap-1">
              <Gauge className="w-3 h-3 text-primary" /> TRANSIT SPEED
            </span>
            <span className="text-xs font-mono font-bold text-white mt-1">
              {gpsData ? `${speedKmh} km/h` : '0.0 km/h'}
            </span>
          </div>

          {/* Accuracy */}
          <div className="p-3 rounded-2xl bg-bg/50 border border-outline/50 flex flex-col justify-between">
            <span className="text-[8px] font-mono text-text-dim uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" /> SIGNAL ACCURACY
            </span>
            <span className="text-xs font-mono font-bold text-white mt-1">
              {gpsData && gpsData.accuracy !== null ? `± ${gpsData.accuracy.toFixed(1)} m` : '± 10.0 m'}
            </span>
          </div>

          {/* Heading */}
          <div className="p-3 rounded-2xl bg-bg/50 border border-outline/50 flex flex-col justify-between">
            <span className="text-[8px] font-mono text-text-dim uppercase tracking-wider flex items-center gap-1">
              <Compass className="w-3 h-3 text-secondary" /> SAT BEARING
            </span>
            <span className="text-xs font-mono font-bold text-white mt-1">
              {gpsData ? headingText(gpsData.heading) : 'N/A'}
            </span>
          </div>

          {/* Timestamp */}
          <div className="p-3 rounded-2xl bg-bg/50 border border-outline/50 flex flex-col justify-between">
            <span className="text-[8px] font-mono text-text-dim uppercase tracking-wider flex items-center gap-1">
              <Clock className="w-3 h-3 text-text-dim" /> CORRIDOR SYNC
            </span>
            <span className="text-xs font-mono font-bold text-white mt-1">
              {gpsData ? gpsData.timestamp : new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>

        {/* Embedded Interactive Google Map */}
        <div className="w-full h-56 rounded-2xl overflow-hidden border border-outline/60 bg-bg/40 relative shadow-inner">
          <iframe
            id="embedded-google-map"
            title="Live Emergency Map"
            width="100%"
            height="100%"
            style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)' }}
            src={`https://maps.google.com/maps?q=${gpsData?.latitude ?? userLocation?.lat ?? 28.6139},${gpsData?.longitude ?? userLocation?.lng ?? 77.2090}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full opacity-85 hover:opacity-100 transition-opacity"
          />
        </div>

        {/* Generate Map Link Area */}
        <div className="pt-2 border-t border-outline/30 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[10px] text-text-dim leading-relaxed text-center sm:text-left">
            💡 Tap the link below to preview your live coordinate profile securely on Google Maps Web without external trackers.
          </p>
          
          <a
            id="link-google-maps-web"
            href={getGoogleMapsLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary/20 transition-all cursor-pointer text-center shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Route on Web
          </a>
        </div>
      </GlassCard>
    </div>
  );
};
