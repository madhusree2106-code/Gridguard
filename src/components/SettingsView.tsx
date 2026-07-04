/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGrid } from '../context/GridStateContext';
import { Settings as SettingsIcon, Save, RotateCcw, AlertTriangle, Volume2, ShieldCheck, HelpCircle } from 'lucide-react';

export default function SettingsView() {
  const { settings, updateSettings } = useGrid();

  // Local state for settings form
  const [vMin, setVMin] = useState(settings.voltageMinThreshold);
  const [vMax, setVMax] = useState(settings.voltageMaxThreshold);
  const [cMax, setCMax] = useState(settings.currentMaxThreshold);
  const [notifications, setNotifications] = useState(settings.notificationEnabled);
  const [lang, setLang] = useState(settings.language);
  const [delay, setDelay] = useState(settings.autoIsolationDelayMs);

  const handleSave = () => {
    updateSettings({
      voltageMinThreshold: vMin,
      voltageMaxThreshold: vMax,
      currentMaxThreshold: cMax,
      notificationEnabled: notifications,
      language: lang,
      autoIsolationDelayMs: delay
    });
  };

  const handleReset = () => {
    setVMin(180);
    setVMax(260);
    setCMax(10.0);
    setNotifications(true);
    setLang('en');
    setDelay(1000);
    updateSettings({
      voltageMinThreshold: 180,
      voltageMaxThreshold: 260,
      currentMaxThreshold: 10.0,
      notificationEnabled: true,
      language: 'en',
      autoIsolationDelayMs: 1000
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Threshold Configurations Block */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 space-y-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 border-b border-slate-900 pb-3">
          <SettingsIcon className="w-4.5 h-4.5 text-scada-indigo" />
          Grid Threshold Calibration Panel
        </h4>

        <div className="space-y-6">
          
          {/* Voltage Minimum Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300 font-bold">Under-Voltage Trip Threshold (V_min):</span>
              <span className="text-[#5A8DFF] font-bold">{vMin} Volts</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-mono text-slate-500">150V</span>
              <input
                id="setting-vmin"
                type="range"
                min="150"
                max="210"
                value={vMin}
                onChange={(e) => setVMin(Number(e.target.value))}
                className="flex-grow h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-scada-indigo"
              />
              <span className="text-[10px] font-mono text-slate-500">210V</span>
            </div>
            <p className="text-[11px] text-slate-500">
              * Any active voltage dipping below this value is recognized as a potential line break or physical snap.
            </p>
          </div>

          {/* Voltage Maximum Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300 font-bold">Over-Voltage Warning Threshold (V_max):</span>
              <span className="text-[#5A8DFF] font-bold">{vMax} Volts</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-mono text-slate-500">240V</span>
              <input
                id="setting-vmax"
                type="range"
                min="240"
                max="280"
                value={vMax}
                onChange={(e) => setVMax(Number(e.target.value))}
                className="flex-grow h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-scada-indigo"
              />
              <span className="text-[10px] font-mono text-slate-500">280V</span>
            </div>
            <p className="text-[11px] text-slate-500">
              * Safety margin threshold to protect local power factor correction capacitor banks from over-voltage swelling.
            </p>
          </div>

          {/* Current Maximum Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300 font-bold">Thermal Overcurrent Trip Limit (I_max):</span>
              <span className="text-[#5A8DFF] font-bold">{cMax.toFixed(1)} Amperes</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-mono text-slate-500">5.0A</span>
              <input
                id="setting-imax"
                type="range"
                min="50"
                max="150"
                value={cMax * 10}
                onChange={(e) => setCMax(Number(e.target.value) / 10)}
                className="flex-grow h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-scada-indigo"
              />
              <span className="text-[10px] font-mono text-slate-500">15.0A</span>
            </div>
            <p className="text-[11px] text-slate-500">
              * Peak transformer loading threshold. Continuous demand exceeding this trips all breakers to shield transformer copper windings.
            </p>
          </div>

          {/* Auto Isolation Delay Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300 font-bold">Automatic Isolation Breaker Delay:</span>
              <span className="text-[#5A8DFF] font-bold">{delay} ms</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-mono text-slate-500">200ms</span>
              <input
                id="setting-delay"
                type="range"
                min="200"
                max="2000"
                step="100"
                value={delay}
                onChange={(e) => setDelay(Number(e.target.value))}
                className="flex-grow h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-scada-indigo"
              />
              <span className="text-[10px] font-mono text-slate-500">2000ms</span>
            </div>
            <p className="text-[11px] text-slate-500">
              * Delay window allocated for clearing temporary transient faults before deploying non-volatile permanent physical line isolates.
            </p>
          </div>

        </div>
      </div>

      {/* Auxiliary Settings: Notifications, Language, Mode */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 space-y-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 border-b border-slate-900 pb-3">
          <Volume2 className="w-4.5 h-4.5 text-scada-indigo" />
          Auxiliary SCADA Options
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Notifications Toggle */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-slate-300 block">AUDIO-VISUAL ALARMS ACTIVE:</label>
            <div className="flex items-center gap-3">
              <button
                id="toggle-notifications"
                onClick={() => setNotifications(!notifications)}
                className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                  notifications ? 'bg-scada-indigo' : 'bg-slate-800'
                }`}
              >
                <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                  notifications ? 'translate-x-6' : 'translate-x-0'
                }`}></span>
              </button>
              <span className="text-xs text-slate-400 font-mono font-semibold">
                {notifications ? 'SYS-AUDIO WARNINGS ENGAGED' : 'SYS-AUDIO ALERTER MUTED'}
              </span>
            </div>
          </div>

          {/* SCADA Console Language */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-slate-300 block">SCADA CONSOLE DIALECT:</label>
            <select
              id="setting-lang"
              value={lang}
              onChange={(e) => setLang(e.target.value as any)}
              className="w-full max-w-xs bg-slate-900 border border-slate-800 text-slate-200 focus:border-scada-indigo rounded-md px-3 py-2.5 text-xs font-mono outline-none cursor-pointer"
            >
              <option value="en" className="bg-scada-sidebar text-slate-200">English (US/UK) - DEFAULT</option>
              <option value="es" className="bg-scada-sidebar text-slate-200">Español (Castellano)</option>
              <option value="de" className="bg-scada-sidebar text-slate-200">Deutsch (Deutschland)</option>
              <option value="hi" className="bg-scada-sidebar text-slate-200">हिन्दी (India)</option>
            </select>
          </div>

          {/* Preset Visual Theme (SCADA default is locked to Dark) */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-slate-300 block">VISUAL SCHEMATIC THEME:</label>
            <div className="p-3 bg-slate-900 border border-slate-850 rounded-md text-xs text-slate-500 max-w-xs font-semibold uppercase font-mono">
              🌌 Siemens Industrial Dark Mode (Default)
            </div>
            <span className="text-[10px] text-slate-500">
              * Locked to Dark Slate theme for eye comfort in 24/7 continuous electricity control rooms.
            </span>
          </div>

        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3.5 pt-2">
        <button
          id="settings-save-btn"
          onClick={handleSave}
          className="px-6 py-3 bg-[#5A8DFF] hover:bg-[#4673D6] text-white rounded-md font-sans font-bold text-xs tracking-widest uppercase transition-all shadow-[0_0_15px_rgba(90,141,255,0.3)] border border-transparent cursor-pointer flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          APPLY GRID CONFIGURATIONS
        </button>

        <button
          id="settings-reset-btn"
          onClick={handleReset}
          className="px-5 py-3 border border-slate-700 hover:bg-slate-800 text-slate-300 font-sans font-bold text-xs tracking-widest rounded-md uppercase transition-all cursor-pointer flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          RESTORE DEFAULTS
        </button>
      </div>

      {/* Safety Notice block */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-slate-400 space-y-1 font-mono">
          <span className="font-bold text-slate-200">ADMINISTRATIVE WARNING:</span>
          <p>
            Altering core current and voltage limits will recalculate the automatic isolation breaker trip curves instantly. 
            Calibrating thresholds outside recommended manufacturer bounds (180V-200V Min / 10A Max) can bypass copper overload safety nets. 
            Confirm operations with the Substation Supervisor before dispatching coefficients.
          </p>
        </div>
      </div>

    </div>
  );
}
