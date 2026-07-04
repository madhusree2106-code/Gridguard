/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useGrid } from '../context/GridStateContext';
import { 
  Zap, 
  Cpu, 
  Activity, 
  AlertTriangle, 
  RefreshCw, 
  Power, 
  Clock, 
  Server, 
  ShieldCheck, 
  Eye,
  Settings as SettingsIcon
} from 'lucide-react';

export default function DashboardView() {
  const { 
    gridState, 
    logs, 
    simulateFault, 
    restoreSystem, 
    toggleRelay,
    setActiveTab,
    settings
  } = useGrid();

  const params = gridState.parameters;

  // Calculators
  const avgVoltage = Number(((params.voltageL1 + params.voltageL2 + params.voltageL3) / (params.voltageL1 > 0 ? (params.voltageL2 > 0 ? (params.voltageL3 > 0 ? 3 : 2) : 2) : 1 || 3)).toFixed(1)) || 0;
  const avgCurrent = Number(((params.currentL1 + params.currentL2 + params.currentL3) / 3).toFixed(1));

  // Determine system health percent
  let healthPercent = 100;
  if (gridState.status === 'FAULT') {
    healthPercent = 0;
  } else {
    let openCount = 0;
    if (gridState.relayL1 === 'OFF') openCount++;
    if (gridState.relayL2 === 'OFF') openCount++;
    if (gridState.relayL3 === 'OFF') openCount++;
    healthPercent = Math.max(0, 100 - (openCount * 33.3));
    healthPercent = Number(healthPercent.toFixed(0));
  }

  return (
    <div className="space-y-6">
      {/* Upper Status Banner & Emergency Actions */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-scada-sidebar/80 backdrop-blur-md border border-slate-800 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-scada-blue rounded flex items-center justify-center text-white">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-sans font-bold text-white uppercase tracking-wider leading-none">
              Substation Alpha Control Console
            </h2>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 font-mono">
              <Clock className="w-3.5 h-3.5 text-scada-indigo" />
              <span>SYSTEM TIME: {new Date().toLocaleDateString()} {gridState.lastUpdated}</span>
              <span className="text-slate-800">|</span>
              <span className="text-scada-indigo">HOST: 10.128.4.19</span>
            </div>
          </div>
        </div>

        {/* Core Actions Panel */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {gridState.status === 'HEALTHY' ? (
            <button
              id="dash-sim-fault"
              onClick={() => simulateFault('LINE_BREAK', 'L1')}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-6 py-3 bg-scada-red hover:bg-[#dc2626] text-white rounded-md font-sans font-bold text-xs tracking-widest uppercase transition-all shadow-[0_0_15px_rgba(239,68,68,0.4)] cursor-pointer"
            >
              <Power className="w-4 h-4" />
              SIMULATE LINE BREAK
            </button>
          ) : (
            <button
              id="dash-restore"
              onClick={restoreSystem}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-6 py-3 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-md font-sans font-bold text-xs tracking-widest uppercase transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 animate-spin" style={{ animationDuration: '3s' }} />
              Restore System Grid
            </button>
          )}

          <button
            id="dash-monitoring-btn"
            onClick={() => setActiveTab('monitoring')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-800/40 hover:bg-slate-800 text-slate-300 rounded-md font-mono text-xs font-semibold tracking-wide border border-slate-700 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            TELEMETRY DIAGRAM
          </button>
        </div>
      </div>

      {/* Main KPI Status Readouts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* VOLTAGE KPI CARD */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-lg flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-scada-blue/5 rounded-full blur-2xl group-hover:bg-scada-blue/10 transition-all"></div>
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">VOLTAGE (V)</span>
            <span className={`p-1.5 rounded-md ${params.voltageL1 === 0 ? 'bg-scada-red/10 text-scada-red' : 'bg-scada-green/10 text-scada-green'}`}>
              <Zap className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-bold tracking-tight text-white">
                {avgVoltage}
              </span>
              <span className="text-[10px] font-mono text-slate-500">V (AVG)</span>
            </div>
            {/* Phase Voltages Breakdown */}
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/50 pt-3">
              <div className="text-center">
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">L1 (A-Phase)</span>
                <span className={`text-xs font-mono font-bold ${params.voltageL1 === 0 ? 'text-scada-red' : 'text-slate-300'}`}>
                  {params.voltageL1}V
                </span>
              </div>
              <div className="text-center border-x border-slate-850">
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">L2 (B-Phase)</span>
                <span className={`text-xs font-mono font-bold ${params.voltageL2 === 0 ? 'text-scada-red' : 'text-slate-300'}`}>
                  {params.voltageL2}V
                </span>
              </div>
              <div className="text-center">
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">L3 (C-Phase)</span>
                <span className={`text-xs font-mono font-bold ${params.voltageL3 === 0 ? 'text-scada-red' : 'text-slate-300'}`}>
                  {params.voltageL3}V
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CURRENT KPI CARD */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-lg flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-scada-orange/5 rounded-full blur-2xl group-hover:bg-scada-orange/10 transition-all"></div>
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">LOAD CURRENT (A)</span>
            <span className={`p-1.5 rounded-md ${avgCurrent > settings.currentMaxThreshold ? 'bg-scada-orange/10 text-scada-orange' : 'bg-scada-green/10 text-scada-green'}`}>
              <Activity className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-bold tracking-tight text-white">
                {avgCurrent}
              </span>
              <span className="text-[10px] font-mono text-slate-500">A (AVG)</span>
            </div>
            {/* Phase Currents Breakdown */}
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/50 pt-3">
              <div className="text-center">
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">L1</span>
                <span className={`text-xs font-mono font-bold ${params.currentL1 === 0 ? 'text-slate-500' : params.currentL1 > settings.currentMaxThreshold ? 'text-scada-red animate-pulse' : 'text-slate-300'}`}>
                  {params.currentL1}A
                </span>
              </div>
              <div className="text-center border-x border-slate-850">
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">L2</span>
                <span className={`text-xs font-mono font-bold ${params.currentL2 === 0 ? 'text-slate-500' : params.currentL2 > settings.currentMaxThreshold ? 'text-scada-red animate-pulse' : 'text-slate-300'}`}>
                  {params.currentL2}A
                </span>
              </div>
              <div className="text-center">
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">L3</span>
                <span className={`text-xs font-mono font-bold ${params.currentL3 === 0 ? 'text-slate-500' : params.currentL3 > settings.currentMaxThreshold ? 'text-scada-red animate-pulse' : 'text-slate-300'}`}>
                  {params.currentL3}A
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* POWER & PF KPI CARD */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-lg flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-scada-green/5 rounded-full blur-2xl group-hover:bg-scada-green/10 transition-all"></div>
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">ACTIVE DEMAND</span>
            <span className="p-1.5 rounded-md bg-scada-blue/10 text-scada-indigo">
              <Zap className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-bold tracking-tight text-white">
                {params.totalPowerKW}
              </span>
              <span className="text-[10px] font-mono text-slate-500">kW</span>
            </div>
            {/* Secondary Parameters */}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800/50 pt-3 text-center">
              <div>
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">POWER FACTOR</span>
                <span className="text-xs font-mono font-bold text-slate-300">
                  {params.powerFactor} φ
                </span>
              </div>
              <div className="border-l border-slate-850">
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">FREQUENCY</span>
                <span className="text-xs font-mono font-bold text-slate-300">
                  {params.frequency} Hz
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SYSTEM HEALTH KPI CARD */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-lg flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-scada-indigo/5 rounded-full blur-2xl group-hover:bg-scada-indigo/10 transition-all"></div>
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500 uppercase">CONSOLE STATUS</span>
            <span className={`p-1.5 rounded-md ${healthPercent === 100 ? 'bg-scada-green/10 text-scada-green' : 'bg-scada-red/10 text-scada-red'}`}>
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-1.5">
              <span className={`text-2xl font-mono font-bold tracking-tight ${
                healthPercent === 100 ? 'text-scada-green' : healthPercent > 40 ? 'text-scada-orange' : 'text-scada-red'
              }`}>
                {healthPercent}%
              </span>
              <span className="text-[10px] font-mono text-slate-500">HEALTH INDEX</span>
            </div>
            {/* Sub-meters */}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800/50 pt-3 text-center">
              <div>
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">TOTAL TRIPS</span>
                <span className="text-xs font-mono font-bold text-slate-300">
                  {gridState.totalTrips} cycles
                </span>
              </div>
              <div className="border-l border-slate-850">
                <span className="block text-[10px] font-mono text-slate-500 font-semibold">ISOLATION RELAYS</span>
                <span className="text-xs font-mono font-bold text-slate-300">
                  {gridState.relayL1 === 'ON' && gridState.relayL2 === 'ON' && gridState.relayL3 === 'ON' ? 'ALL ENGAGED' : 'TRIPPED'}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Grid Power Flow Schematic Visualizer (Highly Industrial) */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 relative overflow-hidden">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800/60">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Activity className="w-4 h-4 text-scada-indigo" />
              LT Transmission Power-Flow Schematic
            </h3>
            <p className="text-xs text-slate-500 mt-1">Real-time simulation of feeder lines and automatic isolation breakers</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-scada-green shadow-[0_0_8px_#10b981]"></span>
              <span className="text-slate-500">BREAKER ON</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-scada-red shadow-[0_0_8px_#ef4444]"></span>
              <span className="text-slate-500">BREAKER OPEN</span>
            </span>
          </div>
        </div>

        {/* Animated Vector Diagram */}
        <div className="p-4 bg-slate-900/40 rounded-lg border border-slate-800/50 relative">
          <div className="absolute inset-0 grid-scan pointer-events-none rounded-lg opacity-30"></div>
          
          <div className="relative flex flex-col gap-6 font-mono text-xs text-slate-400 py-4 max-w-4xl mx-auto">
            {/* PHASE L1 BUS */}
            <div className="flex items-center justify-between relative">
              <div className="w-24 text-slate-300 font-bold flex flex-col">
                <span>PHASE L1</span>
                <span className="text-[10px] text-slate-500 font-medium">A-Phase Blue</span>
              </div>
              
              {/* Wire Path */}
              <div className="flex-grow h-1 bg-slate-800 relative mx-4">
                {gridState.relayL1 === 'ON' && (
                  <div className="absolute inset-0 h-full bg-blue-500 animate-[pulse_1.5s_infinite] glow-blue"></div>
                )}
                {/* Floating energy packet animations */}
                {gridState.relayL1 === 'ON' && (
                  <div className="absolute top-1/2 left-0 w-3 h-3 -mt-1.5 bg-blue-300 rounded-full animate-[ping_2s_infinite] opacity-75"></div>
                )}
                {gridState.relayL1 === 'OFF' && (
                  <div className="absolute top-1/2 left-1/3 -mt-3.5 px-1.5 py-0.5 bg-red-500/20 text-[9px] text-red-400 border border-red-500/30 rounded font-semibold">
                    VOLTAGE COLLAPSE (0V)
                  </div>
                )}
              </div>

              {/* Breaker Symbol */}
              <div className="flex items-center gap-3">
                <button
                  id="relay-toggle-l1"
                  onClick={() => toggleRelay('L1')}
                  className={`px-3 py-1.5 rounded border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    gridState.relayL1 === 'ON' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/20 glow-green' 
                      : 'bg-red-500/15 text-red-400 border-red-500/40 hover:bg-red-500/35 glow-red'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  CB-L1: {gridState.relayL1}
                </button>
                <div className="w-16 text-right">
                  <span className={`text-xs font-bold ${gridState.relayL1 === 'ON' ? 'text-slate-200' : 'text-slate-500'}`}>
                    {gridState.relayL1 === 'ON' ? `${params.voltageL1}V` : '0.0V'}
                  </span>
                </div>
              </div>
            </div>

            {/* PHASE L2 BUS */}
            <div className="flex items-center justify-between relative">
              <div className="w-24 text-slate-300 font-bold flex flex-col">
                <span>PHASE L2</span>
                <span className="text-[10px] text-slate-500 font-medium">B-Phase Yellow</span>
              </div>
              
              {/* Wire Path */}
              <div className="flex-grow h-1 bg-slate-800 relative mx-4">
                {gridState.relayL2 === 'ON' && (
                  <div className="absolute inset-0 h-full bg-amber-500 animate-[pulse_1.5s_infinite] glow-orange"></div>
                )}
                {gridState.relayL2 === 'ON' && (
                  <div className="absolute top-1/2 left-1/4 w-3 h-3 -mt-1.5 bg-amber-300 rounded-full animate-[ping_2s_infinite] opacity-75"></div>
                )}
                {gridState.relayL2 === 'OFF' && (
                  <div className="absolute top-1/2 left-1/3 -mt-3.5 px-1.5 py-0.5 bg-red-500/20 text-[9px] text-red-400 border border-red-500/30 rounded font-semibold">
                    VOLTAGE COLLAPSE (0V)
                  </div>
                )}
              </div>

              {/* Breaker Symbol */}
              <div className="flex items-center gap-3">
                <button
                  id="relay-toggle-l2"
                  onClick={() => toggleRelay('L2')}
                  className={`px-3 py-1.5 rounded border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    gridState.relayL2 === 'ON' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/20 glow-green' 
                      : 'bg-red-500/15 text-red-400 border-red-500/40 hover:bg-red-500/35 glow-red'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  CB-L2: {gridState.relayL2}
                </button>
                <div className="w-16 text-right">
                  <span className={`text-xs font-bold ${gridState.relayL2 === 'ON' ? 'text-slate-200' : 'text-slate-500'}`}>
                    {gridState.relayL2 === 'ON' ? `${params.voltageL2}V` : '0.0V'}
                  </span>
                </div>
              </div>
            </div>

            {/* PHASE L3 BUS */}
            <div className="flex items-center justify-between relative">
              <div className="w-24 text-slate-300 font-bold flex flex-col">
                <span>PHASE L3</span>
                <span className="text-[10px] text-slate-500 font-medium">C-Phase Red</span>
              </div>
              
              {/* Wire Path */}
              <div className="flex-grow h-1 bg-slate-800 relative mx-4">
                {gridState.relayL3 === 'ON' && (
                  <div className="absolute inset-0 h-full bg-emerald-500 animate-[pulse_1.5s_infinite] glow-green"></div>
                )}
                {gridState.relayL3 === 'ON' && (
                  <div className="absolute top-1/2 left-2/4 w-3 h-3 -mt-1.5 bg-emerald-300 rounded-full animate-[ping_2s_infinite] opacity-75"></div>
                )}
                {gridState.relayL3 === 'OFF' && (
                  <div className="absolute top-1/2 left-1/3 -mt-3.5 px-1.5 py-0.5 bg-red-500/20 text-[9px] text-red-400 border border-red-500/30 rounded font-semibold">
                    VOLTAGE COLLAPSE (0V)
                  </div>
                )}
              </div>

              {/* Breaker Symbol */}
              <div className="flex items-center gap-3">
                <button
                  id="relay-toggle-l3"
                  onClick={() => toggleRelay('L3')}
                  className={`px-3 py-1.5 rounded border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    gridState.relayL3 === 'ON' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/20 glow-green' 
                      : 'bg-red-500/15 text-red-400 border-red-500/40 hover:bg-red-500/35 glow-red'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  CB-L3: {gridState.relayL3}
                </button>
                <div className="w-16 text-right">
                  <span className={`text-xs font-bold ${gridState.relayL3 === 'ON' ? 'text-slate-200' : 'text-slate-500'}`}>
                    {gridState.relayL3 === 'ON' ? `${params.voltageL3}V` : '0.0V'}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Automatic Isolation System Notice Panel */}
        <div className="mt-4 flex items-start gap-3 p-3 bg-scada-blue/10 border border-scada-blue/20 rounded-lg text-xs">
          <AlertTriangle className="w-4 h-4 text-scada-indigo flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-scada-indigo text-[10px] uppercase tracking-wider block mb-1">SOFTWARE ISOLATOR ALGORITHM ACTIVE</span>
            <p className="text-slate-400 mt-1 font-sans">
              If an open line condition (V &lt; {settings.voltageMinThreshold}V) or overcurrent condition (I &gt; {settings.currentMaxThreshold}A) persists for {settings.autoIsolationDelayMs}ms, 
              the corresponding relay will receive an instantaneous isolation command automatically to prevent catastrophic transformer back-feeding.
            </p>
          </div>
        </div>
      </div>

      {/* Grid Status, Details & Alarm Summary Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RECENT ALARMS SUMMARY */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-lg p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <AlertTriangle className="w-4.5 h-4.5 text-scada-red" />
              Active System Log & Alarm Registry
            </h4>
            <button 
              id="dash-view-all-logs"
              onClick={() => setActiveTab('history')}
              className="text-[10px] font-bold text-scada-indigo hover:underline uppercase"
            >
              View Full History
            </button>
          </div>

          <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <div className="py-8 text-center text-slate-500 font-mono text-xs">
                No telemetry alerts or alarms logged.
              </div>
            ) : (
              logs.slice(0, 4).map((log) => (
                <div 
                  key={log.id} 
                  className={`p-3 rounded-lg border text-xs font-mono transition-colors ${
                    log.status === 'FAULT' 
                      ? 'bg-red-950/15 border-red-900/30 text-red-200' 
                      : log.status === 'WARNING' 
                        ? 'bg-amber-950/15 border-amber-900/30 text-amber-200' 
                        : 'bg-slate-900/40 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1.5 uppercase">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        log.status === 'FAULT' ? 'bg-red-500' : log.status === 'WARNING' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}></span>
                      {log.faultType === 'NONE' ? 'SYSTEM INFO' : log.faultType.replace('_', ' ')}
                    </span>
                    <span className="text-slate-500">{log.date} {log.time}</span>
                  </div>
                  <p className="text-slate-400 font-sans mt-1 leading-relaxed">{log.description}</p>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 font-semibold border-t border-slate-800/40 pt-1.5">
                    <span>AFFECTED: {log.phaseAffected}</span>
                    <span>ACTION: {log.resolutionState.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* QUICK CONTROL CONSOLE */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 pb-2 border-b border-slate-900">
              <Cpu className="w-4.5 h-4.5 text-scada-indigo" />
              Direct Simulation injection
            </h4>
            
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Select an incident type to manually force-inject into GridGuard's detection algorithms. The software controller will handle isolation automatically.
            </p>

            <div className="space-y-2.5">
              <button
                id="inject-line-break"
                onClick={() => simulateFault('LINE_BREAK', 'L1')}
                className="w-full flex items-center justify-between p-3 bg-slate-800/20 hover:bg-slate-800/40 border border-slate-800 hover:border-slate-700 text-left rounded-lg text-xs transition-colors cursor-pointer"
              >
                <div className="font-semibold text-slate-300">
                  <span className="block text-scada-red font-bold">Phase L1 Break (0V)</span>
                  <span className="text-[10px] text-slate-500">Simulate structural conductor snapped</span>
                </div>
                <Zap className="w-4 h-4 text-scada-red" />
              </button>

              <button
                id="inject-overload"
                onClick={() => simulateFault('OVERLOAD', 'ALL')}
                className="w-full flex items-center justify-between p-3 bg-slate-800/20 hover:bg-slate-800/40 border border-slate-800 hover:border-slate-700 text-left rounded-lg text-xs transition-colors cursor-pointer"
              >
                <div className="font-semibold text-slate-300">
                  <span className="block text-scada-orange font-bold">Grid Overload Fault</span>
                  <span className="text-[10px] text-slate-500">Force core currents over {settings.currentMaxThreshold}A</span>
                </div>
                <Activity className="w-4 h-4 text-scada-orange" />
              </button>

              <button
                id="inject-short-circuit"
                onClick={() => simulateFault('SHORT_CIRCUIT', 'L2')}
                className="w-full flex items-center justify-between p-3 bg-slate-800/20 hover:bg-slate-800/40 border border-slate-800 hover:border-slate-700 text-left rounded-lg text-xs transition-colors cursor-pointer"
              >
                <div className="font-semibold text-slate-300">
                  <span className="block text-purple-400 font-bold">Phase L2 Short Circuit</span>
                  <span className="text-[10px] text-slate-500">Simulate instant high current surge</span>
                </div>
                <AlertTriangle className="w-4 h-4 text-purple-400" />
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-900 mt-4 flex items-center justify-between text-xs text-slate-500 font-mono">
            <span>Uptime: {gridState.uptimePercent}%</span>
            <span>Total Faults: {gridState.totalTrips}</span>
          </div>
        </div>

      </div>

    </div>
  );
}
