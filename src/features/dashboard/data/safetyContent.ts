export interface MotivationQuote {
  quote: string;
  author: string;
}

export interface SafetyFeedItem {
  id: string;
  title: string;
  category: 'Critical' | 'Warning' | 'Notice' | 'Advisory';
  source: string;
  time: string;
  summary: string;
  url?: string;
}

export interface GovernmentScheme {
  id: string;
  title: string;
  description: string;
  targetAudience: string;
  benefit: string;
  link: string;
}

export interface CyberTip {
  id: string;
  title: string;
  risk: string;
  mitigation: string;
  iconName: string;
}

export interface SafetyPuzzle {
  id: string;
  scenario: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
}

export const MOTIVATION_QUOTES: MotivationQuote[] = [
  { quote: "Safety is not a gadget, but a state of mind.", author: "Eleanor Everet" },
  { quote: "Vigilance is not fear. It is active empowerment and self-respect.", author: "Rakshika Wisdom" },
  { quote: "Your life and safety are non-negotiable. Guard them fiercely.", author: "Modern Sentinel" },
  { quote: "Preparation is the best shield against any vulnerability.", author: "Proverb" },
  { quote: "Be strong, be vigilant, be empowered. The community stands behind you.", author: "Rakshika Guide" }
];

export const GOVERNMENT_SAFETY_FEED: SafetyFeedItem[] = [
  {
    id: "gov-1",
    title: "National Cyber Crime Cell Advisory on WhatsApp Verification Scams",
    category: "Critical",
    source: "Ministry of Home Affairs",
    time: "2 hours ago",
    summary: "New phishing campaigns target citizens by spoofing verification codes. Never share SMS or WhatsApp registration OTPs with anyone claiming to represent authorities.",
    url: "https://cybercrime.gov.in"
  },
  {
    id: "gov-2",
    title: "Monsoon Night Transport Directive & Pink Patrol Deployment",
    category: "Advisory",
    source: "State Police Command",
    time: "5 hours ago",
    summary: "Due to reduced visibility under heavy precipitation, 24/7 Pink Patrol vans are stationed near high-density metro corridors. Use designated waiting zones.",
    url: "https://cybercrime.gov.in"
  },
  {
    id: "gov-3",
    title: "National Emergency Help Integration Upgrade",
    category: "Notice",
    source: "Emergency Response Support System (ERSS)",
    time: "Yesterday",
    summary: "All regional emergency services have been consolidated under single command number 112. Direct GPS location handshakes are active on all modern client nodes.",
    url: "https://112.gov.in"
  },
  {
    id: "gov-4",
    title: "Public WiFi Spoofing Alert - Metro Stations",
    category: "Warning",
    source: "Cyber Crime Cell",
    time: "2 days ago",
    summary: "Rogue access points mimicking official transit Wi-Fi networks have been detected. Always verify SSL certificates and disable automatic connections.",
    url: "https://cybercrime.gov.in"
  }
];

export const PERSONALIZED_FEEDS: Record<string, SafetyFeedItem[]> = {
  Student: [
    {
      id: "std-1",
      title: "Late-Night Campus Transit Geofence Integration",
      category: "Advisory",
      source: "University Security Council",
      time: "3 hours ago",
      summary: "Students traversing between library nodes and hostels post-22:00 can request dynamic geofence beacons. Rakshika coordinates are synced with varsity guards."
    },
    {
      id: "std-2",
      title: "Student Device Hygiene & Rental WiFi Protection",
      category: "Notice",
      source: "Academic IT Division",
      time: "1 day ago",
      summary: "Ensure virtual sandboxing when accessing library databases from local student rental routers. Keep firewall settings strictly defensive."
    }
  ],
  Corporate: [
    {
      id: "corp-1",
      title: "Corporate Cab Verification Protocols & Smart Check-ins",
      category: "Notice",
      source: "National Transit Safety Committee",
      time: "4 hours ago",
      summary: "Ensure company-provided cabs have validated QR license plates before boarding. Tap 'Secure Check-in' on Rakshika to initiate a temporary 45-minute travel ledger."
    },
    {
      id: "corp-2",
      title: "Enterprise Email Phishing Wave Targeting Remote Workers",
      category: "Warning",
      source: "National CERT-In",
      time: "1 day ago",
      summary: "Sophisticated spearphishing emails mimicking corporate appraisal schedules are active. Double-check headers and report anomalous links."
    }
  ],
  Professional: [
    {
      id: "prof-1",
      title: "Professional Travel Safety Index Update",
      category: "Notice",
      source: "National Highway Command",
      time: "6 hours ago",
      summary: "Industrial corridors have integrated new automated ANPR speed safety domes. Dynamic SOS hubs are active every 1.5 kilometers."
    },
    {
      id: "prof-2",
      title: "Digital Business Impersonation Schemes on Professional Networks",
      category: "Advisory",
      source: "Cyber Crime Cell",
      time: "2 days ago",
      summary: "Malicious entities are setting up duplicate professional profiles to harvest sensitive business contact points. Secure your communication channels."
    }
  ],
  Default: [
    {
      id: "def-1",
      title: "Safe Corridor Navigation Metrics Released",
      category: "Notice",
      source: "Smart City Safety Taskforce",
      time: "1 day ago",
      summary: "New pedestrian-centric lighting grids are fully operational across all major transit pathways. Keep Rakshika geofencing engaged for active route auditing."
    },
    {
      id: "def-2",
      title: "Social Sphere Spoof-Shield Active Notifications",
      category: "Notice",
      source: "Cyber Security Advisory Board",
      time: "3 days ago",
      summary: "Always check your privacy settings across modern content sharing applications. Set dynamic limits on location tagging for public posts."
    }
  ]
};

export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: "sch-1",
    title: "Nirbhaya Safe City Initiative",
    description: "Multi-layered city safety program incorporating smart lighting, emergency boxes, transit tracking, and dedicated Pink Police squads.",
    targetAudience: "All Women & Vulnerable Transit Commuters",
    benefit: "Access to immediate transit dispatch, safe corridors, and emergency panic nodes linked with police dispatch.",
    link: "https://mha.gov.in"
  },
  {
    id: "sch-2",
    title: "Cyber Safe India Scheme",
    description: "National initiative providing immediate awareness, standard cyber forensics assistance, and localized complaint lodging portals.",
    targetAudience: "All Citizens Facing Digital Safety Threats",
    benefit: "Dedicated portal for logging fraudulent/defamatory cyber events with swift action under national jurisdiction.",
    link: "https://cybercrime.gov.in"
  },
  {
    id: "sch-3",
    title: "One Stop Centre (OSC) Scheme",
    description: "Ministry of Women and Child Development's comprehensive support centers providing immediate medical, legal, and counseling aid under one roof.",
    targetAudience: "Women Facing Any Form of Harassment/Violence",
    benefit: "24/7 free access to medical, temporary shelter, legal advocacy, and physical mental trauma support.",
    link: "https://wcd.nic.in"
  },
  {
    id: "sch-4",
    title: "National Women Helpline (181)",
    description: "A round-the-clock national helpline providing immediate crisis intervention, referral, and rescue services.",
    targetAudience: "Women in Distress Across India",
    benefit: "Toll-free emergency counseling, transport connection, police integration, and immediate safety liaison.",
    link: "https://wcd.nic.in"
  }
];

export const CYBER_AWARENESS_TIPS: CyberTip[] = [
  {
    id: "tip-1",
    title: "Vigilant Social Isolation",
    risk: "Information harvesting via open profiles leading to real-world stalking or digital identity theft.",
    mitigation: "Limit public sharing of specific college names, timetables, work locations, or check-ins. Keep social profiles strictly restricted to verified friends.",
    iconName: "Shield"
  },
  {
    id: "tip-2",
    title: "Phishing SMS Safeguards",
    risk: "Fraudulent links mimicking electricity bills, bank updates, or courier notices to steal credentials.",
    mitigation: "Never click links from raw numeric senders. Real entities send communications via alpha-tagged headers (e.g., AD-KOTAKB). Verify on direct official sites.",
    iconName: "FileText"
  },
  {
    id: "tip-3",
    title: "Two-Factor Auth Reinforcement",
    risk: "Sim-swapping and credentials harvesting causing absolute takeover of email and primary financial channels.",
    mitigation: "Migrate 2FA mechanisms from standard SMS to modern authenticator apps (like Google Authenticator). Enable advanced safety locks on SIM settings.",
    iconName: "Lock"
  },
  {
    id: "tip-4",
    title: "Public Charging Juice-Jacking",
    risk: "Malicious firmware payload injection into public USB charging ports, extracting files and installing keystroke loggers.",
    mitigation: "Always carry a dedicated electrical power brick or use a specialized 'USB data blocker' adapter to prevent data pathways from opening.",
    iconName: "Battery"
  }
];

export const SAFETY_PUZZLES: SafetyPuzzle[] = [
  {
    id: "puz-1",
    scenario: "You receive an urgent text message from an unknown number stating that your bank account is suspended due to verification issues and provides a secure-looking short link. What is the most secure response?",
    choices: [
      "Click the link immediately to prevent suspension",
      "Ignore it entirely and verify directly inside your verified bank app or branch",
      "Reply with your customer ID and PIN to verify yourself",
      "Call the mobile number that sent the message to complain"
    ],
    answerIndex: 1,
    explanation: "Banks will never use raw mobile numbers or direct SMS hyperlinks to process emergency account suspensions. Verify status exclusively through official channels."
  },
  {
    id: "puz-2",
    scenario: "An open Wi-Fi network named 'FREE_METRO_STATION_WIFI' is detected during your transit. You need to access your corporate portal. What should you do?",
    choices: [
      "Connect and proceed. Transit Wi-Fi is managed and fully secure",
      "Connect, but only use standard incognito windows",
      "Avoid open networks for critical access. Use personal mobile data, or ensure a trusted Virtual Private Network (VPN) is fully active first",
      "Ask a nearby stranger to verify if the network name is correct"
    ],
    answerIndex: 2,
    explanation: "Open Wi-Fi networks are highly vulnerable to Man-In-The-Middle (MITM) sniffing. Use personal cellular hotspots or strict VPN encryption to secure sensitive packets."
  },
  {
    id: "puz-3",
    scenario: "You suspect a social media account with your profile photo and full name has been created by someone else. They are adding your real-world classmates. What is the recommended sequence?",
    choices: [
      "Ignore it, as clone accounts are harmless",
      "Report the profile for impersonation immediately, alert your close contacts, and save screenshot evidence",
      "Post a comment on the clone account asking them to delete it",
      "Delete your own official social account to hide"
    ],
    answerIndex: 1,
    explanation: "Identity cloning is a precursor to social harassment or fraud. Swift reporting combined with immediate network notification minimizes the blast radius."
  },
  {
    id: "puz-4",
    scenario: "You are boarding an app-based cab late at night. The driver informs you that the official GPS isn't working and requests you to cancel the online booking and pay cash directly. What is your action?",
    choices: [
      "Cancel the ride to save money on the direct cash fare",
      "Proceed with the ride but keep your phone map open on your lap",
      "Refuse the ride, step back safely, and order a fresh cab with verified live in-app GPS tracking and SOS relays active",
      "Argue with the driver and force him to fix the GPS"
    ],
    answerIndex: 2,
    explanation: "Canceling an app-based ride voids the platform's background tracking, emergency help integration, and driver identification. Never ride in an un-tracked transport node."
  }
];
