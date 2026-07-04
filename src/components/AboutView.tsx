/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Info, Cpu, HelpCircle, ArrowUpRight, ShieldCheck, Layers } from 'lucide-react';

export default function AboutView() {
  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Overview Intro Banner */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#5A8DFF]/5 rounded-full blur-3xl"></div>
        
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-3">
          <Info className="w-5.5 h-5.5 text-scada-indigo" />
          GridGuard AI System Specifications
        </h3>

        <p className="text-xs text-slate-400 leading-relaxed font-sans">
          GridGuard AI is a software-based industrial SCADA demonstration modeling an 
          <strong> Intelligent Low Tension (LT) Power Line Fault Detection & Automatic Solenoid Isolation System</strong>. 
          LT lines distribute final low-voltage (220V–440V) electrical loads from substation transformers to domestic and commercial consumers. 
          Physical line breaks, overloads, and earth short-circuits present severe public hazards and transformer risks. GridGuard AI demonstrates 
          how modern high-speed digital algorithms can monitor line telemetry in real time and execute microsecond-level local isolation breaker commands to safeguard power infrastructures.
        </p>
      </div>

      {/* Core Simulation Logic Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 border-b border-slate-900 pb-2">
            <Cpu className="w-4.5 h-4.5 text-scada-indigo" />
            Mathematical Logic Curve
          </h4>

          <div className="space-y-4 text-xs font-mono leading-relaxed text-slate-400">
            <div>
              <span className="text-amber-400 font-bold block uppercase mb-1">1. Conductor Line Break Detection:</span>
              <p className="font-sans">
                A physical snap breaks circuit continuity, causing impedance (Z) to rise to infinity. Terminal metrics observe:
              </p>
              <div className="bg-slate-900 p-2.5 rounded border border-slate-850 mt-1 font-mono text-[10.5px]">
                IF (Voltage &lt; 180V AND Current === 0A)<br />
                THEN FLAG: LINE_BREAK_DETECTION = true
              </div>
            </div>

            <div>
              <span className="text-amber-400 font-bold block uppercase mb-1">2. Overload Detection Curve:</span>
              <p className="font-sans">
                Excessive consumer loads pull current exceeding the transformer's heat dissipation limit:
              </p>
              <div className="bg-slate-900 p-2.5 rounded border border-slate-850 mt-1 font-mono text-[10.5px]">
                IF (Current &gt; 10.0 Amperes FOR &gt; 1000ms)<br />
                THEN DISPATCH: TRIP_COIL_MASTER = true
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 border-b border-slate-900 pb-2">
            <Layers className="w-4.5 h-4.5 text-scada-indigo" />
            Core Technology Stack
          </h4>

          <div className="space-y-3 text-xs font-mono text-slate-300">
            <div className="flex items-center justify-between p-2 bg-slate-900/40 rounded border border-slate-850">
              <span>Frontend Engine:</span>
              <span className="font-bold text-slate-100">React 19 & Vite 6</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-900/40 rounded border border-slate-850">
              <span>Styling Architecture:</span>
              <span className="font-bold text-slate-100">Tailwind CSS v4</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-900/40 rounded border border-slate-850">
              <span>Instrumentation Graphs:</span>
              <span className="font-bold text-slate-100">Recharts package</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-900/40 rounded border border-slate-850">
              <span>Motion Choreography:</span>
              <span className="font-bold text-slate-100">Framer Motion (motion)</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-900/40 rounded border border-slate-850">
              <span>TypeScript Compliance:</span>
              <span className="font-bold text-slate-100">Strict Type Safety</span>
            </div>
          </div>
        </div>

      </div>

      {/* Future Scope Panel */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 pb-2 border-b border-slate-900">
          <ArrowUpRight className="w-4.5 h-4.5 text-scada-indigo" />
          GridGuard Future Roadmaps
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans text-slate-400">
          
          <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-md space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-300 block">1. AI-Based Prediction</span>
            <p className="leading-relaxed">
              Integrating machine learning models trained on structural wear and wind velocity parameters to forecast line-break probabilities and trigger preemptive wire tensions.
            </p>
          </div>

          <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-md space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-300 block">2. IoT Sensor Integrations</span>
            <p className="leading-relaxed">
              Deploying physical ESP32 current coils and laser distance-of-flight monitors directly on overhead lines, dispatching telemetry straight to the central control panel over cellular networks.
            </p>
          </div>

          <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-md space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-300 block">3. Grid optimization</span>
            <p className="leading-relaxed">
              Dynamic software load balancing routing voltage assets away from congested sectors to minor feeds, decreasing cumulative transformer wear.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
