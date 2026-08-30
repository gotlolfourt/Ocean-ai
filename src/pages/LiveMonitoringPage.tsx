import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  Camera,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize,
  Radio,
  Sliders,
  ShieldAlert,
  Compass,
  Zap,
  RefreshCw,
  Eye,
  EyeOff,
  Crosshair,
  Volume2,
  VolumeX,
  Play,
  Pause,
  AlertTriangle,
  Box,
  Sparkles,
  Columns,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { Detection, Device } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import { ExplainableRiskModal } from '../components/common/ExplainableRiskModal';
import { GaussianSplattingViewer } from '../components/common/GaussianSplattingViewer';

export type MonitoringViewMode = '2D_STREAM' | '3D_GAUSSIAN_SPLATTING' | 'DUAL_FUSION';

export const LiveMonitoringPage: React.FC = () => {
  const { navigate, runDemoScenarioStep } = useApp();
  const [selectedCameraId, setSelectedCameraId] = useState<string>('cam-01');
  const [cameras, setCameras] = useState<Device[]>([]);
  const [viewMode, setViewMode] = useState<MonitoringViewMode>('3D_GAUSSIAN_SPLATTING');
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [infraredMode, setInfraredMode] = useState<boolean>(false);
  const [aiOverlayActive, setAiOverlayActive] = useState<boolean>(true);
  const [trackingLinesActive, setTrackingLinesActive] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(29.8);
  const [selectedDetection, setSelectedDetection] = useState<Detection | null>(null);
  const [selectedTrackId, setSelectedTrackId] = useState<string>('TRACK #1042');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [demo1042Active, setDemo1042Active] = useState<boolean>(false);

  // Canvas simulation reference
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const loadDevices = async () => {
      try {
        const devs = await ApiService.getDevices();
        setCameras(devs.filter((d) => d.type === 'CAMERA' || d.type === 'DRONE'));
      } catch (err) {
        console.error(err);
      }
    };
    loadDevices();
  }, []);

  // Animation Loop for live video HUD & bounding boxes
  useEffect(() => {
    let animationFrameId: number;
    let tick = 0;

    const render = () => {
      tick++;
      const canvas = canvasRef.current;
      if (!canvas || isPaused) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;

      // Clear Canvas
      ctx.clearRect(0, 0, w, h);

      if (aiOverlayActive) {
        const time = Date.now();

        // 1. Detection: Plastic Bottle (94%)
        const bX = (w * 0.28) + Math.sin(time / 1500) * 8 + panOffset.x;
        const bY = (h * 0.38) + Math.cos(time / 2000) * 6 + panOffset.y;
        const bW = w * 0.12 * zoomLevel;
        const bH = h * 0.14 * zoomLevel;

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(bX, bY, bW, bH);

        ctx.fillStyle = 'rgba(10, 28, 48, 0.88)';
        ctx.fillRect(bX, bY - 24, bW + 20, 22);
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.fillText('Plastic Bottle 94%', bX + 4, bY - 8);

        // Tracking line
        if (trackingLinesActive) {
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
          ctx.moveTo(bX + bW / 2, bY + bH / 2);
          ctx.lineTo(bX + bW / 2 - 40, bY + bH / 2 - 30);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // 2. Detection: Fishing Net (89%) - Critical Threat
        const nX = (w * 0.54) + Math.cos(time / 2500) * 10 + panOffset.x;
        const nY = (h * 0.48) + Math.sin(time / 2200) * 8 + panOffset.y;
        const nW = w * 0.24 * zoomLevel;
        const nH = h * 0.22 * zoomLevel;

        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(nX, nY, nW, nH);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(nX, nY - 24, nW + 30, 22);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.fillText('Fishing Net 89% [TRACK #1042]', nX + 4, nY - 8);

        // Risk badge on HUD
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(nX + nW - 55, nY + 4, 50, 16);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillText('RISK 89', nX + nW - 50, nY + 16);

        if (trackingLinesActive) {
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
          ctx.moveTo(nX + nW / 2, nY + nH / 2);
          ctx.lineTo(nX + nW / 2 + 60, nY + nH / 2 - 50);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // 3. Detection: Plastic Bag (91%)
        const pX = (w * 0.42) + Math.sin(time / 1800) * 12 + panOffset.x;
        const pY = (h * 0.70) + Math.cos(time / 1600) * 8 + panOffset.y;
        const pW = w * 0.14 * zoomLevel;
        const pH = h * 0.16 * zoomLevel;

        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(pX, pY, pW, pH);

        ctx.fillStyle = 'rgba(10, 28, 48, 0.88)';
        ctx.fillRect(pX, pY - 24, pW + 20, 22);
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.fillText('Plastic Bag 91%', pX + 4, pY - 8);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [aiOverlayActive, trackingLinesActive, zoomLevel, panOffset, isPaused]);

  const handlePan = (dx: number, dy: number) => {
    setPanOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
  };

  const handleResetPTZ = () => {
    setZoomLevel(1.0);
    setPanOffset({ x: 0, y: 0 });
  };

  const activeCamera = cameras.find((c) => c.id === selectedCameraId) || cameras[0];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sky-900/10">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#0A1C30]">Live Monitoring & 3D Volumetric Station</h1>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
              3DGS & 4K STREAM ACTIVE
            </span>
          </div>
          <p className="text-xs text-[#567394] mt-1">
            Real-time 3D Gaussian Splatting (3DGS) radiance field reconstruction, optical EO/IR stream, and YOLO marine debris vector tracking
          </p>
        </div>

        {/* View Mode Switcher + Quick Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* 3D GS vs 2D Stream vs Dual View Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFFFFF] border border-sky-900/15 shadow-xs">
            <button
              onClick={() => setViewMode('3D_GAUSSIAN_SPLATTING')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                viewMode === '3D_GAUSSIAN_SPLATTING'
                  ? 'bg-[#0A2540] text-white shadow-xs'
                  : 'text-[#567394] hover:text-[#0A1C30]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Gaussian Splatting</span>
            </button>

            <button
              onClick={() => setViewMode('2D_STREAM')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                viewMode === '2D_STREAM'
                  ? 'bg-[#0A2540] text-white shadow-xs'
                  : 'text-[#567394] hover:text-[#0A1C30]'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>2D Optical Stream</span>
            </button>

            <button
              onClick={() => setViewMode('DUAL_FUSION')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                viewMode === 'DUAL_FUSION'
                  ? 'bg-[#0A2540] text-white shadow-xs'
                  : 'text-[#567394] hover:text-[#0A1C30]'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Dual 2D+3D View</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#0284C7]" />
            <select
              value={selectedCameraId}
              onChange={(e) => setSelectedCameraId(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500 shadow-xs"
            >
              {cameras.map((cam) => (
                <option key={cam.id} value={cam.id}>
                  {cam.name} ({cam.status})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              setSelectedTrackId('TRACK #1042');
              runDemoScenarioStep(4);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-semibold transition-all shadow-xs"
          >
            <Crosshair className="w-3.5 h-3.5 text-rose-600" />
            <span>Lock Track #1042</span>
          </button>
        </div>
      </div>

      {/* Main Monitoring Screen Layout based on View Mode */}
      {viewMode === '3D_GAUSSIAN_SPLATTING' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-3">
            <GaussianSplattingViewer
              activeTrackId={selectedTrackId}
              onSelectTrack={(tId) => runDemoScenarioStep(4)}
            />
          </div>

          {/* Right Optical & 3D Target Queue */}
          <div className="space-y-3 flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-[#0284C7]" />
                <h2 className="text-xs font-bold font-mono text-[#0A1C30] uppercase tracking-wider">
                  3D Spatial Target Queue
                </h2>
              </div>
              <span className="text-xs font-mono text-[#567394]">3 Clustered</span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto">
              {/* Target 1: Fishing Net [TRACK #1042] */}
              <div
                onClick={() => setSelectedTrackId('TRACK #1042')}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 shadow-xs ${
                  selectedTrackId === 'TRACK #1042'
                    ? 'border-rose-400 bg-rose-50/40 ring-1 ring-rose-300'
                    : 'border-rose-200 bg-[#FFFFFF] hover:border-rose-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-rose-700">TRACK #1042 (3D GS Lock)</span>
                  <RiskBadge score={89} level="CRITICAL" size="sm" />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-[#0A1C30]">Derelict Fishing Net</div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    3D Vol: <strong className="text-rose-700">1.48 m³</strong> • Depth: 0 to -2.85m
                  </div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    Mass: 142.5 kg • Density: 380 Splats
                  </div>
                </div>
                <div className="pt-2 border-t border-sky-900/10 flex items-center justify-between">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      runDemoScenarioStep(4);
                    }}
                    className="px-2 py-1 rounded bg-[#EBF3F9] hover:bg-[#DEECF6] border border-sky-900/15 text-[#0A1C30] text-[11px] font-mono"
                  >
                    Explain Risk (89)
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      runDemoScenarioStep(8);
                    }}
                    className="px-2.5 py-1 rounded bg-[#0A2540] hover:bg-[#0c3156] text-white font-semibold text-[11px] shadow-xs"
                  >
                    Dispatch CM-204
                  </button>
                </div>
              </div>

              {/* Target 2: Plastic Bottle */}
              <div
                onClick={() => setSelectedTrackId('TRACK-1028')}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 shadow-xs ${
                  selectedTrackId === 'TRACK-1028'
                    ? 'border-sky-500 bg-[#EBF3F9]'
                    : 'border-sky-900/10 bg-[#FFFFFF] hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#0A1C30]">TRACK-1028</span>
                  <RiskBadge score={42} level="MEDIUM" size="sm" />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-semibold text-[#0A1C30]">Plastic Bottle Cluster</div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    3D Vol: 0.08 m³ • Depth: 0 to -0.32m
                  </div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    Conf: 94% • 45 Gaussian Splats
                  </div>
                </div>
              </div>

              {/* Target 3: Plastic Bag */}
              <div
                onClick={() => setSelectedTrackId('TRACK-1040')}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 shadow-xs ${
                  selectedTrackId === 'TRACK-1040'
                    ? 'border-sky-500 bg-[#EBF3F9]'
                    : 'border-sky-900/10 bg-[#FFFFFF] hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#0A1C30]">TRACK-1040</span>
                  <RiskBadge score={56} level="MEDIUM" size="sm" />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-semibold text-[#0A1C30]">Plastic Packaging Membrane</div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    3D Vol: 0.22 m³ • Depth: -0.15 to -0.85m
                  </div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    Conf: 91% • 70 Gaussian Splats
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2D Stream View Mode */}
      {viewMode === '2D_STREAM' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Video Player & HUD (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-sky-900/20 bg-[#051322] shadow-sm group">
              {/* Background Simulated Video Stream */}
              <img
                src={
                  infraredMode
                    ? 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1400&auto=format&fit=crop&q=80'
                    : 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1400&auto=format&fit=crop&q=80'
                }
                alt="Marine Stream"
                className={`w-full h-full object-cover transition-all duration-300 ${
                  infraredMode ? 'grayscale invert brightness-125 contrast-150' : 'opacity-90'
                }`}
                style={{
                  transform: `scale(${zoomLevel}) translate(${panOffset.x / 10}px, ${panOffset.y / 10}px)`,
                }}
              />

              {/* Canvas Overlay for AI Bounding Boxes */}
              <canvas
                ref={canvasRef}
                width={1280}
                height={720}
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
              />

              {/* Top HUD Telemetry Overlay */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sky-950/85 backdrop-blur-md border border-sky-400/20 text-xs font-mono text-white">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="font-bold text-white">{activeCamera?.name || 'Coastal PTZ Camera 01'}</span>
                  <span className="text-white/40">|</span>
                  <span>{fps.toFixed(1)} FPS</span>
                  <span className="text-white/40">|</span>
                  <span className="text-emerald-400 font-semibold">YOLOv1.4 (14.2ms)</span>
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sky-950/85 backdrop-blur-md border border-sky-400/20 text-xs font-mono text-sky-100">
                  <span>GPS: 18.9452° N, 72.8210° E</span>
                  <span className="text-white/40">|</span>
                  <span>FOV: 84°</span>
                  <span className="text-white/40">|</span>
                  <span>ZOOM: {zoomLevel.toFixed(1)}x</span>
                </div>
              </div>

              {/* Bottom HUD Bar & Controls */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-20">
                <div className="flex items-center gap-2 p-1.5 rounded-xl bg-sky-950/85 backdrop-blur-md border border-sky-400/20">
                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                    title={isPaused ? 'Resume Stream' : 'Pause Stream'}
                  >
                    {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
                  </button>

                  <div className="h-4 w-px bg-white/20" />

                  <button
                    onClick={() => setAiOverlayActive(!aiOverlayActive)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                      aiOverlayActive ? 'bg-sky-500 text-white font-bold' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>AI Bounding: {aiOverlayActive ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => setTrackingLinesActive(!trackingLinesActive)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                      trackingLinesActive ? 'bg-sky-500 text-white font-bold' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Vectors: {trackingLinesActive ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => setInfraredMode(!infraredMode)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors ${
                      infraredMode ? 'bg-amber-400 text-black font-bold' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Thermal EO/IR: {infraredMode ? 'ON' : 'OFF'}</span>
                  </button>
                </div>

                {/* PTZ Zoom Buttons */}
                <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-sky-950/85 backdrop-blur-md border border-sky-400/20">
                  <button
                    onClick={() => setZoomLevel((z) => Math.min(3.0, +(z + 0.2).toFixed(1)))}
                    className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setZoomLevel((z) => Math.max(1.0, +(z - 0.2).toFixed(1)))}
                    className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleResetPTZ}
                    className="px-2 py-1 text-[10px] font-mono text-sky-200 hover:text-white hover:bg-white/10 rounded transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* PTZ Pan/Tilt Simulator Controls */}
            <div className="p-4 rounded-xl border border-sky-900/15 bg-[#FFFFFF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs shadow-xs">
              <div className="space-y-1">
                <span className="font-bold text-[#0A1C30] flex items-center gap-1.5 uppercase font-mono text-[11px] tracking-wider">
                  <Sliders className="w-3.5 h-3.5 text-[#0284C7]" />
                  PTZ Actuator Simulation Controls
                </span>
                <p className="text-[11px] text-[#567394]">
                  Simulated servo pan, tilt, and optical zoom interface (Marine Vision PTZ protocol)
                </p>
              </div>

              {/* Directional Pad */}
              <div className="flex items-center gap-2">
                <div className="grid grid-cols-3 gap-1 w-24">
                  <div />
                  <button
                    onClick={() => handlePan(0, 20)}
                    className="p-1.5 bg-[#EBF3F9] hover:bg-[#DEECF6] rounded text-[#0A1C30] text-center font-mono text-xs border border-sky-900/15"
                  >
                    ▲
                  </button>
                  <div />
                  <button
                    onClick={() => handlePan(20, 0)}
                    className="p-1.5 bg-[#EBF3F9] hover:bg-[#DEECF6] rounded text-[#0A1C30] text-center font-mono text-xs border border-sky-900/15"
                  >
                    ◀
                  </button>
                  <button
                    onClick={handleResetPTZ}
                    className="p-1 bg-[#0A2540] hover:bg-[#0c3156] rounded text-white text-center font-mono text-[10px]"
                  >
                    ●
                  </button>
                  <button
                    onClick={() => handlePan(-20, 0)}
                    className="p-1.5 bg-[#EBF3F9] hover:bg-[#DEECF6] rounded text-[#0A1C30] text-center font-mono text-xs border border-sky-900/15"
                  >
                    ▶
                  </button>
                  <div />
                  <button
                    onClick={() => handlePan(0, -20)}
                    className="p-1.5 bg-[#EBF3F9] hover:bg-[#DEECF6] rounded text-[#0A1C30] text-center font-mono text-xs border border-sky-900/15"
                  >
                    ▼
                  </button>
                  <div />
                </div>
              </div>
            </div>
          </div>

          {/* Optical Target Queue */}
          <div className="space-y-3 flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-[#0284C7]" />
                <h2 className="text-xs font-bold font-mono text-[#0A1C30] uppercase tracking-wider">
                  Optical Target Queue
                </h2>
              </div>
              <span className="text-xs font-mono text-[#567394]">3 Active</span>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto">
              {/* Target 1: Fishing Net [TRACK #1042] */}
              <div className="p-3.5 rounded-xl border border-rose-300 bg-[#FFFFFF] shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-rose-700">TRACK #1042</span>
                  <RiskBadge score={89} level="CRITICAL" size="sm" />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-[#0A1C30]">Derelict Fishing Net</div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    Conf: <strong className="text-rose-700">89%</strong> • Size: 2.8m • Spd: 2.3 km/h (NE)
                  </div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    Range: 420m • Zone 4 Fairway
                  </div>
                </div>
                <div className="pt-2 border-t border-sky-900/10 flex items-center justify-between">
                  <button
                    onClick={() => runDemoScenarioStep(4)}
                    className="px-2 py-1 rounded bg-[#EBF3F9] hover:bg-[#DEECF6] border border-sky-900/15 text-[#0A1C30] text-[11px] font-mono"
                  >
                    Explain Risk (89)
                  </button>
                  <button
                    onClick={() => runDemoScenarioStep(8)}
                    className="px-2.5 py-1 rounded bg-[#0A2540] hover:bg-[#0c3156] text-white font-semibold text-[11px] shadow-xs"
                  >
                    Dispatch CM-204
                  </button>
                </div>
              </div>

              {/* Target 2: Plastic Bottle */}
              <div className="p-3.5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#0A1C30]">TRACK-1028</span>
                  <RiskBadge score={42} level="MEDIUM" size="sm" />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-semibold text-[#0A1C30]">Plastic Bottle</div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    Conf: <strong className="text-[#0A1C30]">94%</strong> • Size: 0.35m • Range: 42m
                  </div>
                </div>
              </div>

              {/* Target 3: Plastic Bag */}
              <div className="p-3.5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#0A1C30]">TRACK-1040</span>
                  <RiskBadge score={56} level="MEDIUM" size="sm" />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-semibold text-[#0A1C30]">Plastic Bag</div>
                  <div className="text-[#567394] font-mono text-[11px]">
                    Conf: <strong className="text-[#0A1C30]">91%</strong> • Size: 0.55m • Range: 55m
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dual Split Fusion Mode (2D Stream + 3D GS Synchronized) */}
      {viewMode === 'DUAL_FUSION' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: 2D Video Stream with HUD */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[#0A1C30] flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-[#0284C7]" />
                  Channel A: 2D Optical Stream (YOLOv1.4)
                </span>
                <span className="text-emerald-700 font-bold">29.8 FPS</span>
              </div>
              <div className="relative aspect-video rounded-xl overflow-hidden border border-sky-900/20 bg-[#051322] shadow-xs">
                <img
                  src={
                    infraredMode
                      ? 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1400&auto=format&fit=crop&q=80'
                      : 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1400&auto=format&fit=crop&q=80'
                  }
                  alt="Marine Stream"
                  className="w-full h-full object-cover opacity-90"
                />
                <canvas
                  ref={canvasRef}
                  width={1280}
                  height={720}
                  className="absolute inset-0 w-full h-full pointer-events-none z-10"
                />
              </div>
            </div>

            {/* Right: 3D Gaussian Splatting Scene */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[#0A1C30] flex items-center gap-1.5">
                  <Box className="w-3.5 h-3.5 text-[#0284C7]" />
                  Channel B: 3D Gaussian Splatting Volumetric Reconstruction
                </span>
                <span className="text-sky-700 font-bold">1.48M Splats (60 FPS)</span>
              </div>
              <GaussianSplattingViewer activeTrackId={selectedTrackId} isCompact={true} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
