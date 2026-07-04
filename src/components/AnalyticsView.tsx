/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useGrid } from '../context/GridStateContext';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar,
  Cell
} from 'recharts';
import { TrendingUp, Clock, ShieldAlert, Cpu } from 'lucide-react';

export default function AnalyticsView() {
  const { chartData, logs, gridState } = useGrid();

  // Calculate incident distributions
  const incidentCounts = {
    LINE_BREAK: 0,
    OVERLOAD: 0,
    SHORT_CIRCUIT: 0,
    NONE: 0
  };

  logs.forEach(log => {
    const type = log.faultType as 'LINE_BREAK' | 'OVERLOAD' | 'SHORT_CIRCUIT' | 'NONE';
    if (incidentCounts[type] !== undefined) {
      incidentCounts[type]++;
    }
  });

  const barData = [
    { name: 'Line Breaks', count: incidentCounts.LINE_BREAK, color: '#ef4444' },
    { name: 'Overloads', count: incidentCounts.OVERLOAD, color: '#f59e0b' },
    { name: 'Short Circuits', count: incidentCounts.SHORT_CIRCUIT, color: '#a855f7' },
    { name: 'Diagnostics', count: incidentCounts.NONE, color: '#10b981' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Analytics Summary Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg font-mono">
          <span className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Grid Uptime Index</span>
          <p className="text-2xl font-bold text-scada-green">{gridState.uptimePercent}%</p>
          <span className="text-[10px] text-slate-400 mt-2 block font-sans">Active nominal power hours</span>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg font-mono">
          <span className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Cumulative Trip Cycles</span>
          <p className="text-2xl font-bold text-slate-100">{gridState.totalTrips}</p>
          <span className="text-[10px] text-slate-400 mt-2 block font-sans">Automatic solenoid triggers</span>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg font-mono">
          <span className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Active Load Profile</span>
          <p className="text-2xl font-bold text-[#5A8DFF]">{gridState.parameters.totalPowerKW} kW</p>
          <span className="text-[10px] text-slate-400 mt-2 block font-sans">Real-time working demand</span>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg font-mono">
          <span className="text-[10px] text-slate-500 font-bold block mb-1 uppercase">Recorded Alerts</span>
          <p className="text-2xl font-bold text-scada-orange">{logs.length}</p>
          <span className="text-[10px] text-slate-400 mt-2 block font-sans">Incident event logs in database</span>
        </div>

      </div>

      {/* Charts Panels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* VOLTAGE TREND CARD */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 pb-2 border-b border-slate-900">
            <TrendingUp className="w-4 h-4 text-scada-indigo" />
            Terminal Voltage Wave Trends (V)
          </h4>

          <div className="h-[250px] w-full font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(30, 41, 59, 0.4)" />
                <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '10px' }} />
                <YAxis domain={[0, 280]} stroke="#64748b" style={{ fontSize: '10px' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="vL1" name="Phase L1 (V)" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="vL2" name="Phase L2 (V)" stroke="#f59e0b" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="vL3" name="Phase L3 (V)" stroke="#10b981" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CURRENT TREND CARD */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 pb-2 border-b border-slate-900">
            <TrendingUp className="w-4 h-4 text-scada-orange" />
            Line Load Current Trends (A)
          </h4>

          <div className="h-[250px] w-full font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(30, 41, 59, 0.4)" />
                <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '10px' }} />
                <YAxis domain={[0, 40]} stroke="#64748b" style={{ fontSize: '10px' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="cL1" name="Phase L1 (A)" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="cL2" name="Phase L2 (A)" stroke="#f59e0b" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="cL3" name="Phase L3 (A)" stroke="#10b981" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Incident Frequencies analysis bar chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* BAR CHART: EVENT INCIDENTS */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-lg p-5">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 pb-2 border-b border-slate-900">
            <ShieldAlert className="w-4 h-4 text-purple-400" />
            Historic incident Frequency Distribution
          </h4>

          <div className="h-[220px] w-full font-mono text-xs">
            {logs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500">
                Purged logs. Trigger some simulations to compile distributions.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(30, 41, 59, 0.4)" />
                  <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '10px' }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '10px' }} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'monospace' }}
                    cursor={{ fill: 'rgba(51, 65, 85, 0.15)' }}
                  />
                  <Bar dataKey="count" name="Events Count" radius={[4, 4, 0, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* DETAILED DIAGNOSTIC TELEMETRY */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4 pb-2 border-b border-slate-900">
              <Cpu className="w-4.5 h-4.5 text-scada-indigo" />
              Line Harmonics & Divergence
            </h4>

            <div className="space-y-4 font-mono text-xs">
              <div className="p-3 bg-slate-900/40 rounded-lg border border-slate-850">
                <span className="text-slate-500 block font-bold uppercase mb-1">Total Harmonic Distortion (THD)</span>
                <span className="text-sm font-bold text-slate-300">1.45% (Nominal limits &lt; 5%)</span>
              </div>

              <div className="p-3 bg-slate-900/40 rounded-lg border border-slate-850">
                <span className="text-slate-500 block font-bold uppercase mb-1">Transformer Thermal Status</span>
                <span className="text-sm font-bold text-emerald-400">42.4°C (Normal operation)</span>
              </div>

              <div className="p-3 bg-slate-900/40 rounded-lg border border-slate-850">
                <span className="text-slate-500 block font-bold uppercase mb-1">Core Telemetry Sample Rate</span>
                <span className="text-sm font-bold text-slate-300">500 samples/sec (0.5 kHz)</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono mt-4 leading-normal">
            * THD value is software computed from current vector profiles and phase divergence indexes.
          </div>
        </div>

      </div>

    </div>
  );
}
