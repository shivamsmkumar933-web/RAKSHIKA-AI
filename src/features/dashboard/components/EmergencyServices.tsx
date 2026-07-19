import React, { useState } from 'react';
import { Phone, Shield, AlertTriangle, ShieldAlert, Heart, Siren, Volume2, X } from 'lucide-react';
import { GlassCard } from '../../../core/widgets/ReusableWidgets';

interface EmergencyNumber {
  name: string;
  number: string;
  desc: string;
  icon: 'police' | 'ambulance' | 'fire' | 'women' | 'cyber';
}

const REGIONAL_HOTLINES: { [key: string]: { country: string; services: EmergencyNumber[] } } = {
  IN: {
    country: 'India (Default)',
    services: [
      { name: 'National Emergency', number: '112', desc: 'Unified emergency response hotline', icon: 'police' },
      { name: 'Police Dispatch', number: '100', desc: 'Local police control room relay', icon: 'police' },
      { name: 'Women Helpline', number: '1091', desc: 'Domestic safety and crisis advisory', icon: 'women' },
      { name: 'Ambulance Care', number: '102', desc: 'Medical trauma and ambulance dispatch', icon: 'ambulance' },
      { name: 'Pink Patrol Team', number: '1090', desc: 'Specialized metro-patrol for women protection', icon: 'women' },
      { name: 'Fire Response', number: '101', desc: 'Municipal fire department dispatch', icon: 'fire' }
    ]
  },
  US: {
    country: 'United States',
    services: [
      { name: 'Emergency Services', number: '911', desc: 'All immediate life-safety emergencies', icon: 'police' },
      { name: 'National Women Care', number: '1-800-799-7233', desc: 'National domestic safety support desk', icon: 'women' },
      { name: 'Cyber Exploitation', number: '1-800-225-5324', desc: 'FBI Internet Crime Complaint Center (IC3)', icon: 'cyber' },
      { name: 'Medical Response', number: '911-M', desc: 'Primary ambulance and trauma care', icon: 'ambulance' }
    ]
  },
  UK: {
    country: 'United Kingdom',
    services: [
      { name: 'Emergency Services', number: '999', desc: 'Primary immediate dispatcher hotline', icon: 'police' },
      { name: 'Non-Emergency Police', number: '101', desc: 'Local safety and crime report desk', icon: 'police' },
      { name: 'Women Refuge Helpline', number: '0808 2000 247', desc: 'National domestic abuse services helpline', icon: 'women' },
      { name: 'NHS Medical Advisor', number: '111', desc: 'Non-urgent urgent clinical advice', icon: 'ambulance' }
    ]
  },
  EU: {
    country: 'European Union',
    services: [
      { name: 'EU Joint Emergency', number: '112', desc: 'Unified pan-European safety dispatcher', icon: 'police' },
      { name: 'Women Safety Center', number: '116 016', desc: 'Unified EU helpline for victims of violence', icon: 'women' }
    ]
  },
  AU: {
    country: 'Australia',
    services: [
      { name: 'Emergency Call', number: '000', desc: 'Primary life-threat incident desk', icon: 'police' },
      { name: 'DVconnect Women', number: '1800 811 811', desc: 'Domestic violence support helpline', icon: 'women' },
      { name: 'State Emergency (SES)', number: '132 500', desc: 'Storm, flood, and localized disaster help', icon: 'fire' }
    ]
  }
};

export const EmergencyServices: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<string>('IN');
  const [activeDialing, setActiveDialing] = useState<EmergencyNumber | null>(null);

  const currentHotlines = REGIONAL_HOTLINES[selectedRegion] || REGIONAL_HOTLINES.IN;

  const handleSimulateCall = (service: EmergencyNumber) => {
    setActiveDialing(service);
  };

  const getServiceIcon = (icon: string) => {
    switch (icon) {
      case 'police':
        return <Siren className="w-4 h-4 text-primary" />;
      case 'ambulance':
        return <Heart className="w-4 h-4 text-accent" />;
      case 'fire':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'cyber':
        return <ShieldAlert className="w-4 h-4 text-secondary" />;
      default:
        return <Phone className="w-4 h-4 text-text-dim" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Region selector */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
            AUTOMATIC REGIONAL SERVICES
          </h3>
          <p className="text-[10px] text-text-dim mt-0.5">Adjusted based on localization corridors.</p>
        </div>

        <select
          id="regional-dispatch-selector"
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
          className="bg-surface/80 border border-outline px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold text-primary focus:outline-none cursor-pointer"
        >
          <option value="IN">🇮🇳 IN (+91)</option>
          <option value="US">🇺🇸 US (+1)</option>
          <option value="UK">🇬🇧 UK (+44)</option>
          <option value="EU">🇪🇺 EU (+32)</option>
          <option value="AU">🇦🇺 AU (+61)</option>
        </select>
      </div>

      {/* Grid listing emergency services */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {currentHotlines.services.map((service, idx) => (
          <GlassCard
            key={idx}
            glowColor="none"
            className="p-3.5 bg-surface/30 border-outline flex items-center justify-between gap-3"
          >
            <div className="flex gap-3 text-left">
              <div className="w-9 h-9 rounded-xl bg-surface border border-outline flex items-center justify-center shrink-0">
                {getServiceIcon(service.icon)}
              </div>
              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  {service.name}
                </h4>
                <span className="text-[9px] font-mono font-extrabold text-primary block mt-0.5">{service.number}</span>
                <p className="text-[9px] text-text-dim leading-snug mt-0.5">{service.desc}</p>
              </div>
            </div>

            <button
              onClick={() => handleSimulateCall(service)}
              className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary transition-all active:scale-90 shrink-0 cursor-pointer"
              title={`Call ${service.name}`}
            >
              <Phone className="w-4 h-4" />
            </button>
          </GlassCard>
        ))}
      </div>

      {/* Dialing overlay HUD */}
      {activeDialing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/90 backdrop-blur-md p-6">
          <GlassCard glowColor="purple" className="w-full max-w-sm p-6 text-center space-y-6 bg-surface/95 border-outline relative">
            <button
              onClick={() => setActiveDialing(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg border border-outline text-text-dim hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-primary/20 blur-md animate-ping" />
                <div className="w-16 h-16 rounded-full border-2 border-primary/30 flex items-center justify-center bg-surface text-primary">
                  <Volume2 className="w-8 h-8 animate-pulse" />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono text-primary uppercase font-bold tracking-widest">
                ESTABLISHING SECURE EMERGENCY BRIDGE
              </span>
              <h3 className="text-xl font-black text-white">{activeDialing.name}</h3>
              <p className="text-2xl font-mono text-primary mt-1 font-bold">{activeDialing.number}</p>
            </div>

            <p className="text-xs text-text-dim leading-relaxed">
              📡 Dialing relay initiated. Transmitting current GPS geofence telemetry and medical profile automatically to active regional dispatch tower.
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setActiveDialing(null)}
                className="w-full py-3 rounded-2xl bg-accent text-bg font-extrabold text-xs tracking-widest uppercase hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                🔴 TERMINATE SECURE LINE
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
