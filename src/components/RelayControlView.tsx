/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useGrid } from '../context/GridStateContext';
import { Cpu, RefreshCw, AlertTriangle, Play, Square, Activity } from 'lucide-react';

export default function RelayControlView() {
  const { gridState, toggleRelay, restoreSystem } = useGrid();
  const params = gridState.parameters;

  const relays = [
    {
      id: 'L1' as const,
      name: 'Phase L1 Isolation Relay',
      subtext: 'A-Phase Breaker Actuator',
      state: gridState.relayL1,
      voltage: params.voltageL1,
      current: params.currentL1,
      color: 'border-blue-500/30'
    },
    {
      id: 'L2' as const,
      name: 'Phase L2 Isolation Relay',
      subtext: 'B-Phase Breaker Actuator',
      state: gridState.relayL2,
      voltage: params.voltageL2,
      current: params.currentL2,
      color: 'border-amber-500/30'
    },
    {
      id: 'L3' as const,
      name: 'Phase L3 Isolation Relay',
      subtext: 'C-Phase Breaker Actuator',
      state: gridState.relayL3,
      voltage: params.voltageL3,
      current: params.currentL3,
      color: 'border-emerald-500/30'
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Global Controls & Diagnostics Header */}
      <div className="p-5 bg-scada-sidebar/80 backdrop-blur-md border border-slate-800 rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-scada-indigo" />
            Breaker Solenoid & Relay Control Deck
          </h3>
          <p className="text-xs text-slate-500 mt-1">Manual operator override console for Phase Breakers and grid restoration</p>
        </div>

        <button
          id="relay-restore-all"
          onClick={restoreSystem}
          className="px-6 py-3 border border-slate-700 hover:bg-slate-800 text-slate-300 font-sans font-bold text-xs tracking-widest rounded-md uppercase transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Force Engage All Breakers
        </button>
      </div>

      {/* Relays Physical Layout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {relays.map((relay) => {
          const isON = relay.state === 'ON';
          return (
            <div 
              key={relay.id} 
              className={`bg-slate-900/40 border ${relay.color} rounded-lg p-5 flex flex-col justify-between min-h-[300px] transition-all relative overflow-hidden`}
            >
              {/* Decorative side accent based on relay state */}
              <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-10 transition-all ${
                isON ? 'bg-emerald-500' : 'bg-red-500'
              }`}></div>

              <div>
                {/* Header status block */}
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">{relay.name}</h4>
                    <span className="text-[10px] text-slate-500 font-mono font-medium">{relay.subtext}</span>
                  </div>
                  {/* Glowing physical LED indicator */}
                  <span className="relative flex h-3 w-3">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      isON ? 'bg-emerald-400' : 'bg-red-400'
                    }`}></span>
                    <span className={`relative inline-flex rounded-full h-3 w-3 ${
                      isON ? 'bg-emerald-500' : 'bg-red-500'
                    }`}></span>
                  </span>
                </div>

                {/* Metering variables for this breaker */}
                <div className="space-y-3.5 font-mono text-xs my-6">
                  <div className="flex items-center justify-between p-2.5 bg-slate-800/20 rounded-md border border-slate-850">
                    <span className="text-slate-500 font-sans font-semibold">TERMINAL VOLTAGE:</span>
                    <span className={`font-bold text-sm ${isON && relay.voltage > 0 ? 'text-slate-300' : 'text-scada-red font-semibold'}`}>
                      {isON ? `${relay.voltage} V` : '0.0 V (ISOLATED)'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-800/20 rounded-md border border-slate-850">
                    <span className="text-slate-500 font-sans font-semibold">FLOW CURRENT:</span>
                    <span className={`font-bold text-sm ${isON && relay.current > 0 ? 'text-slate-300' : 'text-slate-500'}`}>
                      {isON ? `${relay.current} A` : '0.00 A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Toggle Solenoid Action Switch */}
              <div className="pt-4 border-t border-slate-900 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500 font-bold uppercase">SOLENOID VALVE:</span>
                  <span className={`font-bold ${isON ? 'text-emerald-400 glow-text-green' : 'text-red-400 glow-text-red'}`}>
                    {isON ? 'CLOSED (ENGAGED)' : 'OPENED (TRIPPED)'}
                  </span>
                </div>

                {/* Animated heavy industrial switch */}
                <button
                  id={`relay-toggle-deck-${relay.id}`}
                  onClick={() => toggleRelay(relay.id)}
                  className={`w-full py-3 rounded-md font-sans font-bold text-xs tracking-widest border transition-all uppercase flex items-center justify-center gap-2 cursor-pointer ${
                    isON 
                      ? 'bg-slate-800/10 hover:bg-red-950/20 text-slate-400 hover:text-scada-red border-slate-800 hover:border-scada-red/30' 
                      : 'bg-emerald-950/20 hover:bg-emerald-950/40 text-scada-green border-scada-green/30'
                  }`}
                >
                  {isON ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      TRIP SOLENOID COIL {relay.id}
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      ENGAGE SOLENOID COIL {relay.id}
                    </>
                  )}
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Safety warnings / Operator Rules */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-scada-orange" />
          Safety protocol: manual isolation operations
        </h4>
        <div className="text-xs text-slate-400 space-y-2.5 leading-relaxed font-mono">
          <p>
            1. MANUAL OVERRIDE DEPLOYMENT: Tripping a phase breaker solenoid from this console forces an instantaneous open status (Relay State → OFF). 
            This safely terminates upstream and downstream voltage flows on that conductor.
          </p>
          <p>
            2. COORDINATED THREE-PHASE RESTORATION: In three-phase low-tension motor distribution circuits, running a three-phase motor with one phase isolated can lead to severe phase imbalance and winding burnouts. 
            Ensure all three breakers are engaged simultaneously using the "FORCE ENGAGE ALL BREAKERS" master reset button before running inductive machinery loads.
          </p>
          <p>
            3. AUDIT REGISTRY DISPATCH: Every manual toggle operation triggered from this deck is immediately timestamped and logged in the permanent GridGuard Database with active admin telemetry values.
          </p>
        </div>
      </div>

    </div>
  );
}
