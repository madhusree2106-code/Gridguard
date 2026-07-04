/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useGrid } from '../context/GridStateContext';
import { ActiveTab } from '../types';
import { 
  LayoutDashboard, 
  Activity, 
  ShieldAlert, 
  Cpu, 
  FileText, 
  TrendingUp, 
  Settings as SettingsIcon, 
  User, 
  Info, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert as GridGuardIcon
} from 'lucide-react';

export default function Sidebar() {
  const { 
    activeTab, 
    setActiveTab, 
    isSidebarOpen, 
    setSidebarOpen, 
    logout, 
    gridState 
  } = useGrid();

  const menuItems = [
    { id: 'dashboard' as ActiveTab, label: 'Main Dashboard', icon: LayoutDashboard },
    { id: 'monitoring' as ActiveTab, label: 'Live Telemetry', icon: Activity },
    { id: 'faults' as ActiveTab, label: 'Fault Simulator', icon: ShieldAlert },
    { id: 'relays' as ActiveTab, label: 'Relay Controls', icon: Cpu },
    { id: 'history' as ActiveTab, label: 'Fault History', icon: FileText },
    { id: 'analytics' as ActiveTab, label: 'Analytics Room', icon: TrendingUp },
    { id: 'settings' as ActiveTab, label: 'Threshold Settings', icon: SettingsIcon },
    { id: 'profile' as ActiveTab, label: 'Admin Profile', icon: User },
    { id: 'about' as ActiveTab, label: 'About System', icon: Info }
  ];

  const getStatusColor = () => {
    switch (gridState.status) {
      case 'HEALTHY':
        return 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30';
      case 'WARNING':
        return 'text-amber-400 bg-amber-500/15 border-amber-500/30';
      case 'FAULT':
        return 'text-red-400 bg-red-500/15 border-red-500/30 animate-pulse';
    }
  };

  return (
    <aside 
      id="scada-sidebar"
      className={`h-screen bg-scada-sidebar border-r border-slate-800 flex flex-col justify-between transition-all duration-300 z-30 ${
        isSidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      {/* Brand Logo Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex-shrink-0 w-8 h-8 bg-scada-blue rounded flex items-center justify-center text-white">
              <GridGuardIcon className="w-5 h-5" />
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col">
                <span className="font-sans font-bold tracking-tight text-sm text-white uppercase leading-none">
                  GRIDGUARD <span className="text-white">AI</span>
                </span>
                <span className="text-[10px] text-scada-indigo font-black uppercase tracking-widest mt-1">
                  SCADA SYSTEM v4.2
                </span>
              </div>
            )}
          </div>
          <button 
            id="sidebar-toggle"
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-md hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors"
          >
            {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* Live Grid Status Banner inside Sidebar */}
        <div className="p-3 border-b border-slate-800">
          <div className={`flex items-center gap-3 p-2.5 rounded-lg border text-xs font-mono transition-all ${getStatusColor()}`}>
            <span className="relative flex h-2.5 w-2.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                gridState.status === 'HEALTHY' ? 'bg-emerald-400' : gridState.status === 'WARNING' ? 'bg-amber-400' : 'bg-red-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                gridState.status === 'HEALTHY' ? 'bg-emerald-500' : gridState.status === 'WARNING' ? 'bg-amber-500' : 'bg-red-500'
              }`}></span>
            </span>
            {isSidebarOpen && (
              <div className="flex flex-col overflow-hidden">
                <span className="font-bold tracking-wider leading-none">GRID STATUS</span>
                <span className="text-[10px] text-slate-400 leading-normal mt-0.5 font-sans">
                  {gridState.status === 'HEALTHY' ? 'Nominal Operation' : gridState.status === 'WARNING' ? 'Load Warning / Tripped' : 'Active Line Fault'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu Links */}
        <nav className="p-3 space-y-1.5 overflow-y-auto max-h-[calc(100vh-250px)]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`nav-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 border-l-4 transition-all text-sm font-medium ${
                  isActive 
                    ? 'bg-scada-blue/20 text-scada-indigo border-scada-blue font-semibold' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800 border-transparent'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-scada-indigo' : 'text-slate-400'}`} />
                {isSidebarOpen && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Logout Block */}
      <div className="p-3 border-t border-slate-800">
        <button
          id="nav-logout"
          onClick={logout}
          className="w-full flex items-center gap-3.5 px-3.5 py-3 rounded-lg text-sm text-rose-400 hover:text-rose-200 hover:bg-rose-950/20 transition-all font-medium"
        >
          <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
          {isSidebarOpen && <span>System Logout</span>}
        </button>
      </div>
    </aside>
  );
}
