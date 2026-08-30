import React, { useState, useEffect, useRef } from 'react';
import {
  Waves,
  ShieldAlert,
  Radar,
  LifeBuoy,
  BarChart3,
  Video,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Anchor,
  Compass,
  Cpu,
  Flame,
  Zap,
  Box,
  Eye,
  Activity,
  Layers,
  Sliders,
  ChevronDown,
  Play,
  RotateCcw,
  Maximize2,
  Terminal,
} from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useApp } from '../context/AppContext';
import { CinematicOceanExperience } from '../components/3d/CinematicOceanExperience';
import { RiskBadge } from '../components/common/RiskBadge';

export const LandingPage: React.FC = () => {
  const { navigate, runDemoScenarioStep, resetDemoBaseline, addToast } = useApp();
  const [activePipelineStep, setActivePipelineStep] = useState<number>(3); // Default to Step 4 (Risk Score)
  const [activeHardwareTab, setActiveHardwareTab] = useState<'LIDAR' | 'OPTICAL' | 'HYDRO' | 'EDGE_YOLO'>('LIDAR');
  const [activeSectorMetric, setActiveSectorMetric] = useState<string>('SECTOR_A');
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Track page scroll progress for 3D camera interpolation
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(1, Math.max(0, window.scrollY / totalHeight));
        setScrollProgress(progress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSimulateCriticalEvent = () => {
    runDemoScenarioStep(3); // Step 3: Trigger critical net hazard
    addToast({
      title: 'Incident Simulation Triggered',
      message: 'Simulated Derelict Ghost Net #1042 broadcast to live command console.',
      type: 'CRITICAL',
    });
    navigate('/monitoring');
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen bg-[#040D1A] text-white selection:bg-sky-500 selection:text-sky-950 font-sans overflow-x-hidden"
    >
      {/* 3D WebGL Background Canvas Layer (Fixed behind scroll narrative) */}
      <div className="fixed inset-0 z-0 pointer-events-auto">
        <CinematicOceanExperience scrollProgress={scrollProgress} />
        {/* Subtle cinematic vignette gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#040D1A]/80 via-transparent to-[#040D1A]/90 pointer-events-none" />
      </div>

      {/* Top Floating Glassmorphism Navigation Bar */}
      <header className="sticky top-0 z-40 w-full px-4 sm:px-8 py-3.5 backdrop-blur-xl bg-[#040D1A]/70 border-b border-sky-500/15">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="p-2 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0A2540] border border-sky-400/30 text-white shadow-[0_0_15px_rgba(2,132,199,0.4)]">
              <Waves className="w-4 h-4 text-sky-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight text-white font-mono">
                  OceanGuard AI
                </span>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  LIVE TELEMETRY
                </span>
              </div>
              <p className="text-[10px] text-sky-300/60 font-mono hidden sm:block">
                Autonomous Marine Environmental Defense Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/login')}
              className="px-3.5 py-1.5 rounded-lg text-xs font-mono text-sky-200 hover:text-white hover:bg-white/10 transition-colors"
            >
              Operator Login
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-xs font-semibold font-mono tracking-tight transition-all shadow-[0_0_20px_rgba(2,132,199,0.35)] border border-sky-400/30"
            >
              <span>Command Console</span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-200" />
            </button>
          </div>
        </div>
      </header>

      {/* Narrative Scroll Sections */}
      <div className="relative z-10 space-y-36 sm:space-y-48 py-16">
        {/* SECTION 01: Cinematic Hero */}
        <section className="min-h-[85vh] flex flex-col justify-center items-center px-4 max-w-5xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0A1C30]/80 backdrop-blur-md border border-sky-400/30 text-sky-200 text-xs font-mono shadow-[0_0_25px_rgba(56,189,248,0.2)]"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>AUTONOMOUS COASTAL DEFENSE & SENSOR FUSION</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-4"
          >
            <h1 className="text-4xl sm:text-7xl font-extrabold tracking-tight text-white font-sans max-w-4xl mx-auto leading-[1.08]">
              Autonomous Eyes on the{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-sky-300 via-cyan-200 to-teal-300">
                Ocean Frontier
              </span>
            </h1>
            <p className="text-base sm:text-xl font-normal text-sky-100/70 max-w-2xl mx-auto leading-relaxed">
              Real-time multi-spectral debris extraction, hydrodynamic risk trajectories, and autonomous cleanup mission coordination.
            </p>
          </motion.div>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-3 pt-4"
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:brightness-110 text-white font-semibold text-xs font-mono tracking-tight transition-all shadow-[0_0_30px_rgba(2,132,199,0.45)] border border-sky-400/40"
            >
              <span>Launch Operations Dashboard</span>
              <ArrowRight className="w-4 h-4 text-sky-200" />
            </button>

            <button
              onClick={handleSimulateCriticalEvent}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1C30]/80 hover:bg-[#0c2a4a] text-sky-200 border border-sky-400/25 font-semibold text-xs font-mono tracking-tight backdrop-blur-md transition-all shadow-lg"
            >
              <Video className="w-4 h-4 text-rose-400" />
              <span>Simulate Incident #1042</span>
            </button>
          </motion.div>

          {/* Scroll Hint */}
          <div className="pt-12 flex flex-col items-center gap-2 text-xs font-mono text-sky-300/50">
            <span>SCROLL TO DIVE BELOW THE WATERLINE</span>
            <ChevronDown className="w-4 h-4 text-sky-400 animate-bounce" />
          </div>
        </section>

        {/* SECTION 02: The Hydrodynamic Threat (Subsurface Debris Ingestion) */}
        <section className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>CRITICAL HAZARD PROFILING</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                Deterministic Hydrodynamic Risk Scoring
              </h2>
              <p className="text-sm sm:text-base text-sky-100/70 leading-relaxed">
                Marine waste does not sit still. Ocean currents, tidal cycles, and wind vectors accelerate debris accumulation in acute biological sanctuaries. OceanGuard calculates deterministic 0–100 risk indexes in real-time.
              </p>

              <div className="space-y-3 pt-2">
                {[
                  {
                    title: 'Derelict Fishing Gear (Ghost Nets)',
                    reason: 'Entangles marine life and reefs, drifting at 0.64 m/s toward coral sanctuaries.',
                    score: '+40 PTS',
                  },
                  {
                    title: 'Fairway Navigation Hazard',
                    reason: 'High density clustering within active commercial vessel shipping lanes.',
                    score: '+25 PTS',
                  },
                  {
                    title: 'Subsurface 3D Volumetric Sag',
                    reason: 'Multi-meter depth expansion entraining microplastics into benthic ecosystems.',
                    score: '+24 PTS',
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[#0A1C30]/75 backdrop-blur-md border border-sky-400/20 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-white font-mono">{item.title}</div>
                      <div className="text-[11px] text-sky-200/60 font-sans">{item.reason}</div>
                    </div>
                    <span className="font-mono text-xs font-bold text-rose-400 bg-rose-950/60 px-2.5 py-1 rounded border border-rose-500/30 shrink-0">
                      {item.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Target 1042 Live Glass Diagnostics Card */}
            <div className="p-6 rounded-2xl bg-[#051528]/85 backdrop-blur-xl border border-sky-400/30 shadow-[0_0_40px_rgba(2,132,199,0.25)] space-y-5">
              <div className="flex items-center justify-between border-b border-sky-500/20 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
                  <h3 className="text-sm font-bold font-mono text-white">
                    LIVE TARGET: TRACK #1042
                  </h3>
                </div>
                <RiskBadge score={89} level="CRITICAL" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-[#0A1C30]/60 border border-sky-400/15">
                  <span className="text-[10px] text-sky-300/60 block font-semibold">CLASSIFICATION</span>
                  <span className="text-sm font-bold text-white">Ghost Fishing Net</span>
                </div>
                <div className="p-3 rounded-xl bg-[#0A1C30]/60 border border-sky-400/15">
                  <span className="text-[10px] text-sky-300/60 block font-semibold">ESTIMATED MASS</span>
                  <span className="text-sm font-bold text-white">142.5 kg</span>
                </div>
                <div className="p-3 rounded-xl bg-[#0A1C30]/60 border border-sky-400/15">
                  <span className="text-[10px] text-sky-300/60 block font-semibold">DRIFT BEARING</span>
                  <span className="text-sm font-bold text-rose-400">048° True @ 0.64 m/s</span>
                </div>
                <div className="p-3 rounded-xl bg-[#0A1C30]/60 border border-sky-400/15">
                  <span className="text-[10px] text-sky-300/60 block font-semibold">PROXIMITY THREAT</span>
                  <span className="text-sm font-bold text-amber-300">420m to Coral Reserve</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/detections/det-1042')}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-600 text-white font-mono font-bold text-xs transition-all shadow-[0_0_20px_rgba(225,29,72,0.35)] flex items-center justify-center gap-2"
              >
                <span>Inspect Target Telemetry Dossier</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 03: The Autonomous Sentinel (Hardware & Edge AI Architecture) */}
        <section className="max-w-6xl mx-auto px-4 space-y-12">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-mono">
              <Cpu className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>EDGE AI & SENSOR ANATOMY</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Autonomous Sentinel Hardware Pod
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/70">
              Solar-powered, multi-spectral sensor buoys and UAV camera nodes executing local YOLOv1.4 neural inference at the maritime edge.
            </p>
          </div>

          {/* Interactive Hardware Tabs */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {[
              {
                id: 'LIDAR',
                title: '360° LiDAR Scanner',
                desc: '16-beam solid-state laser profiling surface geometry and wave topography up to 120m.',
                specs: '600k pts/sec • ±2cm accuracy',
                icon: <Radar className="w-4 h-4 text-sky-400" />,
              },
              {
                id: 'OPTICAL',
                title: '4K Multi-Spectral PTZ',
                desc: 'Dual RGB optical and Long-Wave Infrared (FLIR) sensors for day/night glare penetration.',
                specs: '30 FPS • 0.001 Lux Night Vision',
                icon: <Video className="w-4 h-4 text-cyan-400" />,
              },
              {
                id: 'HYDRO',
                title: 'Hydrodynamic Telemetry',
                desc: 'Subsurface acoustic Doppler profiler measuring current velocity, salinity, and water depth.',
                specs: '3-axis ADCP • RTK-GPS drift',
                icon: <Compass className="w-4 h-4 text-teal-400" />,
              },
              {
                id: 'EDGE_YOLO',
                title: 'Edge YOLOv1.4 Neural Engine',
                desc: 'On-device neural TPU performing sub-50ms object classification, tracking, and hazard filtering.',
                specs: '18.4 TFLOPS • 94.2% mAP',
                icon: <Cpu className="w-4 h-4 text-emerald-400" />,
              },
            ].map((tab) => (
              <div
                key={tab.id}
                onClick={() => setActiveHardwareTab(tab.id as any)}
                className={`p-5 rounded-2xl cursor-pointer transition-all border ${
                  activeHardwareTab === tab.id
                    ? 'bg-[#0A2540]/90 border-sky-400 shadow-[0_0_30px_rgba(2,132,199,0.35)] scale-[1.02]'
                    : 'bg-[#051528]/60 border-sky-400/15 hover:border-sky-400/40'
                } space-y-3`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-lg bg-sky-950/80 border border-sky-400/20">{tab.icon}</div>
                  <span className="text-[10px] font-mono text-sky-300 font-bold">{tab.specs}</span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white font-mono">{tab.title}</h3>
                  <p className="text-xs text-sky-100/60 leading-relaxed font-sans">{tab.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 04: The 7-Stage Closed-Loop Operational Pipeline */}
        <section className="max-w-6xl mx-auto px-4 space-y-10">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
              <Zap className="w-3.5 h-3.5" />
              <span>END-TO-END OPERATIONAL LIFECYCLE</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Deterministic 7-Stage Pipeline
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/70 max-w-2xl mx-auto">
              From automated sensor ingestion to verified physical removal, every gram of recovered marine waste is tracked and audited.
            </p>
          </div>

          {/* Pipeline Scrubber */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { step: 1, name: '01 CAPTURE', desc: '4K Optical & UAV Patrols', icon: <Video className="w-4 h-4 text-sky-400" /> },
              { step: 2, name: '02 AI DETECT', desc: 'YOLOv1.4 Neural Extraction', icon: <Cpu className="w-4 h-4 text-cyan-400" /> },
              { step: 3, name: '03 TRACK', desc: 'Drift Velocity & Trajectory', icon: <Compass className="w-4 h-4 text-teal-400" /> },
              { step: 4, name: '04 RISK SCORE', desc: '0-100 Deterministic Index', icon: <ShieldAlert className="w-4 h-4 text-rose-400" /> },
              { step: 5, name: '05 BROADCAST', desc: 'Maritime Operator Alarms', icon: <Zap className="w-4 h-4 text-amber-400" /> },
              { step: 6, name: '06 CLEANUP', desc: 'GPS Vessel Interception', icon: <LifeBuoy className="w-4 h-4 text-sky-400" /> },
              { step: 7, name: '07 VERIFY', desc: 'Photographic Audit & KPIs', icon: <BarChart3 className="w-4 h-4 text-emerald-400" /> },
            ].map((p) => (
              <button
                key={p.step}
                onClick={() => setActivePipelineStep(p.step)}
                className={`p-3.5 rounded-xl text-center flex flex-col items-center justify-between transition-all border ${
                  activePipelineStep === p.step
                    ? 'bg-[#0284C7]/30 border-sky-400 shadow-[0_0_20px_rgba(2,132,199,0.4)] scale-105'
                    : 'bg-[#0A1C30]/60 border-sky-400/15 hover:border-sky-400/40 text-sky-200/70'
                } space-y-2`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] font-mono font-bold">{p.name}</span>
                  {p.icon}
                </div>
                <div className="text-[10px] text-sky-100/60 font-mono leading-tight">{p.desc}</div>
              </button>
            ))}
          </div>

          {/* Active Step Deep-Dive Showcase Box */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#051528]/85 backdrop-blur-xl border border-sky-400/30 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-sky-500/20 text-sky-300 font-mono text-xs font-bold border border-sky-500/30">
                  STAGE {activePipelineStep} ACTIVE
                </span>
                <h3 className="text-lg sm:text-xl font-bold font-mono text-white">
                  {activePipelineStep === 1 && 'Optical & UAV Multi-Stream Ingestion'}
                  {activePipelineStep === 2 && 'Real-Time Multi-Object Neural Classification'}
                  {activePipelineStep === 3 && 'Hydrodynamic Vector & Drift Prediction'}
                  {activePipelineStep === 4 && 'Deterministic Environmental Risk Engine'}
                  {activePipelineStep === 5 && 'Automated Priority Alarms & VHF Relays'}
                  {activePipelineStep === 6 && 'Coordinated Autonomous Vessel Recovery'}
                  {activePipelineStep === 7 && 'Before/After Photographic Verification'}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-sky-100/70 leading-relaxed">
                {activePipelineStep === 1 && 'Ingests 60 FPS RTSP video streams across 4 monitored coastal sectors, correcting for solar glare, wave chop, and atmospheric haze.'}
                {activePipelineStep === 2 && 'Extracts bounding boxes, segmentation masks, and AI confidence ratings across 6 major marine debris classes.'}
                {activePipelineStep === 3 && 'Combines tidal models with RTK-GPS telemetry to project debris landfall impact within a 6-hour window.'}
                {activePipelineStep === 4 && 'Evaluates debris mass, navigation fairway collision probability, and coral proximity using Section 13 hazard formulas.'}
                {activePipelineStep === 5 && 'Transmits immediate push notifications and sonar acoustic buzzer alerts to station operators.'}
                {activePipelineStep === 6 && 'Generates optimized interception waypoints and dispatches recovery catamarans equipped with hydraulic boom nets.'}
                {activePipelineStep === 7 && 'Logs before, during, and after photographic proof with certified scale weights into immutable audit digests.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={() => navigate('/monitoring')}
                className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-mono font-bold text-xs transition-all shadow-[0_0_20px_rgba(2,132,199,0.4)]"
              >
                Open Live Sensor Stream →
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 05: Enterprise Command Suite (One-Click Module Navigator) */}
        <section className="max-w-6xl mx-auto px-4 space-y-10">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-mono">
              <Layers className="w-3.5 h-3.5" />
              <span>OPERATIONAL CONSOLE MODULES</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Complete Maritime Command Infrastructure
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'Sensor Fusion Intelligence',
                desc: 'Combines optical 4K streams, thermal infrared, AIS vessel telemetry, and coastal radar into a unified live situational map.',
                icon: <Radar className="w-5 h-5 text-sky-400" />,
                route: '/monitoring',
              },
              {
                title: 'Explainable Risk Engine',
                desc: 'Deterministic mathematical scoring based on debris volume, drift trajectory, cluster density, and marine habitat sensitivity.',
                icon: <ShieldAlert className="w-5 h-5 text-rose-400" />,
                route: '/detections',
              },
              {
                title: 'Hotspot Dynamics & Heatmaps',
                desc: 'Automated clustering identifying acute accumulation sinks and historical trend shifts across 18 monitored maritime sectors.',
                icon: <Flame className="w-5 h-5 text-amber-400" />,
                route: '/hotspots',
              },
              {
                title: 'Cleanup Workflow & Evidence',
                desc: 'Turn detections into scheduled missions, coordinate cleanup vessels, and log photographic before/after verification audits.',
                icon: <LifeBuoy className="w-5 h-5 text-sky-400" />,
                route: '/cleanup',
              },
              {
                title: 'Analytics & Trend Forecasting',
                desc: 'Comprehensive multi-spectral charts, drift distribution histograms, and environmental impact assessments.',
                icon: <BarChart3 className="w-5 h-5 text-teal-400" />,
                route: '/analytics',
              },
              {
                title: 'Executive PDF/CSV Reporting',
                desc: 'Generate compliance-ready PDF, CSV, and JSON audit digests with automated environmental impact calculations.',
                icon: <Activity className="w-5 h-5 text-emerald-400" />,
                route: '/reports',
              },
            ].map((cap, i) => (
              <div
                key={i}
                onClick={() => navigate(cap.route)}
                className="p-6 rounded-2xl bg-[#051528]/80 backdrop-blur-xl border border-sky-400/20 hover:border-sky-400/60 transition-all cursor-pointer group space-y-4 hover:shadow-[0_0_30px_rgba(2,132,199,0.3)] hover:-translate-y-1"
              >
                <div className="p-3 rounded-xl bg-sky-950/80 border border-sky-400/20 w-fit transition-colors group-hover:bg-[#0284C7]/20">
                  {cap.icon}
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-white font-mono group-hover:text-sky-300 transition-colors">
                    {cap.title}
                  </h3>
                  <p className="text-xs text-sky-100/60 leading-relaxed">{cap.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 06: Mission Launch Call to Action */}
        <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-[#0A2540]/90 to-[#051528]/95 backdrop-blur-2xl border border-sky-400/30 shadow-[0_0_60px_rgba(2,132,199,0.35)] space-y-6">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
              Ready to Secure Monitored Waters?
            </h2>
            <p className="text-xs sm:text-base text-sky-100/70 max-w-xl mx-auto leading-relaxed">
              Join coastal authorities, environmental fleets, and maritime researchers deploying autonomous AI protection today.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:brightness-110 text-white font-mono font-bold text-xs tracking-tight transition-all shadow-[0_0_30px_rgba(2,132,199,0.5)] border border-sky-400/40"
              >
                <span>Enter Operations Hub</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Cinematic Footer */}
        <footer className="py-12 px-4 border-t border-sky-500/15 backdrop-blur-xl bg-[#040D1A]/80 text-xs font-mono text-sky-300/60">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <Waves className="w-4 h-4 text-sky-400" />
              <span className="text-white font-bold">OceanGuard AI</span>
              <span>— Autonomous Marine Environmental Defense Platform</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => resetDemoBaseline()}
                className="flex items-center gap-1 text-rose-300 hover:text-rose-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Sandbox</span>
              </button>
              <div className="h-3 w-px bg-white/20" />
              <span>18 SECTORS ACTIVE</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
