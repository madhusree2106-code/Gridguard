/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GridStatus = 'HEALTHY' | 'WARNING' | 'FAULT';
export type RelayState = 'ON' | 'OFF';
export type FaultType = 'NONE' | 'LINE_BREAK' | 'OVERLOAD' | 'SHORT_CIRCUIT';
export type ResolutionState = 'AUTOMATICALLY_ISOLATED' | 'RESOLVED_BY_ADMIN' | 'ACTIVE_TRIPPED' | 'NORMAL_OPERATION';

export interface GridParameters {
  voltageL1: number;
  voltageL2: number;
  voltageL3: number;
  currentL1: number;
  currentL2: number;
  currentL3: number;
  frequency: number;
  powerFactor: number;
  totalPowerKW: number;
}

export interface GridSystemState {
  parameters: GridParameters;
  status: GridStatus;
  relayL1: RelayState;
  relayL2: RelayState;
  relayL3: RelayState;
  activeFault: FaultType;
  lastUpdated: string;
  uptimePercent: number;
  totalTrips: number;
}

export interface FaultLog {
  id: string;
  date: string;
  time: string;
  faultType: string;
  phaseAffected: 'L1' | 'L2' | 'L3' | 'ALL' | 'NONE';
  voltage: string; // e.g. "0V / 230V / 230V"
  current: string; // e.g. "0A / 4.2A / 4.1A"
  status: GridStatus;
  resolutionState: string;
  description: string;
}

export interface SystemSettings {
  voltageMinThreshold: number;
  voltageMaxThreshold: number;
  currentMaxThreshold: number;
  notificationEnabled: boolean;
  language: 'en' | 'es' | 'de' | 'hi';
  autoIsolationDelayMs: number;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  accessLevel: string;
  lastLogin: string;
}

export type ActiveTab = 
  | 'dashboard' 
  | 'monitoring' 
  | 'faults' 
  | 'relays' 
  | 'history' 
  | 'analytics' 
  | 'settings' 
  | 'profile' 
  | 'about';
