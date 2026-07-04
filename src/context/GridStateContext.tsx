/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  GridSystemState, 
  FaultLog, 
  SystemSettings, 
  UserProfile, 
  ActiveTab, 
  GridStatus, 
  RelayState, 
  FaultType 
} from '../types';

interface GridContextType {
  gridState: GridSystemState;
  logs: FaultLog[];
  settings: SystemSettings;
  profile: UserProfile;
  activeTab: ActiveTab;
  isSidebarOpen: boolean;
  isLoggedIn: boolean;
  alertMessage: { text: string; type: 'error' | 'success' | 'warning' | 'info' } | null;
  chartData: Array<{ time: string; vL1: number; vL2: number; vL3: number; cL1: number; cL2: number; cL3: number }>;
  
  // Actions
  setActiveTab: (tab: ActiveTab) => void;
  setSidebarOpen: (open: boolean) => void;
  simulateFault: (type: FaultType, phase: 'L1' | 'L2' | 'L3' | 'ALL') => void;
  restoreSystem: () => void;
  toggleRelay: (phase: 'L1' | 'L2' | 'L3') => void;
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  updateProfile: (newProfile: Partial<UserProfile>) => void;
  login: (username: string, role: string) => boolean;
  logout: () => void;
  clearAlert: () => void;
  clearHistory: () => void;
}

const GridContext = createContext<GridContextType | undefined>(undefined);

// Initial historical logs to prevent empty tables
const INITIAL_LOGS: FaultLog[] = [
  {
    id: 'FL-9081',
    date: '2026-07-03',
    time: '22:15:30',
    faultType: 'LINE_BREAK',
    phaseAffected: 'L1',
    voltage: '0V / 231V / 230V',
    current: '0.0A / 4.5A / 4.6A',
    status: 'FAULT',
    resolutionState: 'AUTOMATICALLY_ISOLATED',
    description: 'Physical line break detected on Phase L1. Voltage dropped below 180V threshold. Automated relay isolation completed in 320ms.'
  },
  {
    id: 'FL-8942',
    date: '2026-07-02',
    time: '14:32:10',
    faultType: 'OVERLOAD',
    phaseAffected: 'ALL',
    voltage: '210V / 208V / 212V',
    current: '14.2A / 13.9A / 14.5A',
    status: 'FAULT',
    resolutionState: 'AUTOMATICALLY_ISOLATED',
    description: 'Overcurrent peak detected on all lines. Cumulative loads exceeded 10.0A current threshold limit. Relays tripped safely.'
  },
  {
    id: 'FL-8720',
    date: '2026-06-30',
    time: '08:05:00',
    faultType: 'NONE',
    phaseAffected: 'L3',
    voltage: '232V / 231V / 0V',
    current: '4.8A / 4.7A / 0.0A',
    status: 'HEALTHY',
    resolutionState: 'RESOLVED_BY_ADMIN',
    description: 'Manual operator trip of Phase L3 relay for scheduled line maintenance and inspection at Terminal Node C.'
  },
  {
    id: 'FL-8511',
    date: '2026-06-28',
    time: '11:42:19',
    faultType: 'SHORT_CIRCUIT',
    phaseAffected: 'L2',
    voltage: '228V / 12V / 230V',
    current: '4.2A / 35.1A / 4.3A',
    status: 'FAULT',
    resolutionState: 'AUTOMATICALLY_ISOLATED',
    description: 'In-line short circuit on Phase L2. High fault current of 35A bypassed load resistance. Auto-isolation breaker deployed.'
  }
];

export const GridStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Authentication & Navigation
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('gg_logged_in') === 'true';
  });
  const [activeTab, setActiveTabState] = useState<ActiveTab>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [alertMessage, setAlertMessage] = useState<GridContextType['alertMessage']>(null);

  // User Profile
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('gg_profile');
    if (saved) return JSON.parse(saved);
    return {
      name: 'Engr. Sarah Connor',
      email: 's.connor@gridguard.gov',
      role: 'Chief Grid Operations Director',
      accessLevel: 'Level 4 (Super-Administrator)',
      lastLogin: new Date().toLocaleString()
    };
  });

  // Settings
  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('gg_settings');
    if (saved) return JSON.parse(saved);
    return {
      voltageMinThreshold: 180,
      voltageMaxThreshold: 260,
      currentMaxThreshold: 10.0,
      notificationEnabled: true,
      language: 'en',
      autoIsolationDelayMs: 1000
    };
  });

  // Logs
  const [logs, setLogs] = useState<FaultLog[]>(() => {
    const saved = localStorage.getItem('gg_logs');
    if (saved) return JSON.parse(saved);
    return INITIAL_LOGS;
  });

  // Main Core Parameters State
  const [gridState, setGridState] = useState<GridSystemState>(() => {
    return {
      parameters: {
        voltageL1: 231.2,
        voltageL2: 230.8,
        voltageL3: 232.1,
        currentL1: 4.5,
        currentL2: 4.2,
        currentL3: 4.6,
        frequency: 50.02,
        powerFactor: 0.94,
        totalPowerKW: 2.94
      },
      status: 'HEALTHY',
      relayL1: 'ON',
      relayL2: 'ON',
      relayL3: 'ON',
      activeFault: 'NONE',
      lastUpdated: new Date().toLocaleTimeString(),
      uptimePercent: 99.87,
      totalTrips: 14
    };
  });

  // Trend Chart State (Holds last 15 ticks of parameter values)
  const [chartData, setChartData] = useState<GridContextType['chartData']>([]);

  // Keep references to current states so interval can use fresh values without re-running useEffect
  const stateRef = useRef(gridState);
  stateRef.current = gridState;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Persist items on change
  useEffect(() => {
    localStorage.setItem('gg_logged_in', String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('gg_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('gg_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('gg_logs', JSON.stringify(logs));
  }, [logs]);

  // Wrapper for active tab changes (resets alerts or scrolls to top)
  const setActiveTab = (tab: ActiveTab) => {
    setActiveTabState(tab);
    setAlertMessage(null);
  };

  // Populate initial chart data
  useEffect(() => {
    const data = [];
    const now = new Date();
    for (let i = 14; i >= 0; i--) {
      const timeStr = new Date(now.getTime() - i * 2000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      data.push({
        time: timeStr,
        vL1: 228 + Math.random() * 6,
        vL2: 228 + Math.random() * 6,
        vL3: 229 + Math.random() * 6,
        cL1: 4.1 + Math.random() * 0.8,
        cL2: 4.0 + Math.random() * 0.8,
        cL3: 4.2 + Math.random() * 0.8
      });
    }
    setChartData(data);
  }, []);

  // Simulation Interval (Runs every 2 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      // Don't update variables if we are logged out
      if (!isLoggedIn) return;

      const currentState = stateRef.current;
      const currentThresholds = settingsRef.current;

      // Fluctuations (if relays are ON and no fault is blocking it)
      // L1
      const isL1Active = currentState.relayL1 === 'ON' && currentState.activeFault !== 'LINE_BREAK';
      const l1VNoise = isL1Active ? (228 + Math.random() * 10) : 0;
      const l1CNoise = isL1Active ? (3.5 + Math.random() * 2) : 0;

      // L2
      const isL2Active = currentState.relayL2 === 'ON';
      const l2VNoise = isL2Active ? (228 + Math.random() * 10) : 0;
      const l2CNoise = isL2Active ? (3.5 + Math.random() * 2) : 0;

      // L3
      const isL3Active = currentState.relayL3 === 'ON';
      const l3VNoise = isL3Active ? (228 + Math.random() * 10) : 0;
      const l3CNoise = isL3Active ? (3.5 + Math.random() * 2) : 0;

      let nextParams = { ...currentState.parameters };

      // If we are currently experiencing a simulated fault, maintain those fault levels until isolated or restored
      if (currentState.activeFault === 'LINE_BREAK') {
        // Line break simulates L1 breaking (drop L1 voltage to 0, current to 0)
        nextParams.voltageL1 = 0;
        nextParams.currentL1 = 0;
        
        // L2 and L3 remain standard or slightly drop due to grid loading
        if (currentState.relayL2 === 'ON') {
          nextParams.voltageL2 = 224 + Math.random() * 4;
          nextParams.currentL2 = 3.8 + Math.random() * 1;
        } else {
          nextParams.voltageL2 = 0;
          nextParams.currentL2 = 0;
        }

        if (currentState.relayL3 === 'ON') {
          nextParams.voltageL3 = 225 + Math.random() * 4;
          nextParams.currentL3 = 3.9 + Math.random() * 1;
        } else {
          nextParams.voltageL3 = 0;
          nextParams.currentL3 = 0;
        }
      } else if (currentState.activeFault === 'OVERLOAD') {
        // Currents rise on all active lines
        if (currentState.relayL1 === 'ON') nextParams.currentL1 = 14.5 + Math.random() * 1;
        if (currentState.relayL2 === 'ON') nextParams.currentL2 = 13.8 + Math.random() * 1;
        if (currentState.relayL3 === 'ON') nextParams.currentL3 = 14.2 + Math.random() * 1;
        
        // Voltage sags slightly during heavy overload
        if (currentState.relayL1 === 'ON') nextParams.voltageL1 = 198 + Math.random() * 5;
        if (currentState.relayL2 === 'ON') nextParams.voltageL2 = 196 + Math.random() * 5;
        if (currentState.relayL3 === 'ON') nextParams.voltageL3 = 199 + Math.random() * 5;
      } else if (currentState.activeFault === 'SHORT_CIRCUIT') {
        // Massive current spike on L2, voltage drops to near 0
        if (currentState.relayL2 === 'ON') {
          nextParams.voltageL2 = 8 + Math.random() * 5;
          nextParams.currentL2 = 34 + Math.random() * 3;
        }
        // Others sag or fluctuate
        if (currentState.relayL1 === 'ON') {
          nextParams.voltageL1 = 205 + Math.random() * 8;
          nextParams.currentL1 = 4.0 + Math.random() * 1;
        }
        if (currentState.relayL3 === 'ON') {
          nextParams.voltageL3 = 207 + Math.random() * 8;
          nextParams.currentL3 = 4.1 + Math.random() * 1;
        }
      } else {
        // NORMAL SIMULATION FLUTTER
        if (currentState.relayL1 === 'ON') {
          nextParams.voltageL1 = Number(l1VNoise.toFixed(1));
          nextParams.currentL1 = Number(l1CNoise.toFixed(1));
        } else {
          nextParams.voltageL1 = 0;
          nextParams.currentL1 = 0;
        }

        if (currentState.relayL2 === 'ON') {
          nextParams.voltageL2 = Number(l2VNoise.toFixed(1));
          nextParams.currentL2 = Number(l2CNoise.toFixed(1));
        } else {
          nextParams.voltageL2 = 0;
          nextParams.currentL2 = 0;
        }

        if (currentState.relayL3 === 'ON') {
          nextParams.voltageL3 = Number(l3VNoise.toFixed(1));
          nextParams.currentL3 = Number(l3CNoise.toFixed(1));
        } else {
          nextParams.voltageL3 = 0;
          nextParams.currentL3 = 0;
        }
      }

      // Shared Grid Frequency & Power Factor flutter
      nextParams.frequency = Number((49.85 + Math.random() * 0.3).toFixed(2));
      nextParams.powerFactor = Number((0.92 + Math.random() * 0.05).toFixed(2));

      // Calculate kW = (V1*I1 + V2*I2 + V3*I3) * PF / 1000
      const activePower = (
        (nextParams.voltageL1 * nextParams.currentL1) + 
        (nextParams.voltageL2 * nextParams.currentL2) + 
        (nextParams.voltageL3 * nextParams.currentL3)
      ) * nextParams.powerFactor / 1000;
      nextParams.totalPowerKW = Number(activePower.toFixed(2));

      // Determine Grid Health Status based on logic rules:
      let currentStatus: GridStatus = 'HEALTHY';
      
      // If any relay is manual/automatic OFF, system health might display warnings or normal info
      const openRelayCount = 
        (currentState.relayL1 === 'OFF' ? 1 : 0) + 
        (currentState.relayL2 === 'OFF' ? 1 : 0) + 
        (currentState.relayL3 === 'OFF' ? 1 : 0);

      if (currentState.activeFault !== 'NONE') {
        currentStatus = 'FAULT';
      } else if (openRelayCount > 0) {
        currentStatus = 'WARNING'; // Breakers tripped or opened manually is a warning state
      } else {
        // Check if any parameters cross warning thresholds
        const vL1 = nextParams.voltageL1;
        const vL2 = nextParams.voltageL2;
        const vL3 = nextParams.voltageL3;
        const cL1 = nextParams.currentL1;
        const cL2 = nextParams.currentL2;
        const cL3 = nextParams.currentL3;

        const isLowV = (vL1 > 0 && vL1 < currentThresholds.voltageMinThreshold) || 
                       (vL2 > 0 && vL2 < currentThresholds.voltageMinThreshold) || 
                       (vL3 > 0 && vL3 < currentThresholds.voltageMinThreshold);

        const isHighV = vL1 > currentThresholds.voltageMaxThreshold || 
                        vL2 > currentThresholds.voltageMaxThreshold || 
                        vL3 > currentThresholds.voltageMaxThreshold;

        const isOverCurrent = cL1 > currentThresholds.currentMaxThreshold || 
                              cL2 > currentThresholds.currentMaxThreshold || 
                              cL3 > currentThresholds.currentMaxThreshold;

        if (isLowV || isHighV || isOverCurrent) {
          currentStatus = 'WARNING';
        }
      }

      // Update states
      setGridState(prev => ({
        ...prev,
        parameters: nextParams,
        status: currentStatus,
        lastUpdated: new Date().toLocaleTimeString()
      }));

      // Append chart tick
      setChartData(prev => {
        const sliced = prev.slice(-14); // Keep last 15 ticks
        return [...sliced, {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          vL1: Number(nextParams.voltageL1.toFixed(1)),
          vL2: Number(nextParams.voltageL2.toFixed(1)),
          vL3: Number(nextParams.voltageL3.toFixed(1)),
          cL1: Number(nextParams.currentL1.toFixed(1)),
          cL2: Number(nextParams.currentL2.toFixed(1)),
          cL3: Number(nextParams.currentL3.toFixed(1)),
        }];
      });

    }, 2000);

    return () => clearInterval(interval);
  }, [isLoggedIn]);

  // AUTOMATIC SOFTWARE FAULT DETECTION & ISOLATION SYSTEM (Core Feature)
  // This watches the parameters state. If any fault conditions are met, it triggers the automatic software relay isolation.
  useEffect(() => {
    if (gridState.activeFault === 'NONE') return;

    // Simulate isolation delay
    const isolationTimer = setTimeout(() => {
      let isL1Tripped = gridState.relayL1 === 'OFF';
      let isL2Tripped = gridState.relayL2 === 'OFF';
      let isL3Tripped = gridState.relayL3 === 'OFF';
      let phaseAffected: 'L1' | 'L2' | 'L3' | 'ALL' | 'NONE' = 'NONE';
      let description = '';

      if (gridState.activeFault === 'LINE_BREAK' && gridState.relayL1 === 'ON') {
        isL1Tripped = true;
        phaseAffected = 'L1';
        description = 'L1 Line Break Detected: Voltage on Phase L1 dropped to 0V. Auto-isolation controller triggered automatic break-isolation logic, safely opening Relay L1 to isolate downstream substation grids.';
      } else if (gridState.activeFault === 'OVERLOAD' && (gridState.relayL1 === 'ON' || gridState.relayL2 === 'ON' || gridState.relayL3 === 'ON')) {
        isL1Tripped = true;
        isL2Tripped = true;
        isL3Tripped = true;
        phaseAffected = 'ALL';
        description = 'System-wide Overload: Phase currents exceeded safety threshold limits of ' + settings.currentMaxThreshold + 'A. Automatic multi-line isolation triggered to safeguard high-tension transformers.';
      } else if (gridState.activeFault === 'SHORT_CIRCUIT' && gridState.relayL2 === 'ON') {
        isL2Tripped = true;
        phaseAffected = 'L2';
        description = 'L2 Phase-to-Ground Short Circuit: Immediate current surge (34.5A+) detected. Thermal and magnetic isolation curves activated. Relay L2 tripped within 150ms.';
      } else {
        // Already isolated
        return;
      }

      // Add log
      const logId = 'FL-' + Math.floor(1000 + Math.random() * 9000);
      const newLog: FaultLog = {
        id: logId,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        faultType: gridState.activeFault,
        phaseAffected,
        voltage: `${gridState.activeFault === 'LINE_BREAK' ? '0V' : '204V'} / ${gridState.activeFault === 'SHORT_CIRCUIT' ? '8V' : '210V'} / 215V`,
        current: `${gridState.activeFault === 'LINE_BREAK' ? '0.0A' : '14.5A'} / ${gridState.activeFault === 'SHORT_CIRCUIT' ? '35.2A' : '14.0A'} / 14.1A`,
        status: 'FAULT',
        resolutionState: 'AUTOMATICALLY_ISOLATED',
        description
      };

      setLogs(prev => [newLog, ...prev]);
      
      // Update Grid State
      setGridState(prev => {
        const nextParams = { ...prev.parameters };
        if (isL1Tripped) { nextParams.voltageL1 = 0; nextParams.currentL1 = 0; }
        if (isL2Tripped) { nextParams.voltageL2 = 0; nextParams.currentL2 = 0; }
        if (isL3Tripped) { nextParams.voltageL3 = 0; nextParams.currentL3 = 0; }
        
        const activePower = (
          (nextParams.voltageL1 * nextParams.currentL1) + 
          (nextParams.voltageL2 * nextParams.currentL2) + 
          (nextParams.voltageL3 * nextParams.currentL3)
        ) * nextParams.powerFactor / 1000;
        nextParams.totalPowerKW = Number(activePower.toFixed(2));

        return {
          ...prev,
          parameters: nextParams,
          relayL1: isL1Tripped ? 'OFF' : prev.relayL1,
          relayL2: isL2Tripped ? 'OFF' : prev.relayL2,
          relayL3: isL3Tripped ? 'OFF' : prev.relayL3,
          activeFault: 'NONE', // Fault is isolated, state transitions to Warning / Tripped status
          status: 'WARNING',
          totalTrips: prev.totalTrips + (phaseAffected === 'ALL' ? 3 : 1)
        };
      });

      if (settings.notificationEnabled) {
        setAlertMessage({
          text: `🔴 GRID ALARM: ${phaseAffected} Auto-Isolation Relay Deployed!`,
          type: 'error'
        });
      }

    }, settings.autoIsolationDelayMs);

    return () => clearTimeout(isolationTimer);
  }, [gridState.activeFault]);

  // ACTIONS

  // 1. Simulate Fault
  const simulateFault = (type: FaultType, phase: 'L1' | 'L2' | 'L3' | 'ALL') => {
    if (gridState.status === 'FAULT' || gridState.activeFault !== 'NONE') {
      setAlertMessage({
        text: "⚠️ A fault simulation is already active or being isolated. Please clear/restore the system first.",
        type: 'warning'
      });
      return;
    }

    setGridState(prev => {
      const nextParams = { ...prev.parameters };
      if (type === 'LINE_BREAK') {
        nextParams.voltageL1 = 0;
        nextParams.currentL1 = 0;
      } else if (type === 'OVERLOAD') {
        nextParams.currentL1 = 15.2;
        nextParams.currentL2 = 14.8;
        nextParams.currentL3 = 15.0;
        nextParams.voltageL1 = 195;
        nextParams.voltageL2 = 194;
        nextParams.voltageL3 = 195;
      } else if (type === 'SHORT_CIRCUIT') {
        nextParams.voltageL2 = 6;
        nextParams.currentL2 = 36.8;
      }

      return {
        ...prev,
        parameters: nextParams,
        activeFault: type,
        status: 'FAULT'
      };
    });

    setAlertMessage({
      text: `⚡ Simulated ${type.replace('_', ' ')} incident on Phase ${phase}. Automated software isolation is assessing line telemetry...`,
      type: 'warning'
    });
  };

  // 2. Restore System
  const restoreSystem = () => {
    // Check if relays need turning back on
    setGridState(prev => ({
      ...prev,
      parameters: {
        voltageL1: 232.4,
        voltageL2: 231.1,
        voltageL3: 232.9,
        currentL1: 4.6,
        currentL2: 4.3,
        currentL3: 4.7,
        frequency: 50.00,
        powerFactor: 0.95,
        totalPowerKW: 2.98
      },
      relayL1: 'ON',
      relayL2: 'ON',
      relayL3: 'ON',
      activeFault: 'NONE',
      status: 'HEALTHY'
    }));

    // Add recovery log
    const logId = 'FL-' + Math.floor(1000 + Math.random() * 9000);
    const newLog: FaultLog = {
      id: logId,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      faultType: 'NONE',
      phaseAffected: 'ALL',
      voltage: '232V / 231V / 233V',
      current: '4.6A / 4.3A / 4.7A',
      status: 'HEALTHY',
      resolutionState: 'RESOLVED_BY_ADMIN',
      description: 'System Restoration: Admin manually triggered total grid restoration. All high-voltage relays reset to ON. Nominal voltage and frequency restored.'
    };

    setLogs(prev => [newLog, ...prev]);

    setAlertMessage({
      text: "🟢 GRID RECOVERY: Full grid restoration complete. Relays engaged.",
      type: 'success'
    });
  };

  // 3. Toggle Relay manually
  const toggleRelay = (phase: 'L1' | 'L2' | 'L3') => {
    setGridState(prev => {
      const field = `relay${phase}` as 'relayL1' | 'relayL2' | 'relayL3';
      const nextState: RelayState = prev[field] === 'ON' ? 'OFF' : 'ON';
      
      const nextParams = { ...prev.parameters };
      const vField = `voltage${phase}` as 'voltageL1' | 'voltageL2' | 'voltageL3';
      const cField = `current${phase}` as 'currentL1' | 'currentL2' | 'currentL3';

      if (nextState === 'OFF') {
        nextParams[vField] = 0;
        nextParams[cField] = 0;
      } else {
        // Back on
        nextParams[vField] = 230 + Math.random() * 4;
        nextParams[cField] = 4.0 + Math.random() * 1;
      }

      // Calculate new Power
      const activePower = (
        (nextParams.voltageL1 * nextParams.currentL1) + 
        (nextParams.voltageL2 * nextParams.currentL2) + 
        (nextParams.voltageL3 * nextParams.currentL3)
      ) * nextParams.powerFactor / 1000;
      nextParams.totalPowerKW = Number(activePower.toFixed(2));

      // Append log
      const logId = 'FL-' + Math.floor(1000 + Math.random() * 9000);
      const newLog: FaultLog = {
        id: logId,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        faultType: 'NONE',
        phaseAffected: phase,
        voltage: `${nextParams.voltageL1}V / ${nextParams.voltageL2}V / ${nextParams.voltageL3}V`,
        current: `${nextParams.currentL1}A / ${nextParams.currentL2}A / ${nextParams.currentL3}A`,
        status: 'WARNING',
        resolutionState: nextState === 'OFF' ? 'ACTIVE_TRIPPED' : 'NORMAL_OPERATION',
        description: `Manual relay override: Admin manually switched Relay ${phase} to ${nextState}.`
      };

      setLogs(logsPrev => [newLog, ...logsPrev]);

      return {
        ...prev,
        [field]: nextState,
        parameters: nextParams,
        totalTrips: nextState === 'OFF' ? prev.totalTrips + 1 : prev.totalTrips
      };
    });

    setAlertMessage({
      text: `ℹ️ Manual relay override: Relay ${phase} state switched.`,
      type: 'info'
    });
  };

  // 4. Update Settings
  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    setAlertMessage({
      text: "⚙️ Settings applied and saved successfully.",
      type: 'success'
    });
  };

  // 5. Update Profile
  const updateProfile = (newProfile: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...newProfile }));
    setAlertMessage({
      text: "👤 Profile details updated.",
      type: 'success'
    });
  };

  // 6. Login simulation
  const login = (username: string, role: string): boolean => {
    if (username.trim() === '') return false;
    
    setProfile(prev => ({
      ...prev,
      name: username,
      role: role || 'SCADA Systems Engineer',
      lastLogin: new Date().toLocaleString()
    }));
    setIsLoggedIn(true);
    setActiveTabState('dashboard');
    return true;
  };

  // 7. Logout
  const logout = () => {
    setIsLoggedIn(false);
    setAlertMessage({
      text: "🔒 Logged out of GridGuard AI successfully.",
      type: 'success'
    });
  };

  // 8. Clear notifications
  const clearAlert = () => {
    setAlertMessage(null);
  };

  // 9. Clear Logs History
  const clearHistory = () => {
    setLogs([]);
    setAlertMessage({
      text: "🗑️ Fault event logs history purged.",
      type: 'info'
    });
  };

  return (
    <GridContext.Provider
      value={{
        gridState,
        logs,
        settings,
        profile,
        activeTab,
        isSidebarOpen,
        isLoggedIn,
        alertMessage,
        chartData,
        
        setActiveTab,
        setSidebarOpen,
        simulateFault,
        restoreSystem,
        toggleRelay,
        updateSettings,
        updateProfile,
        login,
        logout,
        clearAlert,
        clearHistory
      }}
    >
      {children}
    </GridContext.Provider>
  );
};

export const useGrid = () => {
  const context = useContext(GridContext);
  if (context === undefined) {
    throw new Error('useGrid must be used within a GridStateProvider');
  }
  return context;
};
