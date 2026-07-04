/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGrid } from '../context/GridStateContext';
import { FileText, Search, Filter, Download, Trash2, ShieldAlert } from 'lucide-react';
import { FaultLog } from '../types';

export default function FaultHistoryView() {
  const { logs, clearHistory } = useGrid();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Filter logic
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.phaseAffected.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.faultType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.resolutionState.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedType === 'ALL' || log.faultType === selectedType;
    const matchesStatus = selectedStatus === 'ALL' || log.status === selectedStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Client-side CSV Exporter
  const exportToCSV = () => {
    if (filteredLogs.length === 0) return;

    // Headers
    const headers = ['ID', 'Date', 'Time', 'Fault Type', 'Phase Affected', 'Voltage', 'Current', 'Status', 'Resolution State', 'Description'];
    
    // Rows
    const rows = filteredLogs.map((log) => [
      log.id,
      log.date,
      log.time,
      log.faultType,
      log.phaseAffected,
      log.voltage.replace(/\//g, '|'), // replace slashes to avoid cell issues
      log.current.replace(/\//g, '|'),
      log.status,
      log.resolutionState,
      log.description.replace(/"/g, '""') // escape quotes
    ]);

    // Build Content
    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.map(val => `"${val}"`).join(','))
    ].join('\n');

    // Create File Blob & Trigger Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `GridGuard_AI_Telemetry_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'HEALTHY':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'WARNING':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'FAULT':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default:
        return 'bg-slate-900 text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Actions Bar */}
      <div className="bg-scada-sidebar/80 border border-slate-800 p-4 rounded-lg flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            id="log-search"
            type="text"
            placeholder="Search telemetry ID, description, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-800 focus:border-scada-indigo rounded-md pl-10 pr-4 py-2.5 text-xs font-mono text-slate-200 placeholder-slate-500 outline-none transition-colors"
          />
        </div>

        {/* Filters and buttons */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          
          {/* Fault Type Filter */}
          <div className="flex items-center gap-1.5 bg-slate-900/60 border border-slate-800 rounded-md px-2.5 py-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">TYPE:</span>
            <select
              id="filter-type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-transparent text-[11px] font-mono text-slate-300 font-bold outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-scada-sidebar text-slate-200">ALL INCIDENTS</option>
              <option value="LINE_BREAK" className="bg-scada-sidebar text-slate-200">LINE BREAK</option>
              <option value="OVERLOAD" className="bg-scada-sidebar text-slate-200">OVERLOAD</option>
              <option value="SHORT_CIRCUIT" className="bg-scada-sidebar text-slate-200">SHORT CIRCUIT</option>
              <option value="NONE" className="bg-scada-sidebar text-slate-200">SYSTEM INFO</option>
            </select>
          </div>

          {/* Grid Status Filter */}
          <div className="flex items-center gap-1.5 bg-slate-900/60 border border-slate-800 rounded-md px-2.5 py-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">STATUS:</span>
            <select
              id="filter-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-transparent text-[11px] font-mono text-slate-300 font-bold outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-scada-sidebar text-slate-200">ALL STATUSES</option>
              <option value="HEALTHY" className="bg-scada-sidebar text-slate-200">HEALTHY</option>
              <option value="WARNING" className="bg-scada-sidebar text-slate-200">WARNING</option>
              <option value="FAULT" className="bg-scada-sidebar text-slate-200">FAULT</option>
            </select>
          </div>

          <button
            id="logs-export-csv"
            onClick={exportToCSV}
            disabled={filteredLogs.length === 0}
            className="px-4 py-2.5 bg-slate-800/40 hover:bg-slate-800 disabled:bg-slate-900/30 disabled:text-slate-600 text-slate-300 hover:text-white font-sans font-bold text-xs tracking-widest rounded-md transition-colors border border-slate-700 disabled:border-slate-850 flex items-center gap-1.5 cursor-pointer uppercase"
          >
            <Download className="w-3.5 h-3.5" />
            EXPORT CSV
          </button>

          <button
            id="logs-clear-all"
            onClick={clearHistory}
            className="p-2.5 hover:bg-rose-950/20 text-rose-400 hover:text-rose-300 rounded-md transition-colors border border-transparent hover:border-rose-950/30 cursor-pointer"
            title="Purge Event Log History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Table Ledger */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-scada-sidebar/60 border-b border-slate-800 font-mono text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                <th className="py-3.5 px-4 font-bold">Log ID</th>
                <th className="py-3.5 px-4 font-bold">Date / Time</th>
                <th className="py-3.5 px-4 font-bold">Fault Incident</th>
                <th className="py-3.5 px-4 font-bold">Phase</th>
                <th className="py-3.5 px-4 font-bold">Voltage (L1/L2/L3)</th>
                <th className="py-3.5 px-4 font-bold">Current (L1/L2/L3)</th>
                <th className="py-3.5 px-4 font-bold text-center">Status</th>
                <th className="py-3.5 px-4 font-bold">Resolution State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900 text-xs font-mono text-slate-300">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500 font-sans">
                    No matching telemetry logs found in active registries.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-4 px-4 font-semibold text-blue-400">{log.id}</td>
                    <td className="py-4 px-4 text-slate-400">
                      <span className="block">{log.date}</span>
                      <span className="block text-[10px] text-slate-500 mt-0.5">{log.time}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-bold block text-slate-200">
                        {log.faultType === 'NONE' ? 'SYSTEM DIAGNOSTIC' : log.faultType.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] text-slate-500 font-sans block mt-1 max-w-[240px] leading-relaxed">
                        {log.description}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-bold text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        log.phaseAffected === 'L1' ? 'bg-blue-900/30 text-blue-300 border border-blue-500/20' : 
                        log.phaseAffected === 'L2' ? 'bg-amber-900/30 text-amber-300 border border-amber-500/20' : 
                        log.phaseAffected === 'L3' ? 'bg-emerald-900/30 text-emerald-300 border border-emerald-500/20' : 
                        'bg-slate-900 text-slate-400'
                      }`}>
                        {log.phaseAffected}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-400">{log.voltage}</td>
                    <td className="py-4 px-4 text-slate-400">{log.current}</td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-block text-[10px] px-2 py-0.5 rounded font-bold uppercase ${getStatusBadge(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-xs font-semibold text-slate-300 block">
                        {log.resolutionState.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
