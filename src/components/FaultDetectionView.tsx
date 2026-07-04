/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useGrid } from '../context/GridStateContext';
import { 
  ShieldAlert, 
  RefreshCw, 
  AlertOctagon, 
  Zap, 
  HelpCircle, 
  Activity, 
  Power,
  ShieldCheck,
  ChevronRight,
  Database
} from 'lucide-react';

export default function FaultDetectionView() {
  const { gridState, simulateFault, restoreSystem, settings } = useGrid();

  const getStepStatus = (stepIndex: number) => {
    // Determine active stage based on grid state
    const isFaultActive = gridState.activeFault !== 'NONE';
    const isTripped = gridState.relayL1 === 'OFF' || gridState.relayL2 === 'OFF' || gridState.relayL3 === 'OFF';

    switch (stepIndex) {
      case 1:
        return !isFaultActive && !isTripped ? 'active' : 'completed';
      case 2:
        return isFaultActive ? 'active' : (isTripped ? 'completed' : 'pending');
      case 3:
        return isFaultActive ? 'active' : (isTripped ? 'completed' : 'pending');
      case 4:
        return isTripped ? 'completed' : 'pending';
      default:
        return 'pending';
    }
  };

  const getStepStyles = (status: 'active' | 'completed' | 'pending') => {
    switch (status) {
      case 'active':
        return 'border-amber-500 bg-amber-500/10 text-amber-400 glow-orange';
      case 'completed':
        return 'border-emerald-500 bg-emerald-500/10 text-emerald-400 glow-green';
      case 'pending':
        return 'border-slate-850 bg-slate-900/30 text-slate-500';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Simulation Triggers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* LINE BREAK CARD */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-lg flex flex-col justify-between">
          <div>
            <div className="p-3 bg-scada-red/10 text-scada-red border border-scada-red/20 rounded-md w-fit mb-4">
              <Power className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Conductor Line Break (L1)
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mt-2">
              Simulates a physical structural break on high-tension LT Line Phase L1. Voltage immediately collapses to 0V. Automatically trips Relay L1 to isolate.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <button
              id="fault-sim-l1-break"
              onClick={() => simulateFault('LINE_BREAK', 'L1')}
              disabled={gridState.status === 'FAULT'}
              className="w-full py-3 bg-scada-red hover:bg-[#dc2626] text-white rounded-md font-sans font-bold text-xs tracking-widest uppercase transition-all border border-transparent disabled:bg-slate-900 disabled:text-slate-500 disabled:shadow-none shadow-[0_0_15px_rgba(239,68,68,0.3)] cursor-pointer"
            >
              TRIGGER PHASE L1 LINE BREAK
            </button>
          </div>
        </div>

        {/* OVERLOAD CARD */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-lg flex flex-col justify-between">
          <div>
            <div className="p-3 bg-scada-orange/10 text-scada-orange border border-scada-orange/20 rounded-md w-fit mb-4">
              <Activity className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Transformer Overload
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mt-2">
              Simulates overcurrent demands rising above the {settings.currentMaxThreshold}A threshold on all phase conductors. Triggers cumulative multi-phase relay trip.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <button
              id="fault-sim-overload"
              onClick={() => simulateFault('OVERLOAD', 'ALL')}
              disabled={gridState.status === 'FAULT'}
              className="w-full py-3 bg-scada-orange hover:bg-orange-600 text-white rounded-md font-sans font-bold text-xs tracking-widest uppercase transition-all border border-transparent disabled:bg-slate-900 disabled:text-slate-500 disabled:shadow-none shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer"
            >
              TRIGGER SYSTEM OVERLOAD
            </button>
          </div>
        </div>

        {/* SHORT CIRCUIT CARD */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-lg flex flex-col justify-between">
          <div>
            <div className="p-3 bg-purple-950/20 text-purple-400 border border-purple-900/30 rounded-md w-fit mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Phase L2 Short Circuit
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mt-2">
              Forces a phase-to-ground high-tension flashover on Phase L2. Cumulative current surges to 35A+ instantly. Core processor deploys immediate relay trip.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <button
              id="fault-sim-short"
              onClick={() => simulateFault('SHORT_CIRCUIT', 'L2')}
              disabled={gridState.status === 'FAULT'}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-md font-sans font-bold text-xs tracking-widest uppercase transition-all border border-transparent disabled:bg-slate-900 disabled:text-slate-500 disabled:shadow-none shadow-[0_0_15px_rgba(147,51,234,0.3)] cursor-pointer"
            >
              TRIGGER L2 SHORT CIRCUIT
            </button>
          </div>
        </div>

      </div>

      {/* Grid Restoration Center */}
      <div className="p-5 bg-scada-sidebar/80 border border-slate-800 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-950/30 text-scada-green rounded-md border border-emerald-900/50">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="block font-bold text-slate-300 text-xs uppercase tracking-wider">GRID ISOLATION RESTORATION COUPLER</span>
            <span className="block text-xs text-slate-500 mt-0.5 font-mono">
              STATUS: {gridState.status === 'HEALTHY' ? 'NORMAL RUNTIME' : 'RELAY ISOLATED TRIP ACTIVE'}
            </span>
          </div>
        </div>

        <button
          id="fault-restore-system"
          onClick={restoreSystem}
          className="w-full sm:w-auto px-6 py-3 border border-slate-700 hover:bg-slate-800 text-slate-300 font-sans font-bold text-xs tracking-widest rounded-md uppercase transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          CLEAR FAULTS & RE-ENGAGE BREAKER RELAYS
        </button>
      </div>

      {/* Isolation Process Flowchart (SCADA Dashboard Inspired) */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-6 border-b border-slate-900 pb-3">
          <Database className="w-4 h-4 text-scada-indigo" />
          GridGuard Automatic Fault Isolation Loop
        </h4>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative">
          
          {/* STEP 1 */}
          <div className={`p-4 rounded-lg border flex flex-col justify-between min-h-[140px] transition-all ${getStepStyles(getStepStatus(1))}`}>
            <div>
              <span className="text-[10px] font-mono font-bold block mb-1">STAGE 1</span>
              <span className="font-sans font-bold text-xs block uppercase tracking-wide">Telemetry Scans</span>
              <p className="text-[11px] text-slate-400 mt-2 font-sans leading-relaxed">
                SCADA monitoring system polls voltage and load currents on Feeder Phase lines L1, L2, and L3 every 2 seconds.
              </p>
            </div>
            <span className="text-[10px] font-mono font-semibold uppercase mt-4">
              {getStepStatus(1) === 'completed' ? '✓ LOGIC RUNNING' : '● POLLING ACTIVE'}
            </span>
          </div>

          {/* STEP 2 */}
          <div className={`p-4 rounded-lg border flex flex-col justify-between min-h-[140px] transition-all ${getStepStyles(getStepStatus(2))}`}>
            <div>
              <span className="text-[10px] font-mono font-bold block mb-1">STAGE 2</span>
              <span className="font-sans font-bold text-xs block uppercase tracking-wide">Anomaly Detection</span>
              <p className="text-[11px] text-slate-400 mt-2 font-sans leading-relaxed">
                If voltage dips below {settings.voltageMinThreshold}V or current exceeds {settings.currentMaxThreshold}A, a digital fault counter is marked.
              </p>
            </div>
            <span className="text-[10px] font-mono font-semibold uppercase mt-4">
              {getStepStatus(2) === 'completed' ? '✓ FAULT FLAGGED' : getStepStatus(2) === 'active' ? '⚡ COMPARING VALS...' : '● ARMED'}
            </span>
          </div>

          {/* STEP 3 */}
          <div className={`p-4 rounded-lg border flex flex-col justify-between min-h-[140px] transition-all ${getStepStyles(getStepStatus(3))}`}>
            <div>
              <span className="text-[10px] font-mono font-bold block mb-1">STAGE 3</span>
              <span className="font-sans font-bold text-xs block uppercase tracking-wide">Trip Delay Curve</span>
              <p className="text-[11px] text-slate-400 mt-2 font-sans leading-relaxed">
                System initiates delay curve of {settings.autoIsolationDelayMs}ms. If parameters do not recover, isolation actuator command is dispatched.
              </p>
            </div>
            <span className="text-[10px] font-mono font-semibold uppercase mt-4">
              {getStepStatus(3) === 'completed' ? '✓ DEPLOYED' : getStepStatus(3) === 'active' ? '⌛ COUNTDOWN...' : '● STANDBY'}
            </span>
          </div>

          {/* STEP 4 */}
          <div className={`p-4 rounded-lg border flex flex-col justify-between min-h-[140px] transition-all ${getStepStyles(getStepStatus(4))}`}>
            <div>
              <span className="text-[10px] font-mono font-bold block mb-1">STAGE 4</span>
              <span className="font-sans font-bold text-xs block uppercase tracking-wide">Relay Actuator</span>
              <p className="text-[11px] text-slate-400 mt-2 font-sans leading-relaxed">
                Corresponding relay trips instantly (ON → OFF), clearing downstream lines to safeguard transformer grids from back-feed surges.
              </p>
            </div>
            <span className="text-[10px] font-mono font-semibold uppercase mt-4">
              {getStepStatus(4) === 'completed' ? '🛡️ ISOLATED SAFE' : '● ARMED'}
            </span>
          </div>

        </div>
      </div>

      {/* Physics Technical Documentation panel */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-3">
          <HelpCircle className="w-4 h-4 text-scada-indigo" />
          Technical Reference: Software Line Break Logic
        </h4>
        <div className="text-xs text-slate-400 space-y-3 leading-relaxed">
          <p>
            In high-tension and low-tension (LT) overhead electrical grids, a snapped conductor ("line break") represents a critical fault. 
            When a line breaks physically, the downstream circuit opens. At the substation's monitoring node, this is registered as:
          </p>
          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-850 font-mono text-[11px] text-slate-300">
            <span className="text-amber-400 font-bold block">1. OPEN CIRCUIT TELEMETRY:</span>
            Voltage <span className="text-red-400">V_phase → 0 Volts</span><br />
            Current <span className="text-red-400">I_phase → 0 Amperes</span> (due to infinite impedance of air gap)
          </div>
          <p>
            Traditional overcurrent fuses can fail to isolate a physical line break since the current drops to 0A instead of spiking. This allows the hot snapped cable to lay live on the ground, creating immense public hazard and high fire risk.
          </p>
          <p>
            <strong>GridGuard AI's algorithm</strong> addresses this by using digital microcontrollers that actively compare the phase voltage against the baseline. When voltage collapses to zero while load demands are present on other phases, the software algorithm detects the specific line break signature, instantly commands the isolation solenoid to open, and terminates voltage flow to that sector in less than 1 second.
          </p>
        </div>
      </div>

    </div>
  );
}
