/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GridStateProvider, useGrid } from './context/GridStateContext';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import LiveMonitoringView from './components/LiveMonitoringView';
import FaultDetectionView from './components/FaultDetectionView';
import RelayControlView from './components/RelayControlView';
import FaultHistoryView from './components/FaultHistoryView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';
import ProfileView from './components/ProfileView';
import AboutView from './components/AboutView';
import LoginView from './components/LoginView';
import { AlertCircle, X, User } from 'lucide-react';

function AppContent() {
  const { isLoggedIn, activeTab, alertMessage, clearAlert, profile, gridState } = useGrid();

  if (!isLoggedIn) {
    return <LoginView />;
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'monitoring':
        return <LiveMonitoringView />;
      case 'faults':
        return <FaultDetectionView />;
      case 'relays':
        return <RelayControlView />;
      case 'history':
        return <FaultHistoryView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'settings':
        return <SettingsView />;
      case 'profile':
        return <ProfileView />;
      case 'about':
        return <AboutView />;
      default:
        return <DashboardView />;
    }
  };

  const getAlertStyles = () => {
    if (!alertMessage) return '';
    switch (alertMessage.type) {
      case 'error':
        return 'bg-red-950/40 border-red-900/40 text-red-200';
      case 'success':
        return 'bg-emerald-950/40 border-emerald-900/40 text-emerald-200';
      case 'warning':
        return 'bg-amber-950/40 border-amber-900/40 text-amber-200';
      case 'info':
        return 'bg-blue-950/40 border-blue-900/40 text-blue-200';
    }
  };

  return (
    <div className="min-h-screen bg-scada-bg text-slate-200 flex overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main SCADA Console View */}
      <div className="flex-grow flex flex-col h-screen overflow-hidden">
        
        {/* Top Diagnostic Status Header */}
        <header id="scada-header" className="h-16 bg-scada-sidebar/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-8 z-10 flex-shrink-0">
          <div className="flex items-center gap-2.5 font-mono text-[10px] text-slate-400">
            <span className={`w-2.5 h-2.5 rounded-full inline-block ${
              gridState.status === 'FAULT' ? 'bg-scada-red shadow-[0_0_8px_#ef4444] animate-pulse' : gridState.status === 'WARNING' ? 'bg-scada-orange shadow-[0_0_8px_#f59e0b]' : 'bg-scada-green shadow-[0_0_8px_#10b981] animate-pulse'
            }`}></span>
            <span className="font-bold tracking-wider uppercase text-slate-300">
              {gridState.status === 'HEALTHY' ? 'SYSTEM SECURE' : gridState.status === 'WARNING' ? 'SYSTEM DIAGNOSTIC ADVISORY' : 'ALERT: COMPACT CRITICAL TRIP'}
            </span>
            <span className="text-slate-800">|</span>
            <span className="hidden sm:inline">PROCESSOR FEEDER: FEEDER-01-ALPHA</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/40 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300">
              <User className="w-3.5 h-3.5 text-scada-indigo" />
              <span className="font-semibold">{profile.name}</span>
            </div>
          </div>
        </header>

        {/* Sliding alert notification bar */}
        {alertMessage && (
          <div className={`mx-6 mt-4 p-3 border rounded-xl flex items-start justify-between gap-3 text-xs font-sans font-medium shadow-xl shadow-black/45 relative z-10 ${getAlertStyles()}`}>
            <div className="flex items-center gap-2.5 leading-relaxed">
              <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
              <span>{alertMessage.text}</span>
            </div>
            <button
              id="clear-scada-alert"
              onClick={clearAlert}
              className="p-1 rounded-md hover:bg-slate-900/30 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Scrolling View Port */}
        <main className="flex-grow overflow-y-auto p-4 md:p-6 lg:p-8 relative">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <GridStateProvider>
      <AppContent />
    </GridStateProvider>
  );
}
