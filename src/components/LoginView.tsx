/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGrid } from '../context/GridStateContext';
import { ShieldAlert, LogIn, Lock, User, Terminal, Cpu } from 'lucide-react';

export default function LoginView() {
  const { login } = useGrid();
  const [username, setUsername] = useState('Sarah Connor');
  const [password, setPassword] = useState('gridguard2026');
  const [role, setRole] = useState('Chief Grid Operations Director');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Operator Identification (Username) is required.');
      return;
    }

    if (!password) {
      setError('Security Clearance Key (Password) is required.');
      return;
    }

    setLoading(true);

    // Simulate SCADA security handshake delay
    setTimeout(() => {
      setLoading(false);
      const success = login(username, role);
      if (!success) {
        setError('Handshake failed. Security credentials rejected.');
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center relative p-4 overflow-hidden">
      
      {/* Abstract Glowing Substation Grid Background Visuals */}
      <div className="absolute inset-0 grid-scan opacity-40"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Main Glassmorphic Container Card */}
      <div className="w-full max-w-md bg-scada-sidebar/90 backdrop-blur-xl border border-slate-800 rounded-lg p-6 md:p-8 relative z-10 shadow-2xl shadow-black/80">
        
        {/* Terminal Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-scada-indigo text-white rounded-md border border-transparent shadow-lg mb-4">
            <ShieldAlert className="w-8 h-8 animate-pulse text-slate-200" />
          </div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
            GridGuard <span className="text-[#5A8DFF]">AI</span>
          </h2>
          <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1.5 uppercase font-bold">
            Intelligent LT Line SCADA Terminal
          </p>
        </div>

        {/* Security Warning notice */}
        <div className="mb-6 p-3 bg-slate-900/40 border border-slate-800 rounded-md text-[10px] font-mono text-slate-400 flex items-start gap-2.5 leading-relaxed">
          <Terminal className="w-4 h-4 text-[#5A8DFF] flex-shrink-0" />
          <div>
            <span className="font-bold text-slate-300 uppercase tracking-wider">Authorized Personnel Only</span>
            <p className="mt-0.5">This node maintains non-volatile isolation breaker overrides. All operations are cataloged and logged.</p>
          </div>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
          
          {/* Operator Username */}
          <div className="space-y-1.5">
            <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">Operator Identification:</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="login-username"
                type="text"
                placeholder="Sarah Connor"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo text-slate-200 placeholder-slate-600 rounded-md pl-10 pr-4 py-2.5 text-xs outline-none transition-colors"
                disabled={loading}
              />
            </div>
          </div>

          {/* Security Password */}
          <div className="space-y-1.5">
            <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">Security Clearance Key:</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo text-slate-200 placeholder-slate-600 rounded-md pl-10 pr-4 py-2.5 text-xs outline-none transition-colors"
                disabled={loading}
              />
            </div>
          </div>

          {/* Operator Station/Role */}
          <div className="space-y-1.5">
            <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">Station Authority Assignment:</label>
            <div className="relative">
              <Cpu className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <select
                id="login-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo text-slate-200 rounded-md pl-10 pr-4 py-2.5 text-xs outline-none transition-colors cursor-pointer"
                disabled={loading}
              >
                <option value="Chief Grid Operations Director" className="bg-scada-sidebar text-slate-200">Chief Operations Director (L4)</option>
                <option value="SCADA Systems Engineer" className="bg-scada-sidebar text-slate-200">SCADA Systems Engineer (L3)</option>
                <option value="Lead Substation Operator" className="bg-scada-sidebar text-slate-200">Lead Substation Operator (L2)</option>
                <option value="Maintenance Supervisor" className="bg-scada-sidebar text-slate-200">Maintenance Supervisor (L1)</option>
              </select>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between text-[11px] pt-1">
            <label className="flex items-center gap-2 text-slate-400 font-sans cursor-pointer">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                className="rounded bg-slate-950 border-slate-800 text-[#5A8DFF] focus:ring-0 cursor-pointer"
                disabled={loading}
              />
              Remember Node
            </label>
            <a 
              id="forgot-password-link"
              href="#" 
              onClick={(e) => { e.preventDefault(); setError('Security protocols prohibit self-service retrieval. Request override from Substation Supervisor.'); }}
              className="text-[#5A8DFF] hover:text-[#4673D6] transition-colors font-sans font-semibold"
            >
              Request Access Reset
            </a>
          </div>

          {error && (
            <div className="p-3 bg-red-950/20 text-scada-red border border-scada-red/20 rounded-md text-[11px] leading-relaxed font-sans font-medium">
              ⚠️ {error}
            </div>
          )}

          {/* Login Dispatch Button */}
          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#5A8DFF] hover:bg-[#4673D6] disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-md font-sans font-bold text-xs tracking-widest uppercase border border-transparent transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(90,141,255,0.3)]"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                ESTABLISHING SECURITY HANDSHAKE...
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                INITIALIZE SECURE SYSTEM ACCESS
              </>
            )}
          </button>

        </form>

      </div>

    </div>
  );
}
