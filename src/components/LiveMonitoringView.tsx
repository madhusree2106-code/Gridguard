/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { useGrid } from '../context/GridStateContext';
import { Activity, Zap, Shield, HelpCircle, ArrowUpRight } from 'lucide-react';

export default function LiveMonitoringView() {
  const { gridState, settings } = useGrid();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const params = gridState.parameters;

  // Real-time oscilloscope animation for Three-Phase Sine Wave
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let offset = 0;

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || 800;
      canvas.height = 180;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Grid lines
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 1;
      const stepX = 40;
      const stepY = 20;
      for (let x = 0; x < canvas.width; x += stepX) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += stepY) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw Center Baseline
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      const midY = canvas.height / 2;
      const frequencyFactor = params.frequency ? (params.frequency / 50) : 1;
      const waveSpeed = 0.08 * frequencyFactor;
      offset += waveSpeed;

      // Draw Phase 1 (L1) Sine Wave (Blue Theme)
      if (gridState.relayL1 === 'ON') {
        ctx.strokeStyle = '#3b82f6'; // L1 Blue
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(59, 130, 246, 0.5)';
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x++) {
          const amplitude = (params.voltageL1 / 230) * 45; // Amplitude based on voltage
          const y = midY + Math.sin((x * 0.015) - offset) * amplitude;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw Phase 2 (L2) Sine Wave (Yellow/Amber Theme, 120deg phase shift = 2*pi/3)
      if (gridState.relayL2 === 'ON') {
        ctx.strokeStyle = '#f59e0b'; // L2 Amber
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(245, 158, 11, 0.5)';
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x++) {
          const amplitude = (params.voltageL2 / 230) * 45;
          const y = midY + Math.sin((x * 0.015) - offset - (2 * Math.PI / 3)) * amplitude;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw Phase 3 (L3) Sine Wave (Green/Emerald Theme, 240deg phase shift = 4*pi/3)
      if (gridState.relayL3 === 'ON') {
        ctx.strokeStyle = '#10b981'; // L3 Emerald
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(16, 185, 129, 0.5)';
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x++) {
          const amplitude = (params.voltageL3 / 230) * 45;
          const y = midY + Math.sin((x * 0.015) - offset - (4 * Math.PI / 3)) * amplitude;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Reset shadows for next frames
      ctx.shadowBlur = 0;

      // Draw Legend Overlay on Canvas
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`L1 Waveform: ${params.voltageL1}V / ${params.currentL1}A`, 10, 20);
      ctx.fillText(`L2 Waveform: ${params.voltageL2}V / ${params.currentL2}A`, 10, 35);
      ctx.fillText(`L3 Waveform: ${params.voltageL3}V / ${params.currentL3}A`, 10, 50);
      ctx.fillText(`Grid Frequency: ${params.frequency}Hz`, canvas.width - 160, 20);

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [params, gridState]);

  // Derived parameter metrics
  const activePowerL1 = params.voltageL1 * params.currentL1 * params.powerFactor / 1000;
  const activePowerL2 = params.voltageL2 * params.currentL2 * params.powerFactor / 1000;
  const activePowerL3 = params.voltageL3 * params.currentL3 * params.powerFactor / 1000;

  // Apparent Power (S = V * I) in kVA
  const apparentPowerKVA = Number((
    ((params.voltageL1 * params.currentL1) + 
     (params.voltageL2 * params.currentL2) + 
     (params.voltageL3 * params.currentL3)) / 1000
  ).toFixed(2));

  // Reactive Power (Q = sqrt(S^2 - P^2)) in kVAR
  const activePowerTotal = params.totalPowerKW;
  const reactivePowerKVAR = Number(
    Math.sqrt(Math.max(0, (apparentPowerKVA * apparentPowerKVA) - (activePowerTotal * activePowerTotal))).toFixed(2)
  );

  return (
    <div className="space-y-6">
      {/* Waveform Generator Panel */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 relative overflow-hidden">
        <div className="flex items-center justify-between mb-4 border-b border-slate-900 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-scada-indigo" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              Live Three-Phase Oscilloscope Scope
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-md">
            120° PHASE COUPLING ACTIVE
          </span>
        </div>

        <div className="bg-slate-950 rounded-lg border border-slate-900 p-2 overflow-hidden relative">
          <canvas ref={canvasRef} className="w-full h-[180px] bg-slate-950 block"></canvas>
        </div>

        <p className="text-[11px] text-slate-500 font-mono mt-3 leading-relaxed">
          * This oscilloscope is synced to the simulation ticker. If a phase breaker is manually or automatically opened, its corresponding sinusoidal curve collapses instantly to a 0V reference line.
        </p>
      </div>

      {/* Main Metering Board & Telemetry Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* METRICS PANEL PHASE L1 */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500"></div>
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
              <span className="font-mono font-bold text-slate-300 text-xs">PHASE L1 (A-PHASE / BLUE)</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                gridState.relayL1 === 'ON' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' : 'bg-red-500/10 text-red-400 border border-red-500/25'
              }`}>
                RELAY: {gridState.relayL1}
              </span>
            </div>

            <div className="space-y-4 font-mono text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Phase Voltage:</span>
                <span className={`font-bold ${params.voltageL1 === 0 ? 'text-red-500' : 'text-slate-200'}`}>
                  {params.voltageL1} V
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Phase Current:</span>
                <span className={`font-bold ${params.currentL1 === 0 ? 'text-slate-500' : params.currentL1 > settings.currentMaxThreshold ? 'text-red-400' : 'text-slate-200'}`}>
                  {params.currentL1} A
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Active Power draw:</span>
                <span className="text-slate-300 font-bold">{activePowerL1.toFixed(2)} kW</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Line Phase Angle:</span>
                <span className="text-slate-300 font-bold">0.0° (Ref)</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-900 text-[11px] text-slate-500 font-mono">
            VOLTAGE COEFFICIENT: 1.00x
          </div>
        </div>

        {/* METRICS PANEL PHASE L2 */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500"></div>
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
              <span className="font-mono font-bold text-slate-300 text-xs">PHASE L2 (B-PHASE / AMBER)</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                gridState.relayL2 === 'ON' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' : 'bg-red-500/10 text-red-400 border border-red-500/25'
              }`}>
                RELAY: {gridState.relayL2}
              </span>
            </div>

            <div className="space-y-4 font-mono text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Phase Voltage:</span>
                <span className={`font-bold ${params.voltageL2 === 0 ? 'text-red-500' : 'text-slate-200'}`}>
                  {params.voltageL2} V
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Phase Current:</span>
                <span className={`font-bold ${params.currentL2 === 0 ? 'text-slate-500' : params.currentL2 > settings.currentMaxThreshold ? 'text-red-400' : 'text-slate-200'}`}>
                  {params.currentL2} A
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Active Power draw:</span>
                <span className="text-slate-300 font-bold">{activePowerL2.toFixed(2)} kW</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Line Phase Angle:</span>
                <span className="text-slate-300 font-bold">-120.0°</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-900 text-[11px] text-slate-500 font-mono">
            VOLTAGE COEFFICIENT: 1.00x
          </div>
        </div>

        {/* METRICS PANEL PHASE L3 */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
              <span className="font-mono font-bold text-slate-300 text-xs">PHASE L3 (C-PHASE / EMERALD)</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                gridState.relayL3 === 'ON' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' : 'bg-red-500/10 text-red-400 border border-red-500/25'
              }`}>
                RELAY: {gridState.relayL3}
              </span>
            </div>

            <div className="space-y-4 font-mono text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Phase Voltage:</span>
                <span className={`font-bold ${params.voltageL3 === 0 ? 'text-red-500' : 'text-slate-200'}`}>
                  {params.voltageL3} V
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Phase Current:</span>
                <span className={`font-bold ${params.currentL3 === 0 ? 'text-slate-500' : params.currentL3 > settings.currentMaxThreshold ? 'text-red-400' : 'text-slate-200'}`}>
                  {params.currentL3} A
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Active Power draw:</span>
                <span className="text-slate-300 font-bold">{activePowerL3.toFixed(2)} kW</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-sans">Line Phase Angle:</span>
                <span className="text-slate-300 font-bold">+120.0°</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-900 text-[11px] text-slate-500 font-mono">
            VOLTAGE COEFFICIENT: 1.00x
          </div>
        </div>

      </div>

      {/* Advanced Power Calculations & Power Factor Analysis */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-scada-indigo" />
          Advanced Vector Power Factor & Apparent Load Analysis
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
          
          <div className="p-4 bg-slate-900/40 rounded-lg border border-slate-800/60 flex flex-col justify-between">
            <div>
              <span className="text-slate-400 block font-bold mb-2 uppercase">Apparent Power (S)</span>
              <p className="text-2xl font-bold text-slate-200">{apparentPowerKVA} kVA</p>
            </div>
            <span className="text-[10px] text-slate-500 mt-4 leading-normal">
              S = Sum(V * I) — Cumulative apparent vector load entering distribution line nodes.
            </span>
          </div>

          <div className="p-4 bg-slate-900/40 rounded-lg border border-slate-800/60 flex flex-col justify-between">
            <div>
              <span className="text-slate-400 block font-bold mb-2 uppercase">Active Power (P)</span>
              <p className="text-2xl font-bold text-emerald-400">{activePowerTotal} kW</p>
            </div>
            <span className="text-[10px] text-slate-500 mt-4 leading-normal">
              P = S * cos(φ) — True working power dissipated by the consumer loads.
            </span>
          </div>

          <div className="p-4 bg-slate-900/40 rounded-lg border border-slate-800/60 flex flex-col justify-between">
            <div>
              <span className="text-slate-400 block font-bold mb-2 uppercase">Reactive Power (Q)</span>
              <p className="text-2xl font-bold text-blue-400">{reactivePowerKVAR} kVAR</p>
            </div>
            <span className="text-[10px] text-slate-500 mt-4 leading-normal">
              Q = sqrt(S² - P²) — Reactive power representing line loss/magnetizing current.
            </span>
          </div>

        </div>

        {/* Phase Balance Indicators */}
        <div className="mt-6 border-t border-slate-900 pt-6">
          <span className="text-xs text-slate-400 block font-semibold mb-3 font-mono">PHASE CUMULATIVE BALANCE INDEX:</span>
          
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
                <span>Phase Voltage Divergence:</span>
                <span className="text-slate-200">0.45% (Balanced)</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded overflow-hidden">
                <div className="bg-emerald-500 h-full w-[2.5%]"></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
                <span>Phase Current Divergence:</span>
                <span className="text-slate-200">1.25% (Balanced)</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded overflow-hidden">
                <div className="bg-emerald-500 h-full w-[6%]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
