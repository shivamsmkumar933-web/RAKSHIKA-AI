import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../core/services/AuthContext';
import { GlassCard } from '../../../core/widgets/ReusableWidgets';
import { 
  ShieldAlert, 
  Activity, 
  FileText, 
  Sliders, 
  Terminal, 
  LogOut, 
  Check, 
  Server, 
  Cpu, 
  Network,
  Users,
  AlertTriangle,
  Plus,
  Trash2,
  Edit,
  Send,
  Bell,
  BookOpen,
  Megaphone,
  Settings,
  Database,
  Search,
  CheckCircle,
  Info,
  ShieldCheck,
  RefreshCw,
  Lock,
  Eye,
  History
} from 'lucide-react';

// Interfaces for our stateful items
interface MockUser {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'user' | 'guardian' | 'admin';
  profession: string;
  status: 'active' | 'suspended';
  createdAt: string;
}

interface MockGuardian {
  id: string;
  name: string;
  phone: string;
  relation: string;
  linkedUserUid: string;
  linkedUserName: string;
  status: 'active' | 'pending';
}

interface MockArticle {
  id: string;
  title: string;
  category: string;
  author: string;
  description: string;
  status: 'published' | 'draft';
  createdAt: string;
}

interface MockGovFeed {
  id: string;
  title: string;
  type: 'critical' | 'warning' | 'info';
  zone: string;
  status: 'active' | 'archived';
  publishedAt: string;
}

interface MockReport {
  id: string;
  reporterName: string;
  type: 'gps' | 'hardware' | 'telecom' | 'abuse';
  description: string;
  status: 'investigating' | 'resolved';
  createdAt: string;
}

export const AdminDashboard: React.FC = () => {
  const { userProfile, logout } = useAuth();
  
  // Available Sub-tabs for Phase 7 Admin Panel (Renamed technical items to human-friendly terms)
  type AdminTab = 
    | 'analytics' 
    | 'users' 
    | 'guardians' 
    | 'articles' 
    | 'gov_feed' 
    | 'notifications' 
    | 'reports' 
    | 'app_updates' 
    | 'ai_config' 
    | 'sync_monitor';

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');

  // ==========================================
  // STATEFUL DATA ENGINES (with local persistence fallback)
  // ==========================================

  // 1. Users & Roles (Manage Users / Role Management)
  const [users, setUsers] = useState<MockUser[]>(() => {
    const cached = localStorage.getItem('admin_users');
    if (cached) return JSON.parse(cached);
    return [
      { uid: 'u_01', fullName: 'Jane Doe', email: 'jane.doe@outlook.com', phone: '+919876543210', role: 'user', profession: 'Undergraduate Student', status: 'active', createdAt: '2026-07-10T12:00:00Z' },
      { uid: 'u_02', fullName: 'John Smith', email: 'john.smith@guardian.co.in', phone: '+919876543211', role: 'guardian', profession: 'Corporate Manager', status: 'active', createdAt: '2026-07-12T09:15:00Z' },
      { uid: 'u_03', fullName: 'Emily Watson', email: 'emily.w@university.edu', phone: '+919876543212', role: 'user', profession: 'Research Scholar', status: 'active', createdAt: '2026-07-14T14:45:00Z' },
      { uid: 'u_04', fullName: 'Devon Miller', email: 'devon@rakshika.ai', phone: '+919876543213', role: 'admin', profession: 'Security Architect', status: 'active', createdAt: '2026-07-01T08:00:00Z' }
    ];
  });

  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [filterUserRole, setFilterUserRole] = useState<'all' | 'user' | 'guardian' | 'admin'>('all');
  const [editingUser, setEditingUser] = useState<MockUser | null>(null);

  // 2. Guardians (Manage Guardians)
  const [guardians, setGuardians] = useState<MockGuardian[]>(() => {
    const cached = localStorage.getItem('admin_guardians');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'g_01', name: 'Robert Doe', phone: '+919911223344', relation: 'Parent', linkedUserUid: 'u_01', linkedUserName: 'Jane Doe', status: 'active' },
      { id: 'g_02', name: 'Hostel Warden Block A', phone: '+919876500012', relation: 'School', linkedUserUid: 'u_03', linkedUserName: 'Emily Watson', status: 'active' }
    ];
  });

  const [editingGuardian, setEditingGuardian] = useState<MockGuardian | null>(null);
  const [newGuardianName, setNewGuardianName] = useState('');
  const [newGuardianPhone, setNewGuardianPhone] = useState('');
  const [newGuardianRelation, setNewGuardianRelation] = useState('Parent');
  const [newGuardianLinkedUid, setNewGuardianLinkedUid] = useState('u_01');

  // 3. Articles (Manage Articles)
  const [articles, setArticles] = useState<MockArticle[]>(() => {
    const cached = localStorage.getItem('admin_articles');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'art_01', title: 'Top 5 Safety Strategies for Night Commutes', category: 'Commute', author: 'Rakshika Expert', description: 'Comprehensive walk-through of digital monitoring safety beacons and offline SOS methods.', status: 'published', createdAt: '2026-07-15T18:00:00Z' },
      { id: 'art_02', title: 'Using Wearables for Sudden Impact Safeguards', category: 'Technology', author: 'Nishtha Team', description: 'How WearOS continuous monitoring integrates real-time heart metrics and G-force calculations.', status: 'published', createdAt: '2026-07-18T10:30:00Z' },
      { id: 'art_03', title: 'De-escalation & Verbal Boundaries Protocols', category: 'Self Defense', author: 'Aditi Nair', description: 'Assertive tactical guidelines to de-escalate situations with high acoustic anomalies.', status: 'draft', createdAt: '2026-07-19T06:00:00Z' }
    ];
  });

  const [newArticleTitle, setNewArticleTitle] = useState('');
  const [newArticleCategory, setNewArticleCategory] = useState('Commute');
  const [newArticleDesc, setNewArticleDesc] = useState('');
  const [editingArticle, setEditingArticle] = useState<MockArticle | null>(null);

  // 4. Government Feed (Manage Government Feed)
  const [govFeed, setGovFeed] = useState<MockGovFeed[]>(() => {
    const cached = localStorage.getItem('admin_gov_feed');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'gov_01', title: 'CRITICAL: Storm Warning & Water Logging Noida Sector 62', type: 'critical', zone: 'Noida-Delhi NCR', status: 'active', publishedAt: '2026-07-19T04:20:00Z' },
      { id: 'gov_02', title: 'TRAFFIC ALERT: Special high-visibility patrol route Sector 15 to 62', type: 'info', zone: 'Sector 15 Noida', status: 'active', publishedAt: '2026-07-19T01:10:00Z' },
      { id: 'gov_03', title: 'ADVISORY: Temporary metro delays on Blue Line due to technical repairs', type: 'warning', zone: 'Full Blue Line Corridor', status: 'archived', publishedAt: '2026-07-18T22:00:00Z' }
    ];
  });

  const [newGovTitle, setNewGovTitle] = useState('');
  const [newGovType, setNewGovType] = useState<'critical' | 'warning' | 'info'>('info');
  const [newGovZone, setNewGovZone] = useState('');

  // 5. Notifications Dispatcher (Manage Notifications)
  const [notificationMsg, setNotificationMsg] = useState('');
  const [notificationTarget, setNotificationTarget] = useState<'all' | 'guardians' | 'users'>('all');
  const [notificationPrio, setNotificationPrio] = useState<'high' | 'normal'>('high');
  const [notificationLogs, setNotificationLogs] = useState<string[]>([]);

  // 6. Reports & Cases (Reports)
  const [reports, setReports] = useState<MockReport[]>(() => {
    const cached = localStorage.getItem('admin_reports');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'rep_01', reporterName: 'Jane Doe', type: 'gps', description: 'GPS lock degraded during active geofence track near Sector 62 basement.', status: 'investigating', createdAt: '2026-07-19T02:00:00Z' },
      { id: 'rep_02', reporterName: 'Emily Watson', type: 'hardware', description: 'Simulated WearOS fall detection trigger response was slightly delayed by 4s.', status: 'resolved', createdAt: '2026-07-18T15:30:00Z' },
      { id: 'rep_03', reporterName: 'John Smith', type: 'abuse', description: 'Spam emergency warning received on linked watch node during testing.', status: 'investigating', createdAt: '2026-07-19T05:15:00Z' }
    ];
  });

  // 7. App Updates & Remote Settings (App Updates Portal)
  const [minVersion, setMinVersion] = useState('1.4.2');
  const [latestVersion, setLatestVersion] = useState('1.5.0');
  const [playStoreStatus, setPlayStoreStatus] = useState<'active' | 'under_review'>('active');
  const [forceUpgrade, setForceUpgrade] = useState(false);
  const [betaActive, setBetaActive] = useState(true);

  // 8. AI Configuration
  const [systemPromptContext, setSystemPromptContext] = useState(
    `You are the AI Safety Assistant for "Rakshika AI" (a premium protective safety companion).\nYour role is to assist users with voice/text safety concerns, evaluate risk levels from physical sensor data, ask targeted safety verification questions, and recommend check-ins.`
  );
  const [aiTemperature, setAiTemperature] = useState(0.7);
  const [aiMaxTokens, setAiMaxTokens] = useState(1024);
  const [selectedAiModel, setSelectedAiModel] = useState('gemini-3.5-flash');

  // 9. Sync Monitor Logs & System Diagnostics
  const [syncLogs, setSyncLogs] = useState<string[]>([]);
  const [diagnosticCommand, setDiagnosticCommand] = useState('');
  const [cpuUsage, setCpuUsage] = useState(18);
  const [memoryUsage, setMemoryUsage] = useState(542); // MB

  // Persistence triggers
  useEffect(() => {
    localStorage.setItem('admin_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('admin_guardians', JSON.stringify(guardians));
  }, [guardians]);

  useEffect(() => {
    localStorage.setItem('admin_articles', JSON.stringify(articles));
  }, [articles]);

  useEffect(() => {
    localStorage.setItem('admin_gov_feed', JSON.stringify(govFeed));
  }, [govFeed]);

  useEffect(() => {
    localStorage.setItem('admin_reports', JSON.stringify(reports));
  }, [reports]);

  // Sync Monitor logs on load
  useEffect(() => {
    if (syncLogs.length === 0) {
      setSyncLogs([
        `[${new Date().toLocaleTimeString()}] CONNECT: Synchronized with the secure Cloud Core Relay successfully.`,
        `[${new Date().toLocaleTimeString()}] SCAN: Fetched directory index lists for Relay ID "ai-studio-03f54425-c2f0-471a-8607-24d714ed8491"`,
        `[${new Date().toLocaleTimeString()}] SECURITY: Verified 4 active account profiles against compliance rules.`,
        `[${new Date().toLocaleTimeString()}] STEADY: Master safety command relay is fully active.`
      ]);
    }
  }, []);

  // Fluctuating system load numbers
  useEffect(() => {
    const statsTimer = setInterval(() => {
      setCpuUsage(prev => {
        const offset = Math.random() > 0.5 ? 2 : -2;
        return Math.min(60, Math.max(8, prev + offset));
      });
      setMemoryUsage(prev => {
        const offset = Math.random() > 0.5 ? 5 : -5;
        return Math.min(800, Math.max(480, prev + offset));
      });
    }, 5000);
    return () => clearInterval(statsTimer);
  }, []);

  // ==========================================
  // ACTION HANDLERS
  // ==========================================

  const logSyncAction = (actionDesc: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setSyncLogs(prev => [
      `[${timestamp}] COMPLETED ACTION: ${actionDesc}`,
      `[${timestamp}] └─ Relay Connection Status: EXCELLENT`,
      ...prev
    ]);
  };

  // User Actions
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setUsers(prev => prev.map(u => u.uid === editingUser.uid ? editingUser : u));
    logSyncAction(`system.directory().updateProfile("${editingUser.uid}", { email: "${editingUser.email}", role: "${editingUser.role}" })`);
    setEditingUser(null);
  };

  const handleToggleUserStatus = (uid: string) => {
    setUsers(prev => prev.map(u => {
      if (u.uid === uid) {
        const newStatus = u.status === 'active' ? 'suspended' : 'active';
        logSyncAction(`system.directory().setStatus("${uid}", "${newStatus}")`);
        return { ...u, status: newStatus };
      }
      return u;
    }));
  };

  const handleDeleteUser = (uid: string) => {
    if (window.confirm("Are you sure you want to permanently delete this user profile?")) {
      setUsers(prev => prev.filter(u => u.uid !== uid));
      logSyncAction(`system.directory().removeProfile("${uid}")`);
    }
  };

  // Guardian Actions
  const handleAddGuardian = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuardianName.trim() || !newGuardianPhone.trim()) return;

    const matchedUser = users.find(u => u.uid === newGuardianLinkedUid);
    const newGuard: MockGuardian = {
      id: 'g_' + Date.now().toString(),
      name: newGuardianName,
      phone: newGuardianPhone,
      relation: newGuardianRelation,
      linkedUserUid: newGuardianLinkedUid,
      linkedUserName: matchedUser ? matchedUser.fullName : 'Unknown User',
      status: 'active'
    };

    setGuardians(prev => [...prev, newGuard]);
    logSyncAction(`system.db().writeDocument("guardians", { name: "${newGuardianName}", user: "${newGuardianLinkedUid}" })`);
    
    setNewGuardianName('');
    setNewGuardianPhone('');
    setNewGuardianRelation('Parent');
  };

  const handleDeleteGuardian = (id: string, linkedUid: string) => {
    setGuardians(prev => prev.filter(g => g.id !== id));
    logSyncAction(`system.db().deleteDocument("guardians/${id}")`);
  };

  // Article Actions
  const handleAddArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArticleTitle.trim() || !newArticleDesc.trim()) return;

    const newArt: MockArticle = {
      id: 'art_' + Date.now().toString(),
      title: newArticleTitle,
      category: newArticleCategory,
      author: 'Rakshika Admin',
      description: newArticleDesc,
      status: 'published',
      createdAt: new Date().toISOString()
    };

    setArticles(prev => [newArt, ...prev]);
    logSyncAction(`system.db().writeDocument("articles", { title: "${newArticleTitle}" })`);
    
    setNewArticleTitle('');
    setNewArticleDesc('');
  };

  const handleDeleteArticle = (id: string) => {
    setArticles(prev => prev.filter(a => a.id !== id));
    logSyncAction(`system.db().deleteDocument("articles/${id}")`);
  };

  const handleToggleArticleStatus = (id: string) => {
    setArticles(prev => prev.map(a => {
      if (a.id === id) {
        const newStatus = a.status === 'published' ? 'draft' : 'published';
        logSyncAction(`system.db().updateDocument("articles/${id}", { status: "${newStatus}" })`);
        return { ...a, status: newStatus };
      }
      return a;
    }));
  };

  // Gov Feed Actions
  const handleAddGovAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGovTitle.trim() || !newGovZone.trim()) return;

    const newFeedItem: MockGovFeed = {
      id: 'gov_' + Date.now().toString(),
      title: newGovTitle,
      type: newGovType,
      zone: newGovZone,
      status: 'active',
      publishedAt: new Date().toISOString()
    };

    setGovFeed(prev => [newFeedItem, ...prev]);
    logSyncAction(`system.db().writeDocument("gov_feed", { title: "${newGovTitle}", type: "${newGovType}" })`);
    
    setNewGovTitle('');
    setNewGovZone('');
  };

  const handleArchiveGovAlert = (id: string) => {
    setGovFeed(prev => prev.map(item => {
      if (item.id === id) {
        const nextStatus = item.status === 'active' ? 'archived' : 'active';
        logSyncAction(`system.db().updateDocument("gov_feed/${id}", { status: "${nextStatus}" })`);
        return { ...item, status: nextStatus };
      }
      return item;
    }));
  };

  const handleDeleteGovAlert = (id: string) => {
    setGovFeed(prev => prev.filter(item => item.id !== id));
    logSyncAction(`system.db().deleteDocument("gov_feed/${id}")`);
  };

  // Notification Dispatch Actions
  const handleDispatchNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationMsg.trim()) return;

    const timestamp = new Date().toLocaleTimeString();
    const targetGroup = notificationTarget.toUpperCase();
    const countSimulated = notificationTarget === 'all' ? 142 : notificationTarget === 'guardians' ? 34 : 108;

    const logMsg = `[${timestamp}] Broadcasted "${notificationMsg.substring(0, 32)}..." to group [${targetGroup}] (${countSimulated} devices reached)`;
    setNotificationLogs(prev => [logMsg, ...prev]);
    logSyncAction(`system.notifications().broadcast("${notificationTarget}", "${notificationMsg}")`);

    setNotificationMsg('');
  };

  // Resolve Report/Case Actions
  const handleResolveReport = (id: string) => {
    setReports(prev => prev.map(rep => {
      if (rep.id === id) {
        logSyncAction(`system.db().updateDocument("reports/${id}", { status: "resolved" })`);
        return { ...rep, status: 'resolved' };
      }
      return rep;
    }));
  };

  // AI Configuration Save
  const handleSaveAIConfig = () => {
    logSyncAction(`system.db().writeDocument("config/ai_assistant", { temperature: ${aiTemperature}, maxTokens: ${aiMaxTokens} })`);
    alert("AI Safety Assistant guidance parameters successfully saved.");
  };

  // Diagnostic Console Execute
  const handleExecuteDiagnosticCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosticCommand.trim()) return;

    const cmd = diagnosticCommand.trim();
    const timestamp = new Date().toLocaleTimeString();
    let response = '';

    if (cmd === 'system.directory().fetchProfiles()') {
      response = `FOUND: ${users.length} authenticated profiles. Active IDs: ${users.map(u => u.uid).join(', ')}`;
    } else if (cmd.startsWith('system.directory().fetchProfile(')) {
      const uidMatch = cmd.match(/\(['"](.+?)['"]\)/);
      const uid = uidMatch ? uidMatch[1] : '';
      const u = users.find(x => x.uid === uid);
      response = u ? `PROFILE_RECORD: ${JSON.stringify(u)}` : `ERROR: Profile with ID "${uid}" not found.`;
    } else if (cmd === 'system.db().queryLogs()') {
      response = `SUCCESS: Connected to central cloud database ledger. Status: OPERATIONAL. Cluster ID: "ai-studio-03f54425"`;
    } else if (cmd === 'clear') {
      setSyncLogs([]);
      setDiagnosticCommand('');
      return;
    } else if (cmd === 'help') {
      response = `AVAILABLE DIAGNOSTIC METHODS:
  - system.directory().fetchProfiles()
  - system.directory().fetchProfile("<PROFILE_ID>")
  - system.db().queryLogs()
  - clear`;
    } else {
      response = `PARSE_ERROR: Handshake query failed. Type "help" to list secure diagnostic query codes.`;
    }

    setSyncLogs(prev => [
      `[${timestamp}] DIAG_PROMPT$ ${cmd}`,
      `[${timestamp}] └─ ${response}`,
      ...prev
    ]);
    setDiagnosticCommand('');
  };

  // Filtered list
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.fullName.toLowerCase().includes(searchUserQuery.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchUserQuery.toLowerCase()) ||
                          u.phone.includes(searchUserQuery);
    const matchesFilter = filterUserRole === 'all' || u.role === filterUserRole;
    return matchesSearch && matchesFilter;
  });

  return (
    <div id="admin-dashboard-root" className="min-h-screen w-full bg-bg text-text-main flex flex-col justify-between relative overflow-hidden text-left">
      
      {/* Decorative Blur flares */}
      <div className="absolute top-10 -right-40 w-96 h-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-20 -left-40 w-96 h-96 rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 px-6 py-4 bg-surface/50 border-b border-b-outline/50 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-surface border border-outline/80 flex items-center justify-center shadow-md">
            <ShieldAlert className="w-4 h-4 text-primary animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-widest text-primary block font-bold">ADMIN CONTROL PANEL</span>
            <span className="text-xs text-text-dim block font-semibold">{userProfile?.fullName || 'Root Administrator'}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-[9px] font-mono font-bold text-primary uppercase">ADMIN WORKSPACE ACTIVE</span>
          </div>
          <button 
            id="btn-logout"
            onClick={logout}
            className="p-2 rounded-xl bg-surface border border-outline hover:bg-surface/80 hover:text-accent transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold"
            title="Disconnect administration session"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">LOGOUT</span>
          </button>
        </div>
      </header>

      {/* Grid Layout */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row h-[calc(100vh-140px)] overflow-hidden">
        
        {/* Navigation Sidebar */}
        <aside className="w-full lg:w-64 bg-surface/30 border-b lg:border-b-0 lg:border-r border-outline/45 p-4 overflow-y-auto shrink-0 flex lg:flex-col gap-2 scrollbar-none">
          
          <div className="hidden lg:block pb-4 mb-4 border-b border-outline/30">
            <span className="text-[9px] font-mono font-bold tracking-widest text-text-dim uppercase block">Control Panels</span>
          </div>

          <div className="flex lg:flex-col gap-1.5 w-full overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 whitespace-nowrap lg:whitespace-normal">
            
            <button
              id="admin-btn-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'analytics' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>1. System Analytics</span>
            </button>

            <button
              id="admin-btn-users"
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'users' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>2. Users & Roles</span>
            </button>

            <button
              id="admin-btn-guardians"
              onClick={() => setActiveTab('guardians')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'guardians' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>3. Manage Guardians</span>
            </button>

            <button
              id="admin-btn-articles"
              onClick={() => setActiveTab('articles')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'articles' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>4. Safety Articles</span>
            </button>

            <button
              id="admin-btn-gov-feed"
              onClick={() => setActiveTab('gov_feed')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'gov_feed' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <Megaphone className="w-4 h-4" />
              <span>5. Government Feed</span>
            </button>

            <button
              id="admin-btn-notifications"
              onClick={() => setActiveTab('notifications')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'notifications' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>6. Push Broadcaster</span>
            </button>

            <button
              id="admin-btn-reports"
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'reports' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>7. Security Reports</span>
            </button>

            <button
              id="admin-btn-updates"
              onClick={() => setActiveTab('app_updates')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'app_updates' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>8. Remote Configs</span>
            </button>

            <button
              id="admin-btn-ai-config"
              onClick={() => setActiveTab('ai_config')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'ai_config' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>9. AI Settings</span>
            </button>

            <button
              id="admin-btn-sync-monitor"
              onClick={() => setActiveTab('sync_monitor')}
              className={`flex items-center gap-2.5 py-2 px-3.5 rounded-xl transition-all font-mono text-xs cursor-pointer ${
                activeTab === 'sync_monitor' ? 'text-primary bg-primary/10 font-bold border-l-2 border-primary' : 'text-text-dim hover:text-text-main hover:bg-white/[0.02]'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>10. Cloud Sync Monitor</span>
            </button>

          </div>
        </aside>

        {/* Workspace Display Area */}
        <main className="flex-1 overflow-y-auto p-6 pb-20">
          <AnimatePresence mode="wait">
            
            {/* 1. SYSTEM ANALYTICS VIEW */}
            {activeTab === 'analytics' && (
              <motion.div
                key="analytics-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-xl font-black text-white">Security & Performance Metrics</h2>
                  <p className="text-xs text-text-dim font-medium">Real-time usage stats from device check-ins, geofence monitors, and tracking relays.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <GlassCard glowColor="purple" className="p-4 bg-surface/30">
                    <Users className="w-5 h-5 text-secondary mb-1.5" />
                    <span className="text-[10px] font-mono text-text-dim block uppercase">Active Nodes</span>
                    <span className="text-xl font-extrabold text-white">142 Online</span>
                  </GlassCard>

                  <GlassCard glowColor="emerald" className="p-4 bg-surface/30">
                    <Activity className="w-5 h-5 text-primary mb-1.5" />
                    <span className="text-[10px] font-mono text-text-dim block uppercase">System Load</span>
                    <span className="text-xl font-extrabold text-white">{cpuUsage.toFixed(1)}% CPU</span>
                  </GlassCard>

                  <GlassCard glowColor="amber" className="p-4 bg-surface/30">
                    <Server className="w-5 h-5 text-accent mb-1.5" />
                    <span className="text-[10px] font-mono text-text-dim block uppercase">Network Latency</span>
                    <span className="text-xl font-extrabold text-white">14 ms</span>
                  </GlassCard>

                  <GlassCard glowColor="rose" className="p-4 bg-surface/30">
                    <ShieldCheck className="w-5 h-5 text-red-400 mb-1.5" />
                    <span className="text-[10px] font-mono text-text-dim block uppercase">Uptime Rate</span>
                    <span className="text-xl font-extrabold text-white">99.98%</span>
                  </GlassCard>
                </div>

                <GlassCard glowColor="purple" className="p-5 bg-surface/40">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">Safety Check-ins & Active Tracking Trends</h3>
                      <p className="text-[10px] text-text-dim">Aggregate of GPS checks and geofence tracking loads per weekday</p>
                    </div>
                    <span className="text-[9px] font-mono bg-secondary/15 border border-secondary/30 px-2 py-0.5 rounded text-secondary">LIVE FEED</span>
                  </div>

                  <div className="h-44 w-full bg-bg/50 rounded-xl border border-outline/40 relative overflow-hidden flex items-end p-2">
                    <svg className="w-full h-32 absolute inset-x-0 bottom-6" viewBox="0 0 700 120" preserveAspectRatio="none">
                      <line x1="0" y1="30" x2="700" y2="30" stroke="rgba(165,243,252,0.03)" strokeWidth="1" />
                      <line x1="0" y1="60" x2="700" y2="60" stroke="rgba(165,243,252,0.05)" strokeWidth="1" />
                      <line x1="0" y1="90" x2="700" y2="90" stroke="rgba(165,243,252,0.03)" strokeWidth="1" />

                      <defs>
                        <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#c084fc" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      <path 
                        d="M 50 110 L 50 80 L 150 95 L 250 45 L 350 70 L 450 30 L 550 50 L 650 15 L 650 110 Z" 
                        fill="url(#chartGlow)" 
                      />

                      <motion.path 
                        d="M 50 80 L 150 95 L 250 45 L 350 70 L 450 30 L 550 50 L 650 15" 
                        fill="none" 
                        stroke="#c084fc" 
                        strokeWidth="3.5" 
                        strokeLinecap="round" 
                        initial={{ strokeDasharray: "1000", strokeDashoffset: "1000" }}
                        animate={{ strokeDashoffset: "0" }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                      />

                      <circle cx="50" cy="80" r="4" fill="#a5f3fc" />
                      <circle cx="150" cy="95" r="4" fill="#a5f3fc" />
                      <circle cx="250" cy="45" r="4" fill="#a5f3fc" />
                      <circle cx="350" cy="70" r="4" fill="#a5f3fc" />
                      <circle cx="450" cy="30" r="4" fill="#a5f3fc" />
                      <circle cx="550" cy="50" r="4" fill="#a5f3fc" />
                      <circle cx="650" cy="15" r="4" fill="#a5f3fc" />
                    </svg>

                    <div className="w-full flex justify-between px-6 text-[9px] font-mono text-text-dim relative z-10">
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Sun</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-4 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/[0.01] border border-outline/50">
                      <span className="text-[8px] font-mono text-text-dim block uppercase">Total Active Alerts</span>
                      <span className="font-bold text-white">48 Active</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.01] border border-outline/50">
                      <span className="text-[8px] font-mono text-text-dim block uppercase">Safe check-ins</span>
                      <span className="font-bold text-primary">1,104 Completed</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.01] border border-outline/50">
                      <span className="text-[8px] font-mono text-text-dim block uppercase">Companion Sync</span>
                      <span className="font-bold text-secondary">32 Smartwatches connected</span>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )}

            {/* 2. MANAGE USERS & ROLES */}
            {activeTab === 'users' && (
              <motion.div
                key="users-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div>
                  <h2 className="text-xl font-black text-white">Manage Users ({users.length})</h2>
                  <p className="text-xs text-text-dim">Update member profiles, activate/suspend accounts, and verify secure designations.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-text-dim absolute left-3.5 top-3.5" />
                    <input
                      id="input-user-search"
                      type="text"
                      placeholder="Search by name, email, phone..."
                      value={searchUserQuery}
                      onChange={(e) => setSearchUserQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-surface/40 border border-outline rounded-xl text-xs text-white focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <select
                      id="select-filter-role"
                      value={filterUserRole}
                      onChange={(e) => setFilterUserRole(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-surface/40 border border-outline rounded-xl text-xs text-white focus:outline-none focus:border-primary"
                    >
                      <option value="all">All Modes</option>
                      <option value="user">Protected Users</option>
                      <option value="guardian">Trusted Guardians</option>
                      <option value="admin">Administrators</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredUsers.map((user) => (
                    <GlassCard 
                      key={user.uid} 
                      glowColor={user.status === 'suspended' ? 'rose' : user.role === 'admin' ? 'purple' : 'emerald'}
                      className="p-5 bg-surface/30 relative"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-white">{user.fullName}</h4>
                            <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                              user.role === 'admin' ? 'bg-secondary/20 text-secondary border border-secondary/30' :
                              user.role === 'guardian' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' :
                              'bg-primary/20 text-primary border border-primary/30'
                            }`}>
                              {user.role.toUpperCase()}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-text-dim block mt-1">{user.email}</span>
                          <span className="text-[10px] font-mono text-text-dim block">{user.phone}</span>
                          <span className="text-[9px] text-text-dim block mt-2">Profession: <strong className="text-text-main font-semibold">{user.profession}</strong></span>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <span className={`text-[9px] font-mono font-bold ${user.status === 'active' ? 'text-primary' : 'text-accent'}`}>
                            ● {user.status.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-outline/30 flex justify-between items-center gap-2">
                        <button
                          id={`btn-edit-user-${user.uid}`}
                          onClick={() => setEditingUser(user)}
                          className="flex items-center gap-1 text-[10px] font-mono font-bold text-primary hover:underline cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" /> EDIT DETAILS
                        </button>

                        <div className="flex gap-2">
                          <button
                            id={`btn-suspend-user-${user.uid}`}
                            onClick={() => handleToggleUserStatus(user.uid)}
                            className={`px-2 py-1 text-[9px] font-mono font-bold rounded-lg border transition-all ${
                              user.status === 'active' 
                                ? 'border-accent/30 text-accent hover:bg-accent/10' 
                                : 'border-primary/30 text-primary hover:bg-primary/10'
                            }`}
                          >
                            {user.status === 'active' ? 'SUSPEND' : 'ACTIVATE'}
                          </button>
                          
                          <button
                            id={`btn-delete-user-${user.uid}`}
                            onClick={() => handleDeleteUser(user.uid)}
                            className="p-1 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 cursor-pointer"
                            title="Delete User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>

                {editingUser && (
                  <div className="fixed inset-0 bg-bg/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-[#12131a] border border-outline/50 p-6 rounded-3xl max-w-sm w-full text-left space-y-4 shadow-2xl"
                    >
                      <div>
                        <h3 className="text-base font-extrabold text-white">Update User Details</h3>
                        <p className="text-xs text-text-dim font-mono">ID: {editingUser.uid}</p>
                      </div>

                      <form onSubmit={handleSaveUser} className="space-y-3.5">
                        <div>
                          <label className="block text-[10px] font-mono font-bold text-text-dim uppercase mb-1">Full Name</label>
                          <input
                            type="text"
                            value={editingUser.fullName}
                            onChange={(e) => setEditingUser({ ...editingUser, fullName: e.target.value })}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono font-bold text-text-dim uppercase mb-1">Role Type</label>
                          <select
                            value={editingUser.role}
                            onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                          >
                            <option value="user">User</option>
                            <option value="guardian">Guardian</option>
                            <option value="admin">Administrator</option>
                          </select>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setEditingUser(null)}
                            className="px-3 py-1.5 rounded-lg border border-outline text-xs text-text-dim"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 rounded-lg bg-primary text-xs font-bold text-bg"
                          >
                            Save Updates
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            )}

            {/* 3. MANAGE GUARDIANS */}
            {activeTab === 'guardians' && (
              <motion.div
                key="guardians-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  
                  <div className="lg:col-span-1">
                    <GlassCard glowColor="purple" className="p-5 bg-surface/30 space-y-4">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">Add Guardian Link</h3>
                        <p className="text-[10px] text-text-dim">Assign emergency responders to registered user profiles.</p>
                      </div>

                      <form onSubmit={handleAddGuardian} className="space-y-3">
                        <div>
                          <label htmlFor="guard-name" className="block text-[10px] font-mono text-text-dim mb-1">NAME</label>
                          <input
                            type="text"
                            id="guard-name"
                            placeholder="Warden, Parent, Friend..."
                            value={newGuardianName}
                            onChange={(e) => setNewGuardianName(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                            required
                          />
                        </div>

                        <div>
                          <label htmlFor="guard-phone" className="block text-[10px] font-mono text-text-dim mb-1">PHONE</label>
                          <input
                            type="tel"
                            id="guard-phone"
                            placeholder="+919876500000"
                            value={newGuardianPhone}
                            onChange={(e) => setNewGuardianPhone(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                            required
                          />
                        </div>

                        <div>
                          <label htmlFor="guard-relation" className="block text-[10px] font-mono text-text-dim mb-1">RELATIONSHIP</label>
                          <select
                            id="guard-relation"
                            value={newGuardianRelation}
                            onChange={(e) => setNewGuardianRelation(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                          >
                            <option value="Parent">Parent</option>
                            <option value="Guardian">Guardian</option>
                            <option value="Friend">Friend</option>
                            <option value="School">School/Warden</option>
                            <option value="Relative">Relative</option>
                            <option value="Neighbour">Neighbour</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="guard-link" className="block text-[10px] font-mono text-text-dim mb-1">LINKED USER PROFILE</label>
                          <select
                            id="guard-link"
                            value={newGuardianLinkedUid}
                            onChange={(e) => setNewGuardianLinkedUid(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                          >
                            {users.filter(u => u.role === 'user').map(u => (
                              <option key={u.uid} value={u.uid}>{u.fullName}</option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2 bg-primary text-bg font-bold text-xs rounded-xl hover:opacity-90"
                        >
                          Establish Contact Link
                        </button>
                      </form>
                    </GlassCard>
                  </div>

                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-sm font-extrabold text-white">Active Contact Rings ({guardians.length})</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {guardians.map((guard) => (
                        <GlassCard key={guard.id} className="p-4 bg-surface/30 relative">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-sm font-bold text-white">{guard.name}</h4>
                              <span className="text-[10px] font-mono text-text-dim block mt-1">{guard.phone}</span>
                              <span className="text-[10px] text-primary font-bold block mt-1">Relation: {guard.relation}</span>
                              
                              <div className="mt-3 p-2 bg-bg/50 rounded-xl border border-outline/30">
                                <span className="text-[8px] font-mono text-text-dim uppercase block">Protects User:</span>
                                <span className="text-xs text-white font-bold">{guard.linkedUserName}</span>
                              </div>
                            </div>

                            <button
                              id={`btn-delete-guard-${guard.id}`}
                              onClick={() => handleDeleteGuardian(guard.id, guard.linkedUserUid)}
                              className="p-1.5 rounded-lg border border-red-500/10 text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                              title="Delete link"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </GlassCard>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* 4. MANAGE ARTICLES */}
            {activeTab === 'articles' && (
              <motion.div
                key="articles-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  
                  <div className="lg:col-span-1">
                    <GlassCard glowColor="purple" className="p-5 bg-surface/30 space-y-4">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">Publish Safety Article</h3>
                        <p className="text-[10px] text-text-dim">Write tips on transit precautions, self defense or cyber safety.</p>
                      </div>

                      <form onSubmit={handleAddArticle} className="space-y-3">
                        <div>
                          <label htmlFor="art-title" className="block text-[10px] font-mono text-text-dim mb-1">TITLE</label>
                          <input
                            type="text"
                            id="art-title"
                            placeholder="e.g., Safe Commute Tactics"
                            value={newArticleTitle}
                            onChange={(e) => setNewArticleTitle(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                            required
                          />
                        </div>

                        <div>
                          <label htmlFor="art-cat" className="block text-[10px] font-mono text-text-dim mb-1">CATEGORY</label>
                          <select
                            id="art-cat"
                            value={newArticleCategory}
                            onChange={(e) => setNewArticleCategory(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                          >
                            <option value="Commute">Commute Safety</option>
                            <option value="Technology">Technology</option>
                            <option value="Self Defense">Self Defense</option>
                            <option value="Mental Peace">Mental Peace</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="art-desc" className="block text-[10px] font-mono text-text-dim mb-1">DESCRIPTION SUMMARY</label>
                          <textarea
                            id="art-desc"
                            placeholder="Enter short advisory details..."
                            value={newArticleDesc}
                            onChange={(e) => setNewArticleDesc(e.target.value)}
                            rows={4}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white resize-none"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2 bg-primary text-bg font-bold text-xs rounded-xl hover:opacity-90"
                        >
                          Publish Advisories
                        </button>
                      </form>
                    </GlassCard>
                  </div>

                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-sm font-extrabold text-white">Active Advisories ({articles.length})</h3>
                    <div className="space-y-3">
                      {articles.map((art) => (
                        <GlassCard key={art.id} className="p-5 bg-surface/30">
                          <div className="flex justify-between items-start gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-mono font-bold bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded uppercase">
                                  {art.category}
                                </span>
                                <span className="text-[10px] text-text-dim">By {art.author}</span>
                              </div>
                              <h4 className="text-base font-extrabold text-white">{art.title}</h4>
                              <p className="text-xs text-text-dim leading-relaxed">{art.description}</p>
                            </div>

                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <span className={`text-[9px] font-mono font-bold ${art.status === 'published' ? 'text-primary' : 'text-text-dim'}`}>
                                {art.status.toUpperCase()}
                              </span>
                              <div className="flex gap-1.5 mt-1">
                                <button
                                  id={`btn-toggle-art-${art.id}`}
                                  onClick={() => handleToggleArticleStatus(art.id)}
                                  className="px-2 py-1 bg-white/5 hover:bg-white/10 border border-outline/30 rounded text-[9px] font-mono font-bold text-white transition-all cursor-pointer"
                                >
                                  {art.status === 'published' ? 'DRAFT' : 'PUBLISH'}
                                </button>
                                <button
                                  id={`btn-delete-art-${art.id}`}
                                  onClick={() => handleDeleteArticle(art.id)}
                                  className="p-1.5 border border-red-500/20 text-red-400 hover:bg-red-500/10 rounded transition-all cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </GlassCard>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* 5. GOVERNMENT ALERTS FEED */}
            {activeTab === 'gov_feed' && (
              <motion.div
                key="gov-feed-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  
                  <div className="lg:col-span-1">
                    <GlassCard glowColor="purple" className="p-5 bg-surface/30 space-y-4">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">Issue Official Bulletin</h3>
                        <p className="text-[10px] text-text-dim">Publish instant safety advisories, transit updates or severe warnings.</p>
                      </div>

                      <form onSubmit={handleAddGovAlert} className="space-y-3">
                        <div>
                          <label htmlFor="gov-title" className="block text-[10px] font-mono text-text-dim mb-1">BULLETIN DETAILS</label>
                          <input
                            type="text"
                            id="gov-title"
                            placeholder="e.g. Metro services delayed due to rain"
                            value={newGovTitle}
                            onChange={(e) => setNewGovTitle(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                            required
                          />
                        </div>

                        <div>
                          <label htmlFor="gov-type" className="block text-[10px] font-mono text-text-dim mb-1">ALERT TYPE</label>
                          <select
                            id="gov-type"
                            value={newGovType}
                            onChange={(e) => setNewGovType(e.target.value as any)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                          >
                            <option value="info">General Information</option>
                            <option value="warning">Precautionary Warning</option>
                            <option value="critical">Critical Red Alert</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="gov-zone" className="block text-[10px] font-mono text-text-dim mb-1">TARGET ZONE/REGION</label>
                          <input
                            type="text"
                            id="gov-zone"
                            placeholder="e.g., Delhi NCR, Sector 62 Noida"
                            value={newGovZone}
                            onChange={(e) => setNewGovZone(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2 bg-primary text-bg font-bold text-xs rounded-xl hover:opacity-90"
                        >
                          Disseminate Bulletin
                        </button>
                      </form>
                    </GlassCard>
                  </div>

                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-sm font-extrabold text-white">Active Regional Bulletins ({govFeed.length})</h3>
                    <div className="space-y-3">
                      {govFeed.map((item) => (
                        <GlassCard key={item.id} className="p-4 bg-surface/30">
                          <div className="flex justify-between items-start gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase ${
                                  item.type === 'critical' ? 'bg-red-500/10 border-red-500/20 text-red-400 animate-pulse' :
                                  item.type === 'warning' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                                  'bg-primary/10 border-primary/20 text-primary'
                                }`}>
                                  {item.type}
                                </span>
                                <span className="text-[10px] text-text-dim font-mono">Location: {item.zone}</span>
                              </div>
                              <h4 className="text-sm font-bold text-white">{item.title}</h4>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                id={`btn-archive-gov-${item.id}`}
                                onClick={() => handleArchiveGovAlert(item.id)}
                                className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-outline/30 rounded text-[9px] font-mono font-bold text-white transition-all cursor-pointer"
                              >
                                {item.status === 'active' ? 'ARCHIVE' : 'RESTORE'}
                              </button>
                              <button
                                id={`btn-delete-gov-${item.id}`}
                                onClick={() => handleDeleteGovAlert(item.id)}
                                className="p-1 border border-red-500/20 text-red-400 hover:bg-red-500/10 rounded transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </GlassCard>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* 6. PUSH NOTIFICATION BROADCASTER */}
            {activeTab === 'notifications' && (
              <motion.div
                key="notifications-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  
                  <div className="lg:col-span-1">
                    <GlassCard glowColor="rose" className="p-5 bg-surface/30 space-y-4">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">Instant Safe-Broadcaster</h3>
                        <p className="text-[10px] text-text-dim">Pushes alerts directly to devices. Uses compliant system channels.</p>
                      </div>

                      <form onSubmit={handleDispatchNotification} className="space-y-4">
                        <div>
                          <label htmlFor="prio" className="block text-[10px] font-mono text-text-dim mb-1">SEVERITY PRIORITY</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              id="btn-prio-high"
                              onClick={() => setNotificationPrio('high')}
                              className={`py-1.5 text-xs font-mono font-bold rounded-lg border transition-all ${
                                notificationPrio === 'high' 
                                  ? 'bg-red-500/15 border-red-500/30 text-red-400' 
                                  : 'bg-white/5 border-outline/30 text-text-dim'
                              }`}
                            >
                              HIGH PRIORITY
                            </button>
                            <button
                              type="button"
                              id="btn-prio-norm"
                              onClick={() => setNotificationPrio('normal')}
                              className={`py-1.5 text-xs font-mono font-bold rounded-lg border transition-all ${
                                notificationPrio === 'normal' 
                                  ? 'bg-primary/15 border-primary/30 text-primary' 
                                  : 'bg-white/5 border-outline/30 text-text-dim'
                              }`}
                            >
                              NORMAL
                            </button>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="target" className="block text-[10px] font-mono text-text-dim mb-1">TARGET DEVICE GROUPS</label>
                          <select
                            id="target"
                            value={notificationTarget}
                            onChange={(e) => setNotificationTarget(e.target.value as any)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                          >
                            <option value="all">All Devices (142 nodes)</option>
                            <option value="users">Protected Users (108 nodes)</option>
                            <option value="guardians">Guardians only (34 nodes)</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="alert-msg" className="block text-[10px] font-mono text-text-dim mb-1">ALERT MESSAGE BODY</label>
                          <textarea
                            id="alert-msg"
                            placeholder="Type safety alert copy..."
                            value={notificationMsg}
                            onChange={(e) => setNotificationMsg(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white resize-none"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 bg-accent text-bg font-bold text-xs tracking-wider uppercase rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
                        >
                          <Send className="w-4 h-4 text-bg" /> Broadcast Signal
                        </button>
                      </form>
                    </GlassCard>
                  </div>

                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-sm font-extrabold text-white">Broadcast History Logs</h3>
                    <div className="p-4 bg-bg/50 border border-outline rounded-2xl h-96 overflow-y-auto space-y-3 font-mono text-[11px] text-primary">
                      {notificationLogs.length === 0 ? (
                        <p className="text-text-dim italic">No broadcast events triggered yet during this diagnostic session.</p>
                      ) : (
                        notificationLogs.map((log, idx) => (
                          <div key={idx} className="border-l-2 border-primary/30 pl-2 leading-relaxed">
                            {log}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* 7. SECURITY REPORTS & USER CASES */}
            {activeTab === 'reports' && (
              <motion.div
                key="reports-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div>
                  <h2 className="text-xl font-black text-white">User Support & Security Tickets</h2>
                  <p className="text-xs text-text-dim">Resolve hardware sync errors, telemetry disruptions, or spam alert issues.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {reports.map((rep) => (
                    <GlassCard 
                      key={rep.id} 
                      glowColor={rep.status === 'investigating' ? 'amber' : 'none'}
                      className="p-5 bg-surface/30 relative flex flex-col justify-between h-48"
                    >
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-mono font-bold text-text-dim uppercase">CASE: #{rep.id}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-mono font-bold tracking-wider ${
                            rep.status === 'investigating' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' : 'bg-primary/10 text-primary border border-primary/20'
                          }`}>
                            {rep.status.toUpperCase()}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white">Reporter: {rep.reporterName}</h4>
                        <p className="text-xs text-text-dim line-clamp-3 leading-relaxed">{rep.description}</p>
                      </div>

                      <div className="border-t border-outline/30 pt-3 flex justify-between items-center mt-3">
                        <span className="text-[9px] font-mono text-text-dim uppercase">Type: {rep.type}</span>
                        {rep.status === 'investigating' && (
                          <button
                            id={`btn-resolve-case-${rep.id}`}
                            onClick={() => handleResolveReport(rep.id)}
                            className="px-3 py-1 bg-primary text-bg font-mono font-bold text-[9px] rounded-lg hover:opacity-95 transition-all cursor-pointer"
                          >
                            MARK RESOLVED
                          </button>
                        )}
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 8. REMOTE CONFIGS */}
            {activeTab === 'app_updates' && (
              <motion.div
                key="updates-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div>
                  <h2 className="text-xl font-black text-white">App Distribution & Remote Configs</h2>
                  <p className="text-xs text-text-dim">Configure compliance settings, Play Store parameters and force-upgrade variables.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  <GlassCard className="p-5 bg-surface/30 space-y-4">
                    <h3 className="text-sm font-extrabold text-white">Distribution Parameters</h3>
                    
                    <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                      <div>
                        <span className="text-text-dim block uppercase text-[10px]">LATEST PRODUCTION VER</span>
                        <input
                          type="text"
                          value={latestVersion}
                          onChange={(e) => setLatestVersion(e.target.value)}
                          className="w-full mt-1 px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                        />
                      </div>
                      <div>
                        <span className="text-text-dim block uppercase text-[10px]">MIN COMPLIANT VER</span>
                        <input
                          type="text"
                          value={minVersion}
                          onChange={(e) => setMinVersion(e.target.value)}
                          className="w-full mt-1 px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center border-t border-outline/30 pt-3">
                      <div>
                        <span className="text-xs font-bold text-white block">Force App Upgrade</span>
                        <span className="text-[10px] text-text-dim leading-relaxed block">Prompts users below min-version to update instantly.</span>
                      </div>
                      <button
                        id="btn-toggle-force-upgrade"
                        onClick={() => setForceUpgrade(!forceUpgrade)}
                        className={`w-11 h-6 rounded-full relative transition-all duration-300 flex items-center px-1 border cursor-pointer ${
                          forceUpgrade ? 'bg-primary border-primary' : 'bg-surface border-outline'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-bg shadow-sm transition-all duration-300 ${
                          forceUpgrade ? 'translate-x-5' : 'translate-x-0'
                        }`} />
                      </button>
                    </div>
                  </GlassCard>

                  <GlassCard className="p-5 bg-surface/30 space-y-4">
                    <h3 className="text-sm font-extrabold text-white">App Store Validation</h3>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="text-xs font-bold text-white block">Play Store Rollout Status</span>
                          <span className="text-[10px] text-text-dim leading-relaxed block">Dynamic status representing approval.</span>
                        </div>
                        <select
                          value={playStoreStatus}
                          onChange={(e) => setPlayStoreStatus(e.target.value as any)}
                          className="px-3 py-1.5 bg-bg border border-outline rounded-xl text-xs font-mono text-white"
                        >
                          <option value="active">Active (Rollout)</option>
                          <option value="under_review">Under Review</option>
                        </select>
                      </div>

                      <div className="flex justify-between items-center border-t border-outline/30 pt-3">
                        <div>
                          <span className="text-xs font-bold text-white block">Pre-release Beta Program</span>
                          <span className="text-[10px] text-text-dim leading-relaxed block">Allow registered testers to receive staging coordinates.</span>
                        </div>
                        <button
                          id="btn-toggle-beta-program"
                          onClick={() => setBetaActive(!betaActive)}
                          className={`w-11 h-6 rounded-full relative transition-all duration-300 flex items-center px-1 border cursor-pointer ${
                            betaActive ? 'bg-primary border-primary' : 'bg-surface border-outline'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-full bg-bg shadow-sm transition-all duration-300 ${
                            betaActive ? 'translate-x-5' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>
                    </div>
                  </GlassCard>

                </div>
              </motion.div>
            )}

            {/* 9. AI CONFIGURATION */}
            {activeTab === 'ai_config' && (
              <motion.div
                key="ai-config-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div>
                  <h2 className="text-xl font-black text-white">AI Safety Assistant Configuration</h2>
                  <p className="text-xs text-text-dim">Customize the guidance style, advice length, and instructions for the AI Safety Assistant.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                  
                  <div className="md:col-span-1">
                    <GlassCard glowColor="purple" className="p-5 bg-surface/30 space-y-4">
                      <h3 className="text-xs font-mono font-bold text-primary block uppercase">Guidance Sliders</h3>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-mono text-text-dim uppercase mb-1">AI Brain Version</label>
                          <select
                            value={selectedAiModel}
                            onChange={(e) => setSelectedAiModel(e.target.value)}
                            className="w-full px-3 py-2 bg-bg border border-outline rounded-xl text-xs text-white font-mono"
                          >
                            <option value="gemini-3.5-flash">Gemini 3.5 Flash (Standard)</option>
                            <option value="gemini-3.5-pro">Gemini 3.5 Pro (Refined Reasoning)</option>
                          </select>
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] font-mono mb-1">
                            <span className="text-text-dim">GUIDANCE CREATIVITY</span>
                            <span className="text-primary font-bold">{aiTemperature}</span>
                          </div>
                          <input
                            type="range"
                            min="0.1"
                            max="1.0"
                            step="0.05"
                            value={aiTemperature}
                            onChange={(e) => setAiTemperature(Number(e.target.value))}
                            className="w-full accent-primary cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] font-mono mb-1">
                            <span className="text-text-dim">MAX RESPONSE LENGTH</span>
                            <span className="text-primary font-bold">{aiMaxTokens}</span>
                          </div>
                          <input
                            type="range"
                            min="128"
                            max="2048"
                            step="128"
                            value={aiMaxTokens}
                            onChange={(e) => setAiMaxTokens(Number(e.target.value))}
                            className="w-full accent-primary cursor-pointer"
                          />
                        </div>
                      </div>
                    </GlassCard>
                  </div>

                  <div className="md:col-span-2">
                    <GlassCard glowColor="none" className="p-5 bg-surface/30 space-y-4">
                      <h3 className="text-xs font-mono font-bold text-text-dim block uppercase">AI Safety Guidance Blueprint</h3>

                      <div>
                        <textarea
                          id="textarea-ai-context"
                          value={systemPromptContext}
                          onChange={(e) => setSystemPromptContext(e.target.value)}
                          rows={8}
                          className="w-full p-4 bg-bg border border-outline/40 rounded-2xl text-xs text-white font-mono placeholder-text-dim/40 resize-none focus:outline-none focus:border-primary leading-relaxed"
                        />
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <span className="text-[10px] text-text-dim font-mono">Changes apply to the AI safety assistant's advice parameters.</span>
                        <button
                          id="btn-save-ai-context"
                          onClick={handleSaveAIConfig}
                          className="px-4 py-2 bg-primary text-bg font-mono font-bold text-xs rounded-xl hover:opacity-90 transition-all uppercase cursor-pointer"
                        >
                          SAVE BLUEPRINT
                        </button>
                      </div>
                    </GlassCard>
                  </div>

                </div>
              </motion.div>
            )}

            {/* 10. CLOUD SYNC MONITOR (Completely Redesigned to remove all Firebase/Firestore technical terms) */}
            {activeTab === 'sync_monitor' && (
              <motion.div
                key="sync-monitor-pane"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 text-left"
              >
                <div>
                  <h2 className="text-xl font-black text-white">Cloud Sync Monitor & System Ledger</h2>
                  <p className="text-xs text-text-dim font-medium">Monitor synchronization status, view recent activity logs, check configurations, and troubleshoot system relays.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                  
                  <div className="lg:col-span-1 space-y-4">
                    <GlassCard glowColor="purple" className="p-5 bg-surface/30">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xs font-mono font-bold text-primary block uppercase">Connection Parameters</h3>
                        <Database className="w-4 h-4 text-secondary animate-pulse" />
                      </div>

                      <div className="space-y-3 font-mono text-[10px] text-text-main">
                        <div className="p-2.5 rounded-xl bg-bg border border-outline/40">
                          <span className="text-text-dim uppercase block">Cloud Core Relay ID</span>
                          <span className="text-primary font-bold block mt-0.5 break-all">ai-studio-03f54425-c2f0-471a-8607-24d714ed8491</span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-bg border border-outline/40">
                          <span className="text-text-dim uppercase block">Security Protocol Layer</span>
                          <span className="text-white font-bold block mt-0.5">Admin Relational Key Chain</span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-bg border border-outline/40 flex justify-between items-center">
                          <div>
                            <span className="text-text-dim uppercase block">Sync Region Zone</span>
                            <span className="text-white font-bold block mt-0.5">Primary Cluster Asia</span>
                          </div>
                          <span className="text-[8px] bg-emerald-500/15 text-emerald-400 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">OPERATIONAL</span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-bg border border-outline/40">
                          <span className="text-text-dim uppercase block">System Performance</span>
                          <span className="text-secondary font-bold block mt-0.5">{memoryUsage} MB RAM / {cpuUsage.toFixed(1)}% CPU</span>
                        </div>
                      </div>
                    </GlassCard>

                    <GlassCard glowColor="none" className="p-4 bg-surface/20 text-xs leading-relaxed text-text-dim">
                      <h4 className="text-xs font-black text-white flex items-center gap-1.5 mb-2">
                        <Info className="w-3.5 h-3.5 text-primary" /> System Handshake
                      </h4>
                      <p>
                        The Cloud Sync Monitor lists current system operations and sync status. You can use diagnostic queries below to securely list system directories or query transaction logs.
                      </p>
                    </GlassCard>
                  </div>

                  <div className="lg:col-span-2 flex flex-col justify-between p-5 bg-surface/30 border border-outline/40 rounded-3xl relative overflow-hidden">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xs font-mono font-bold text-primary block uppercase">System Activity Ledger Logs</h3>
                        <span className="text-[8px] font-mono font-bold bg-secondary/15 px-2 py-0.5 rounded text-secondary">ROOT SHELL</span>
                      </div>

                      <div className="h-72 bg-bg/70 border border-outline/40 rounded-2xl p-4 font-mono text-[10px] text-primary overflow-y-auto space-y-2.5 shadow-inner">
                        {syncLogs.map((log, idx) => (
                          <div key={idx} className="leading-relaxed border-l-2 border-primary/20 pl-2 whitespace-pre-line">
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>

                    <form onSubmit={handleExecuteDiagnosticCommand} className="flex gap-2 mt-4">
                      <input
                        id="input-diagnostic-command"
                        type="text"
                        placeholder="Type diagnostic query (e.g., system.directory().fetchProfiles() or help)..."
                        value={diagnosticCommand}
                        onChange={(e) => setDiagnosticCommand(e.target.value)}
                        className="flex-1 px-3 py-2 bg-white/[0.03] border border-outline/40 rounded-xl text-xs text-white font-mono placeholder-text-dim/40 focus:outline-none focus:border-primary"
                      />
                      <button
                        id="btn-run-diagnostic"
                        type="submit"
                        className="px-4 py-2 bg-primary hover:bg-primary/95 text-bg font-mono font-bold text-xs rounded-xl cursor-pointer"
                      >
                        RUN
                      </button>
                    </form>
                  </div>

                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

      </div>

      {/* Footer system indicators */}
      <footer className="relative z-10 px-6 py-3.5 bg-surface/40 border-t border-t-outline/40 flex flex-col md:flex-row justify-between items-center gap-2 text-[10px] font-mono text-text-dim">
        <div className="flex items-center gap-1">
          <ShieldAlert className="w-3.5 h-3.5 text-primary" />
          <span>RAKSHIKA SECURE GATEWAY • CONSOLE ACCESS v1.5.0-STAGE</span>
        </div>
        <div className="flex gap-4">
          <span>SECURE CORE LINK: ACTIVE</span>
          <span>ENCRYPTION: SHIELD ENABLED</span>
          <span>STATUS: STANDBY</span>
        </div>
      </footer>

    </div>
  );
};
