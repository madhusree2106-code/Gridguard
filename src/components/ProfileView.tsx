/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGrid } from '../context/GridStateContext';
import { User, ShieldCheck, Key, Save, AlertCircle, Clock } from 'lucide-react';

export default function ProfileView() {
  const { profile, updateProfile, alertMessage } = useGrid();

  // Local state for profile details
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [role, setRole] = useState(profile.role);

  // Local state for password change
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confPassword, setConfPassword] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  const handleProfileSave = () => {
    updateProfile({ name, email, role });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (!currPassword || !newPassword || !confPassword) {
      setPassError('Please complete all security fields.');
      return;
    }

    if (newPassword !== confPassword) {
      setPassError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }

    setPassSuccess('🔒 Security credentials updated successfully in SCADA authorization vault.');
    setCurrPassword('');
    setNewPassword('');
    setConfPassword('');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Profile Overview Card */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#5A8DFF]/5 rounded-full blur-3xl"></div>
        
        <div className="flex items-center gap-4">
          <div className="p-4 bg-scada-indigo text-slate-200 rounded-full border border-transparent">
            <User className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              {profile.name}
            </h3>
            <span className="text-xs text-[#5A8DFF] font-mono font-semibold block uppercase tracking-wide mt-1">
              {profile.role}
            </span>
            <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-500 font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>Session login: {profile.lastLogin}</span>
            </div>
          </div>
        </div>

        <div className="p-3 bg-slate-900 border border-slate-850 rounded-md font-mono text-[10px] text-slate-400">
          <span className="block font-bold text-scada-green mb-1">✓ AUTHORITY LEVEL:</span>
          <span>{profile.accessLevel}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Profile details form */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 border-b border-slate-900 pb-2">
            <ShieldCheck className="w-4.5 h-4.5 text-scada-indigo" />
            Operator Details
          </h4>

          <div className="space-y-4 font-mono text-xs">
            <div className="space-y-1.5">
              <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">NAME / OPERATOR SIGN-OFF:</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo rounded-md px-3 py-2.5 text-xs text-slate-200 outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">EMAIL ADDRESS:</label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo rounded-md px-3 py-2.5 text-xs text-slate-200 outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">ROLE / SUBSTATION STATION:</label>
              <input
                id="profile-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo rounded-md px-3 py-2.5 text-xs text-slate-200 outline-none transition-colors"
              />
            </div>

            <button
              id="profile-save-btn"
              onClick={handleProfileSave}
              className="flex items-center justify-center gap-2 px-5 py-3 border border-slate-700 hover:bg-slate-800 text-slate-300 font-sans font-bold text-xs tracking-widest rounded-md uppercase transition-all w-full cursor-pointer"
            >
              <Save className="w-4 h-4" />
              UPDATE PROFILE DETAILS
            </button>
          </div>
        </div>

        {/* Change password UI */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 border-b border-slate-900 pb-2 mb-4">
            <Key className="w-4.5 h-4.5 text-scada-indigo" />
            Security Authorizations
          </h4>

          <form onSubmit={handlePasswordChange} className="space-y-4 font-mono text-xs">
            
            <div className="space-y-1.5">
              <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">CURRENT AUTH PASSWORD:</label>
              <input
                id="profile-curr-pass"
                type="password"
                placeholder="••••••••"
                value={currPassword}
                onChange={(e) => setCurrPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo rounded-md px-3 py-2.5 text-xs text-slate-200 outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">NEW VAULT PASSWORD:</label>
              <input
                id="profile-new-pass"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo rounded-md px-3 py-2.5 text-xs text-slate-200 outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-500 block font-bold uppercase tracking-wide text-[10px]">CONFIRM NEW PASSWORD:</label>
              <input
                id="profile-conf-pass"
                type="password"
                placeholder="••••••••"
                value={confPassword}
                onChange={(e) => setConfPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-scada-indigo rounded-md px-3 py-2.5 text-xs text-slate-200 outline-none transition-colors"
              />
            </div>

            {passError && (
              <div className="p-2.5 bg-red-950/20 text-scada-red border border-scada-red/20 rounded-md text-[11px] flex items-center gap-1.5 font-sans leading-relaxed">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {passError}
              </div>
            )}

            {passSuccess && (
              <div className="p-2.5 bg-emerald-950/20 text-scada-green border border-scada-green/25 rounded-md text-[11px] flex items-center gap-1.5 font-sans leading-relaxed">
                <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
                {passSuccess}
              </div>
            )}

            <button
              id="profile-pass-submit"
              type="submit"
              className="flex items-center justify-center gap-2 px-5 py-3 bg-[#5A8DFF] hover:bg-[#4673D6] text-white font-sans font-bold tracking-widest rounded-md uppercase transition-all w-full cursor-pointer shadow-[0_0_15px_rgba(90,141,255,0.3)] border border-transparent"
            >
              <Key className="w-4 h-4" />
              LOCK IN NEW SECURITY KEY
            </button>

          </form>
        </div>

      </div>

      {/* Audit session table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5">
        <span className="text-[10px] font-mono font-bold text-slate-500 block mb-3 uppercase tracking-widest">Active Terminal Session Logins:</span>
        <div className="space-y-2.5 font-mono text-[11px]">
          <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-md flex items-center justify-between">
            <span className="text-slate-300">ADMIN-IP: 10.128.4.19 (Firefox Linux 64-bit)</span>
            <span className="text-scada-green font-bold">● ACTIVE SESSION</span>
          </div>
          <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-md flex items-center justify-between text-slate-500 text-slate-500/85">
            <span>ADMIN-IP: 10.128.4.19 (Firefox Linux 64-bit)</span>
            <span>DISCONNECTED (2026-07-03 21:05:40)</span>
          </div>
        </div>
      </div>

    </div>
  );
}
