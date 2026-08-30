import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, SummaryKPIs, Detection, Alert } from '../types';
import { ApiService } from '../services/api';

export interface ToastMessage {
  id: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'CRITICAL';
  title: string;
  message: string;
  timestamp: string;
}

interface AppContextType {
  currentUser: User | null;
  currentRole: UserRole;
  currentPath: string;
  routeParams: Record<string, string>;
  kpis: SummaryKPIs | null;
  activeAlerts: Alert[];
  recentDetections: Detection[];
  toasts: ToastMessage[];
  wsConnected: boolean;
  isOfflineSimulated: boolean;
  offlineQueuedCount: number;
  isSyncing: boolean;
  audioAlertsEnabled: boolean;
  navigate: (path: string, params?: Record<string, string>) => void;
  switchRole: (role: UserRole) => Promise<void>;
  login: (email: string, password?: string) => Promise<void>;
  logout: () => void;
  toggleOfflineSimulation: () => void;
  toggleAudioAlerts: () => void;
  addToast: (toast: Omit<ToastMessage, 'id' | 'timestamp'>) => void;
  removeToast: (id: string) => void;
  refreshData: () => Promise<void>;
  // Demo Runner
  runDemoScenarioStep: (stepNumber: number) => Promise<void>;
  resetDemoBaseline: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: 'user-operator',
    name: 'Marcus Chen',
    email: 'operator@oceanguard.ai',
    role: 'FIELD_OPERATOR',
    organizationId: 'org-1',
    status: 'ACTIVE',
    createdAt: '2026-01-12T09:30:00Z',
    lastLogin: new Date().toISOString(),
  });

  const [currentPath, setCurrentPath] = useState<string>('/dashboard');
  const [routeParams, setRouteParams] = useState<Record<string, string>>({});
  const [kpis, setKpis] = useState<SummaryKPIs | null>(null);
  const [activeAlerts, setActiveAlerts] = useState<Alert[]>([]);
  const [recentDetections, setRecentDetections] = useState<Detection[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [isOfflineSimulated, setIsOfflineSimulated] = useState<boolean>(false);
  const [offlineQueuedCount, setOfflineQueuedCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [audioAlertsEnabled, setAudioAlertsEnabled] = useState<boolean>(true);

  const navigate = useCallback((path: string, params: Record<string, string> = {}) => {
    setCurrentPath(path);
    setRouteParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id' | 'timestamp'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const newToast: ToastMessage = {
      ...toast,
      id,
      timestamp: new Date().toLocaleTimeString(),
    };
    setToasts((prev) => [newToast, ...prev.slice(0, 4)]);

    // Auto dismiss after 6 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [kpiData, alertsData, recents] = await Promise.all([
        ApiService.getSummaryKPIs(),
        ApiService.getAlerts(),
        ApiService.getRecentDetections(),
      ]);
      setKpis(kpiData);
      setActiveAlerts(alertsData.filter((a) => a.status !== 'RESOLVED' && a.status !== 'DISMISSED'));
      setRecentDetections(recents);
    } catch (err) {
      console.warn('Refresh data failed:', err);
    }
  }, []);

  // Initialize data on mount
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // WebSocket Connection
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: any = null;

    const connectWs = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      try {
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          setWsConnected(true);
        };

        ws.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);

            if (payload.type === 'ALERT_TRIGGERED' || payload.type === 'DEMO_DETECTION_TRIGGERED') {
              refreshData();
              addToast({
                type: 'CRITICAL',
                title: 'CRITICAL DEBRIS ALERT',
                message: payload.data?.alert?.message || 'High hazard debris cluster detected in fairway.',
              });
            } else if (payload.type === 'MISSION_CREATED') {
              refreshData();
              addToast({
                type: 'SUCCESS',
                title: 'CLEANUP MISSION DISPATCHED',
                message: `Mission ${payload.data.id} scheduled for ${payload.data.zoneName}.`,
              });
            } else if (payload.type === 'DASHBOARD_UPDATED') {
              setKpis(payload.data);
            }
          } catch (e) {
            // ignore
          }
        };

        ws.onclose = () => {
          setWsConnected(false);
          reconnectTimeout = setTimeout(connectWs, 4000);
        };

        ws.onerror = () => {
          setWsConnected(false);
        };
      } catch (err) {
        setWsConnected(false);
        reconnectTimeout = setTimeout(connectWs, 4000);
      }
    };

    connectWs();

    return () => {
      if (ws) ws.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, [addToast, refreshData]);

  const switchRole = async (role: UserRole) => {
    try {
      const res = await ApiService.demoLogin(role);
      setCurrentUser(res.user);
      localStorage.setItem('oceanguard_token', res.token);
      addToast({
        type: 'INFO',
        title: 'ROLE SWITCHED',
        message: `Switched operational role to ${role.replace('_', ' ')} (${res.user.name})`,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const login = async (email: string, password?: string) => {
    const res = await ApiService.login(email, password);
    setCurrentUser(res.user);
    localStorage.setItem('oceanguard_token', res.token);
    navigate('/dashboard');
    addToast({
      type: 'SUCCESS',
      title: 'AUTHENTICATION SUCCESSFUL',
      message: `Welcome back, ${res.user.name} (${res.user.role}).`,
    });
  };

  const logout = () => {
    localStorage.removeItem('oceanguard_token');
    setCurrentUser(null);
    navigate('/login');
    addToast({
      type: 'INFO',
      title: 'SESSION TERMINATED',
      message: 'Logged out of OceanGuard Command System.',
    });
  };

  const toggleOfflineSimulation = () => {
    if (!isOfflineSimulated) {
      setIsOfflineSimulated(true);
      setOfflineQueuedCount(23);
      addToast({
        type: 'WARNING',
        title: 'OFFLINE MODE ACTIVATED',
        message: 'Camera ONLINE, AI RUNNING, Internet OFFLINE. 23 events queued locally.',
      });
    } else {
      setIsSyncing(true);
      addToast({
        type: 'INFO',
        title: 'CONNECTION RESTORED',
        message: 'Syncing 23 queued telemetry records with command center...',
      });
      setTimeout(() => {
        setIsOfflineSimulated(false);
        setIsSyncing(false);
        setOfflineQueuedCount(0);
        addToast({
          type: 'SUCCESS',
          title: 'SYNC COMPLETE',
          message: 'All 23 queued offline events synchronized successfully.',
        });
      }, 1800);
    }
  };

  const toggleAudioAlerts = () => {
    setAudioAlertsEnabled((prev) => !prev);
  };

  // Hackathon Demo Scenario Runner
  const runDemoScenarioStep = async (stepNumber: number) => {
    switch (stepNumber) {
      case 1:
        await switchRole('FIELD_OPERATOR');
        navigate('/login');
        break;
      case 2:
        navigate('/dashboard');
        await refreshData();
        break;
      case 3:
        navigate('/monitoring');
        break;
      case 4:
      case 5:
      case 6:
        // Trigger Step 4 & 5 (Track #1042 + 89/100 Critical Risk + Critical Alert)
        await ApiService.triggerDemoStep1042();
        await refreshData();
        navigate('/detections/det-demo-1042');
        addToast({
          type: 'CRITICAL',
          title: 'DEMO STEP 4/5 TRIGGERED',
          message: 'Track #1042 detected: 89/100 Critical Risk Debris Cluster in Zone 4.',
        });
        break;
      case 7:
        // Acknowledge alert
        await ApiService.updateAlertStatus('alt-demo-1042', 'ACKNOWLEDGED', 'Marcus Chen');
        await refreshData();
        addToast({
          type: 'INFO',
          title: 'ALERT ACKNOWLEDGED',
          message: 'Operator Marcus Chen acknowledged Critical Alert alt-demo-1042.',
        });
        break;
      case 8:
      case 9:
        // Create mission CM-204 & assign Coastal Team A
        const missionRes = await ApiService.createDemoMissionCM204();
        await refreshData();
        navigate(`/cleanup/${missionRes.data?.id || 'CM-204'}`);
        addToast({
          type: 'SUCCESS',
          title: 'MISSION CM-204 CREATED',
          message: 'Assigned to Coastal Team A: 82kg estimated debris, 146 detections.',
        });
        break;
      case 10:
        // Change status to IN_PROGRESS
        await ApiService.updateCleanupMission('CM-204', { status: 'IN_PROGRESS' });
        await refreshData();
        addToast({
          type: 'INFO',
          title: 'MISSION IN PROGRESS',
          message: 'Mission CM-204 status advanced: ASSIGNED → IN_PROGRESS.',
        });
        break;
      case 11:
        // Upload Evidence
        await ApiService.uploadMissionEvidence('CM-204', {
          type: 'AFTER',
          fileUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
          caption: 'Cleared Zone 4 fairway surface following recovery operation',
          uploadedBy: 'David Silva (Coastal Team A)',
        });
        await refreshData();
        addToast({
          type: 'SUCCESS',
          title: 'EVIDENCE UPLOADED',
          message: 'Post-recovery verification photo logged for Mission CM-204.',
        });
        break;
      case 12:
      case 13:
        // Complete mission CM-204
        await ApiService.updateCleanupMission('CM-204', {
          status: 'COMPLETED',
          actualQuantityKg: 86.4,
          notes: 'Successfully recovered 86.4kg derelict fishing nets and floating polymer containers.',
        });
        await refreshData();
        addToast({
          type: 'SUCCESS',
          title: 'MISSION COMPLETED',
          message: 'CM-204 completed: Detections resolved, Hotspot #2 updated, KPIs synchronized.',
        });
        break;
      case 14:
        navigate('/analytics');
        break;
      case 15:
        navigate('/reports');
        break;
      default:
        break;
    }
  };

  const resetDemoBaseline = async () => {
    await ApiService.resetDemo();
    await refreshData();
    navigate('/dashboard');
    addToast({
      type: 'INFO',
      title: 'DEMO RESET',
      message: 'Database, alerts, detections, and missions reset to initial baseline.',
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole: currentUser?.role || 'FIELD_OPERATOR',
        currentPath,
        routeParams,
        kpis,
        activeAlerts,
        recentDetections,
        toasts,
        wsConnected,
        isOfflineSimulated,
        offlineQueuedCount,
        isSyncing,
        audioAlertsEnabled,
        navigate,
        switchRole,
        login,
        logout,
        toggleOfflineSimulation,
        toggleAudioAlerts,
        addToast,
        removeToast,
        refreshData,
        runDemoScenarioStep,
        resetDemoBaseline,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
