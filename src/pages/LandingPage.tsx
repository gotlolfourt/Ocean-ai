import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { CinematicOceanExperience } from '../components/3d/CinematicOceanExperience';
import { RiskBadge } from '../components/common/RiskBadge';

export const LandingPage: React.FC = () => {
  const { navigate, runDemoScenarioStep, resetDemoBaseline, addToast } = useApp();
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);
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

  // The 12 Mission-Critical Operating Sections (Typography-Driven, No Icon Clutter)
  const systemModules = [
    {
      index: '01',
      title: 'Command Center',
      path: '/dashboard',
      badge: 'REAL-TIME',
      badgeStyle: 'text-sky-300 bg-sky-950/80 border-sky-500/30',
      tagline: 'Multi-Sector Maritime Mission Orchestration',
      description:
        'Holistic situational command aggregating sensor health, active drift vectors, urgent threat queues, and cross-sector dispatch readiness.',
      telemetry: 'LAT 18.9220° N • LON 72.8347° E • LATENCY 14ms',
    },
    {
      index: '02',
      title: 'Live Monitoring',
      path: '/monitoring',
      badge: 'LIVE',
      badgeStyle: 'text-emerald-300 bg-emerald-950/80 border-emerald-500/40 font-bold',
      tagline: 'Multi-Sensor Optical & 3D Volumetric Radiance Feeds',
      description:
        'Synchronized 4K PTZ optical streams, long-wave thermal infrared (EO/IR), and interactive 3D Gaussian Splatting point-cloud radiance fields.',
      telemetry: '14/15 SENSORS STREAMING • 60 FPS • RTK-GPS SYNC',
    },
    {
      index: '03',
      title: 'Debris Detections',
      path: '/detections',
      badge: '1284',
      badgeStyle: 'text-sky-300 bg-sky-950/80 border-sky-500/30',
      tagline: 'Spatial Neural Bounding & Real-Time Classification',
      description:
        'Autonomous edge neural inference tracking ghost fishing gear, microplastic slicks, drums, and navigation obstacles with sub-50ms latency.',
      telemetry: 'YOLOv1.4 ENGINE • 94.2% mAP • 0–100 RISK INDEX',
    },
    {
      index: '04',
      title: 'Pollution Hotspots',
      path: '/hotspots',
      badge: '14',
      badgeStyle: 'text-amber-300 bg-amber-950/80 border-amber-500/40',
      tagline: 'Hydrodynamic Accumulation & Drift Trajectories',
      description:
        'Automated spatial clustering identifying critical gyres, estuarine runoff funnels, and coastal accumulation sinks across 18 monitored sectors.',
      telemetry: 'DBSCAN DENSITY ANALYSIS • 6H DRIFT PREDICTION',
    },
    {
      index: '05',
      title: 'Environmental AI',
      path: '/analytics',
      badge: 'INSIGHTS',
      badgeStyle: 'text-teal-300 bg-teal-950/80 border-teal-500/30',
      tagline: 'Ecological Vulnerability & Subsurface Sag Models',
      description:
        'Predictive marine biology impact scoring, coral sanctuary boundary protection, and seasonal debris influx modeling.',
      telemetry: 'CORAL BUFFER: 500M • SWELL INGESTION: 0.8M',
    },
    {
      index: '06',
      title: 'Cleanup Missions',
      path: '/cleanup',
      badge: '2',
      badgeStyle: 'text-sky-300 bg-sky-950/80 border-sky-500/30',
      tagline: 'Interception Routing & Photographic Evidence Logging',
      description:
        'Closed-loop mission coordination from priority dispatch and GPS waypoint generation to before/after photographic audit logging.',
      telemetry: '2 ACTIVE MISSIONS • 1,420 KG PLANNED REMOVAL',
    },
    {
      index: '07',
      title: 'Data & UAV Ingestion',
      path: '/data',
      badge: 'MULTI-STREAM',
      badgeStyle: 'text-sky-300 bg-sky-950/80 border-sky-500/30',
      tagline: 'Raw Aerial Video, GeoTIFF Orthomosaics & Batch Uploads',
      description:
        'High-throughput normalization of drone flight logs, satellite SAR imagery, and multi-spectral geotagged survey captures.',
      telemetry: 'GEO-REFERENCED MOSAIC • EXIF METADATA EXTRACTION',
    },
    {
      index: '08',
      title: 'Sensors & Fleet',
      path: '/devices',
      badge: '14/15',
      badgeStyle: 'text-emerald-300 bg-emerald-950/80 border-emerald-500/40 font-bold',
      tagline: 'Autonomous Buoy Network & Interceptor Catamarans',
      description:
        'Comprehensive telemetry management for solar buoy nodes, acoustic Doppler current profilers (ADCP), and recovery vessels.',
      telemetry: '93.3% OPERATIONAL UPTIME • SOLAR 98% BATTERY',
    },
    {
      index: '09',
      title: 'AI Model Registry',
      path: '/ai-models',
      badge: 'v1.4-EDGE',
      badgeStyle: 'text-sky-300 bg-sky-950/80 border-sky-500/30',
      tagline: 'Neural Weights, Precision Benchmarks & Firmware Deployment',
      description:
        'Edge model versioning, class-specific confidence thresholds, false-positive suppression gates, and over-the-air TPU weight flashes.',
      telemetry: 'PRECISION 94.2% • RECALL 91.8% • ON-DEVICE TPU',
    },
    {
      index: '10',
      title: 'Reports & Export',
      path: '/reports',
      badge: 'AUDIT',
      badgeStyle: 'text-teal-300 bg-teal-950/80 border-teal-500/30',
      tagline: 'Certified Regulatory PDF & Geospatial GeoJSON Digests',
      description:
        'One-click compliance reporting for maritime authorities, environmental protection agencies, and port harbor masters.',
      telemetry: 'ISO-COMPLIANT EVIDENCE • SHA-256 DIGESTS',
    },
    {
      index: '11',
      title: 'Admin Governance',
      path: '/admin',
      badge: 'ADMIN',
      badgeStyle: 'text-rose-300 bg-rose-950/80 border-rose-500/40 font-bold',
      tagline: 'Role-Based Access, Audit Logs & Sanctuary Boundaries',
      description:
        'Enterprise security controls, immutable audit trails, restricted zone geofences, and role permission policies.',
      telemetry: 'RBAC ENFORCED • 100% IMMUTABLE AUDIT TRAIL',
    },
    {
      index: '12',
      title: 'System Settings',
      path: '/settings',
      badge: 'CONFIG',
      badgeStyle: 'text-sky-300 bg-sky-950/80 border-sky-500/30',
      tagline: 'API Gateway, Webhook Relays & Maritime Clock Sync',
      description:
        'Real-time WebSocket endpoint configurations, external VHF radio relay webhooks, and local/UTC maritime time synchronizers.',
      telemetry: 'NTP STRATUM-1 SYNC • ZERO DOWNTIME RELAY',
    },
  ];

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen bg-[#040D1A] text-white selection:bg-sky-500 selection:text-sky-950 font-sans overflow-x-hidden"
    >
      {/* 3D WebGL Background Canvas Layer (Fixed behind scroll narrative) */}
      <div className="fixed inset-0 z-0 pointer-events-auto">
        <CinematicOceanExperience scrollProgress={scrollProgress} />
        {/* Subtle cinematic vignette gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#040D1A]/85 via-transparent to-[#040D1A]/95 pointer-events-none" />
      </div>

      {/* Top Architectural Navigation Bar */}
      <header className="sticky top-0 z-40 w-full px-4 sm:px-8 py-3.5 backdrop-blur-xl bg-[#040D1A]/80 border-b border-sky-500/15">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="px-2 py-1 rounded bg-[#0A2540] border border-sky-400/30 text-sky-300 font-mono text-xs font-bold tracking-widest">
              OG // 01
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-white font-mono uppercase">
                  OceanGuard AI
                </span>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
                  TELEMETRY ONLINE
                </span>
              </div>
              <p className="text-[10px] text-sky-300/50 font-mono hidden sm:block">
                Autonomous Marine Environmental Defense Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="px-3.5 py-1.5 rounded text-xs font-mono text-sky-200/80 hover:text-white hover:bg-white/5 transition-colors border border-transparent hover:border-sky-500/20"
            >
              OPERATOR ACCESS
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 rounded bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-mono font-bold tracking-wider transition-all shadow-[0_0_20px_rgba(2,132,199,0.35)] border border-sky-400/40 uppercase"
            >
              LAUNCH CONSOLE →
            </button>
          </div>
        </div>
      </header>

      {/* Narrative Scroll Sections */}
      <div className="relative z-10 space-y-36 sm:space-y-48 py-16">
        {/* SECTION 01: Hero Headline with High-Contrast Typography */}
        <section className="min-h-[82vh] flex flex-col justify-center items-center px-4 max-w-5xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0A1C30]/90 backdrop-blur-md border border-sky-400/30 text-sky-200 text-xs font-mono shadow-[0_0_25px_rgba(56,189,248,0.15)]"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="tracking-wide">AUTONOMOUS MARINE SITUATIONAL INTELLIGENCE</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="space-y-5"
          >
            <h1 className="text-4xl sm:text-7xl font-extrabold tracking-tight text-white font-sans max-w-4xl mx-auto leading-[1.06]">
              Autonomous Defense for the{' '}
              <span className="text-sky-300 font-serif italic font-normal">
                Global Ocean Frontier
              </span>
            </h1>
            <p className="text-sm sm:text-lg font-normal text-sky-100/70 max-w-2xl mx-auto leading-relaxed">
              Continuous multi-spectral debris extraction, hydrodynamic risk trajectories, and deterministic autonomous cleanup mission orchestration.
            </p>
          </motion.div>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-mono font-bold text-xs tracking-wider transition-all shadow-[0_0_30px_rgba(2,132,199,0.4)] border border-sky-400/40 uppercase"
            >
              Open Command Center
            </button>

            <button
              onClick={handleSimulateCriticalEvent}
              className="px-5 py-3 rounded-lg bg-[#0A1C30]/90 hover:bg-[#0c2a4a] text-rose-300 border border-rose-500/30 font-mono font-semibold text-xs tracking-wider backdrop-blur-md transition-all shadow-lg uppercase"
            >
              Simulate Incident #1042
            </button>
          </motion.div>

          {/* Scroll Down Cue */}
          <div className="pt-10 flex flex-col items-center gap-1.5 text-xs font-mono text-sky-400/60 tracking-widest uppercase">
            <span>EXPLORE OPERATING MATRIX</span>
            <span className="text-sky-400 text-sm">↓</span>
          </div>
        </section>

        {/* SECTION 02: The 12 Mission-Critical Operating Sections (Core Interactive Matrix) */}
        <section className="max-w-7xl mx-auto px-4 space-y-12">
          <div className="border-b border-sky-500/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[11px] font-mono tracking-widest text-sky-400 uppercase font-semibold">
                SYSTEM ARCHITECTURE // SECTORS 01 – 12
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-sans">
                Command Matrix & Operating Suite
              </h2>
            </div>
            <p className="text-xs font-mono text-sky-300/60 max-w-md">
              Direct access into real-time monitoring streams, neural classification pipelines, and physical vessel dispatch.
            </p>
          </div>

          {/* 12-Module Precision Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {systemModules.map((mod, idx) => {
              const isSelected = activeModuleIndex === idx;
              return (
                <div
                  key={mod.index}
                  onMouseEnter={() => setActiveModuleIndex(idx)}
                  onClick={() => navigate(mod.path)}
                  className={`relative p-5 rounded-xl border transition-all cursor-pointer group flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? 'bg-[#0A2540]/90 border-sky-400 shadow-[0_0_30px_rgba(2,132,199,0.3)]'
                      : 'bg-[#051528]/80 border-sky-500/20 hover:border-sky-400/50 hover:bg-[#071c35]'
                  }`}
                >
                  {/* Top Header: Index & Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-sky-400">
                        {mod.index}
                      </span>
                      <h3 className="text-base font-bold font-mono tracking-tight text-white group-hover:text-sky-200 transition-colors">
                        {mod.title}
                      </h3>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border ${mod.badgeStyle}`}
                    >
                      {mod.badge}
                    </span>
                  </div>

                  {/* Body: Tagline & Description */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-sky-300/90 font-mono">
                      {mod.tagline}
                    </div>
                    <p className="text-xs text-sky-100/60 leading-relaxed font-sans">
                      {mod.description}
                    </p>
                  </div>

                  {/* Bottom Telemetry Footer */}
                  <div className="pt-3 border-t border-sky-500/15 flex items-center justify-between text-[10px] font-mono text-sky-400/70">
                    <span className="truncate">{mod.telemetry}</span>
                    <span className="text-sky-300 font-bold ml-2 shrink-0 group-hover:translate-x-1 transition-transform">
                      ENTER →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 03: Subsurface Threat Dossier (Target Track #1042) */}
        <section className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono font-bold">
                CRITICAL HAZARD PROFILING
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight font-sans">
                Deterministic Hydrodynamic Risk Scoring
              </h2>
              <p className="text-sm text-sky-100/70 leading-relaxed">
                Marine waste dynamics are modeled continuously. Ocean currents, tidal gradients, and wind friction vectors accelerate debris accumulation in acute biological sanctuaries. OceanGuard calculates explainable 0–100 risk indexes in real-time.
              </p>

              <div className="space-y-2.5 pt-2">
                {[
                  {
                    title: 'Derelict Ghost Fishing Gear',
                    reason: 'Entangles marine life and reefs, drifting at 0.64 m/s toward coral sanctuaries.',
                    score: '+40 PTS',
                  },
                  {
                    title: 'Fairway Navigation Hazard',
                    reason: 'High density clustering within active commercial vessel shipping lanes.',
                    score: '+25 PTS',
                  },
                  {
                    title: 'Subsurface Volumetric Sag',
                    reason: 'Multi-meter depth expansion entraining microplastics into benthic ecosystems.',
                    score: '+24 PTS',
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#0A1C30]/80 border border-sky-500/20 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-white font-mono">{item.title}</div>
                      <div className="text-[11px] text-sky-200/60 font-sans">{item.reason}</div>
                    </div>
                    <span className="font-mono text-xs font-bold text-rose-400 bg-rose-950/70 px-2.5 py-1 rounded border border-rose-500/30 shrink-0">
                      {item.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Target 1042 Telemetry Card */}
            <div className="p-6 rounded-2xl bg-[#051528]/90 backdrop-blur-xl border border-sky-400/30 shadow-[0_0_40px_rgba(2,132,199,0.25)] space-y-5">
              <div className="flex items-center justify-between border-b border-sky-500/20 pb-4">
                <div>
                  <div className="text-[10px] font-mono text-rose-400 font-bold tracking-widest">
                    ACTIVE THREAT VECTOR
                  </div>
                  <h3 className="text-base font-bold font-mono text-white">
                    TARGET TRACK #1042
                  </h3>
                </div>
                <RiskBadge score={89} level="CRITICAL" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-lg bg-[#0A1C30]/70 border border-sky-500/15">
                  <span className="text-[10px] text-sky-300/60 block font-semibold">CLASSIFICATION</span>
                  <span className="text-sm font-bold text-white">Ghost Fishing Net</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0A1C30]/70 border border-sky-500/15">
                  <span className="text-[10px] text-sky-300/60 block font-semibold">ESTIMATED MASS</span>
                  <span className="text-sm font-bold text-white">142.5 kg</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0A1C30]/70 border border-sky-500/15">
                  <span className="text-[10px] text-sky-300/60 block font-semibold">DRIFT BEARING</span>
                  <span className="text-sm font-bold text-rose-400">048° True @ 0.64 m/s</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0A1C30]/70 border border-sky-500/15">
                  <span className="text-[10px] text-sky-300/60 block font-semibold">PROXIMITY THREAT</span>
                  <span className="text-sm font-bold text-amber-300">420m to Coral Reserve</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/detections/det-1042')}
                className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-mono font-bold text-xs tracking-wider transition-all shadow-[0_0_20px_rgba(225,29,72,0.35)] uppercase"
              >
                Inspect Target Dossier →
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 04: Mission Launch CTA */}
        <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <div className="p-8 sm:p-12 rounded-2xl bg-gradient-to-b from-[#0A2540]/90 to-[#051528]/95 backdrop-blur-2xl border border-sky-400/30 shadow-[0_0_60px_rgba(2,132,199,0.35)] space-y-6">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
              Enter Operations Console
            </h2>
            <p className="text-xs sm:text-base text-sky-100/70 max-w-xl mx-auto leading-relaxed font-sans">
              Connect to 18 monitored maritime sectors, live RTK-GPS sensor buoys, and autonomous recovery fleets.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-8 py-3.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-mono font-bold text-xs tracking-wider transition-all shadow-[0_0_30px_rgba(2,132,199,0.5)] border border-sky-400/40 uppercase"
              >
                Launch Command Hub →
              </button>
            </div>
          </div>
        </section>

        {/* Minimal Architectural Footer */}
        <footer className="py-12 px-4 border-t border-sky-500/15 backdrop-blur-xl bg-[#040D1A]/80 text-xs font-mono text-sky-300/60">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="text-white font-bold tracking-tight uppercase">OceanGuard AI</span>
              <span>— Autonomous Marine Environmental Defense Platform</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => resetDemoBaseline()}
                className="text-rose-300 hover:text-rose-200 transition-colors uppercase font-bold"
              >
                RESET DEMO SANDBOX
              </button>
              <div className="h-3 w-px bg-white/20" />
              <span>18 SECTORS ONLINE</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
