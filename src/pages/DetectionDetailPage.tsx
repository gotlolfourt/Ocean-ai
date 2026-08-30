import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Radar,
  ShieldAlert,
  Compass,
  Anchor,
  Radio,
  Clock,
  CheckCircle2,
  XCircle,
  LifeBuoy,
  Bell,
  Sparkles,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { Detection } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { SensorFusionMap } from '../components/common/SensorFusionMap';

interface DetectionDetailPageProps {
  id?: string;
}

export const DetectionDetailPage: React.FC<DetectionDetailPageProps> = ({ id }) => {
  const { currentPath, navigate, addToast, refreshData } = useApp();
  const detectionId = id || currentPath.split('/').pop() || 'det-1042';

  const [detection, setDetection] = useState<Detection | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<boolean>(false);

  useEffect(() => {
    const loadDetection = async () => {
      setLoading(true);
      try {
        const data = await ApiService.getDetectionById(detectionId);
        setDetection(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadDetection();
  }, [detectionId]);

  const handleUpdateStatus = async (status: 'CONFIRMED' | 'TRACKING' | 'REJECTED' | 'RESOLVED') => {
    if (!detection) return;
    setUpdating(true);
    try {
      const updated = await ApiService.updateDetectionStatus(detection.id, status);
      setDetection(updated);
      addToast({
        title: `Status Updated`,
        message: `Detection ${detection.trackId || detection.id} marked as ${status}.`,
        type: status === 'REJECTED' ? 'WARNING' : 'SUCCESS',
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const handleCreateAlert = async () => {
    if (!detection) return;
    try {
      await ApiService.triggerStep1042(); // triggers alert & event
      addToast({
        title: `CRITICAL ALERT BROADCAST`,
        message: `Hazard warning issued for Track #${detection.trackId || detection.id} in ${detection.zoneName}`,
        type: 'CRITICAL',
      });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateMission = async () => {
    if (!detection) return;
    try {
      const mission = await ApiService.createCleanupMission({
        title: `Targeted Intercept: ${detection.className}`,
        zoneId: detection.zoneId,
        assignedTeam: 'Coastal Team A',
        priority: detection.riskLevel === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
        estimatedQuantityKg: detection.className === 'Fishing Net' ? 82 : 35,
        notes: `Direct response dispatch for Target ${detection.trackId || detection.id}`,
        detectionIds: [detection.id],
      });
      addToast({
        title: `Mission Created`,
        message: `Recovery mission ${mission.missionCode || mission.id} scheduled for Coastal Team A`,
        type: 'SUCCESS',
      });
      navigate(`/cleanup/${mission.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono text-xs">
        Loading target optical telemetry...
      </div>
    );
  }

  if (!detection) {
    return (
      <div className="p-8 text-center space-y-3">
        <div className="text-sm font-bold text-slate-300">Target Record Not Found</div>
        <button
          onClick={() => navigate('/detections')}
          className="text-xs text-cyan-400 font-mono hover:underline"
        >
          Return to Detection Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-6xl mx-auto font-sans">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/detections')}
            className="p-2 rounded-lg bg-[#FFFFFF] border border-black/10 text-[#71716E] hover:text-[#1C1C1B] transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-[#1C1C1B] font-mono">
                {detection.trackId || detection.id}
              </h1>
              <RiskBadge score={detection.riskScore} level={detection.riskLevel} />
              <StatusBadge status={detection.status} type="detection" />
            </div>
            <p className="text-xs text-[#71716E] font-mono mt-1">
              Class: {detection.className} • Sector: {detection.zoneName}
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {detection.status !== 'CONFIRMED' && (
            <button
              onClick={() => handleUpdateStatus('CONFIRMED')}
              disabled={updating}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Confirm</span>
            </button>
          )}

          {detection.status !== 'TRACKING' && (
            <button
              onClick={() => handleUpdateStatus('TRACKING')}
              disabled={updating}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-50 hover:bg-cyan-100 border border-cyan-300 text-cyan-800 text-xs font-semibold transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Start Tracking</span>
            </button>
          )}

          <button
            onClick={handleCreateAlert}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-semibold transition-colors"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Broadcast Alert</span>
          </button>

          <button
            onClick={handleCreateMission}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1C1C1B] hover:bg-black text-[#F4F4F2] text-xs font-semibold transition-all shadow-sm"
          >
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Dispatch Cleanup Mission</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Optical Frame & Telemetry (Left) | Risk Breakdown & Map (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Image Crop & Raw Telemetry */}
        <div className="space-y-6">
          {/* Target Imagery Frame */}
          <div className="p-4 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-3 shadow-sm">
            <h3 className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
              Sensor Optical Crop Frame
            </h3>
            <div className="relative aspect-video rounded-lg overflow-hidden border border-black/10 bg-[#F4F4F2] flex items-center justify-center">
              <img
                src={detection.imageUrl || 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop&q=80'}
                alt={detection.className}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 border-2 border-black/60 pointer-events-none" />
              <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-[#FFFFFF]/90 backdrop-blur-sm text-[10px] font-mono text-[#1C1C1B] border border-black/10 shadow-sm font-semibold">
                AI Confidence: {Math.round(detection.confidence * 100)}% • Size: {detection.estimatedSizeMeters}m
              </div>
            </div>
          </div>

          {/* Telemetry Attributes List */}
          <div className="p-4 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-3 shadow-sm">
            <h3 className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
              Hydrodynamic & Sensor Telemetry
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                <span className="text-[#71716E] block text-[10px] font-semibold">INGESTION SENSOR</span>
                <span className="text-[#1C1C1B] font-bold">{detection.deviceName}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                <span className="text-[#71716E] block text-[10px] font-semibold">ESTIMATED DISTANCE</span>
                <span className="text-[#1C1C1B] font-bold">{detection.estimatedDistanceMeters} meters</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                <span className="text-[#71716E] block text-[10px] font-semibold">DRIFT VELOCITY</span>
                <span className="text-[#1C1C1B] font-bold">2.3 km/h (045° NE)</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                <span className="text-[#71716E] block text-[10px] font-semibold">GEO COORDINATES</span>
                <span className="text-[#1C1C1B] font-bold">
                  {detection.latitude.toFixed(4)}°N, {detection.longitude.toFixed(4)}°E
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Explainable Risk Engine & Trajectory Map */}
        <div className="space-y-6">
          {/* Explainable Risk Breakdown */}
          <div className="p-5 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
                  Explainable Risk Breakdown
                </h3>
                <p className="text-[11px] text-[#71716E] font-sans">
                  Section 13 Deterministic Hazard Formula Calculation
                </p>
              </div>
              <RiskBadge score={detection.riskScore} level={detection.riskLevel} size="lg" />
            </div>

            <div className="space-y-2 pt-2 border-t border-black/[0.06]">
              {detection.riskExplanation && detection.riskExplanation.length > 0 ? (
                detection.riskExplanation.map((fact, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06] text-xs"
                  >
                    <div className="space-y-0.5 pr-2">
                      <div className="font-semibold text-[#1C1C1B]">{fact.name}</div>
                      <p className="text-[11px] text-[#71716E] font-sans">{fact.reason}</p>
                    </div>
                    <span className="shrink-0 font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      +{fact.score}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-[#71716E] py-2">Baseline risk parameters apply.</div>
              )}
            </div>
          </div>

          {/* Mini Trajectory Map */}
          <div className="p-4 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
                Drift Trajectory on Fairway
              </h3>
              <span className="text-[11px] font-mono text-[#71716E]">Live Projection</span>
            </div>
            <SensorFusionMap
              detections={[detection]}
              center={[detection.latitude, detection.longitude]}
              zoom={14}
              selectedDetectionId={detection.id}
              heightClass="h-[220px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
