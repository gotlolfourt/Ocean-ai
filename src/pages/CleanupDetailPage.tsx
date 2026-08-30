import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  LifeBuoy,
  CheckCircle2,
  Clock,
  MapPin,
  Upload,
  User,
  ShieldAlert,
  Sparkles,
  Camera,
  Layers,
  Scale,
  Calendar,
  AlertCircle,
  FileCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { CleanupMission, CleanupStatus } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { SensorFusionMap } from '../components/common/SensorFusionMap';

interface CleanupDetailPageProps {
  id?: string;
}

export const CleanupDetailPage: React.FC<CleanupDetailPageProps> = ({ id }) => {
  const { currentPath, navigate, addToast, refreshData } = useApp();
  const missionId = id || currentPath.split('/').pop() || 'cm-204';

  const [mission, setMission] = useState<CleanupMission | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<boolean>(false);
  const [actualWeight, setActualWeight] = useState<number>(82);
  const [evidenceNotes, setEvidenceNotes] = useState<string>('');

  useEffect(() => {
    const loadMission = async () => {
      setLoading(true);
      try {
        const data = await ApiService.getCleanupMissionById(missionId);
        setMission(data);
        if (data && data.actualQuantityKg) {
          setActualWeight(data.actualQuantityKg);
        } else if (data) {
          setActualWeight(data.estimatedQuantityKg);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadMission();
  }, [missionId]);

  const handleUpdateStatus = async (newStatus: CleanupStatus) => {
    if (!mission) return;
    setUpdating(true);
    try {
      const updated = await ApiService.updateCleanupMissionStatus(
        mission.id,
        newStatus,
        newStatus === 'COMPLETED' ? actualWeight : undefined
      );
      setMission(updated);

      if (newStatus === 'COMPLETED') {
        // Trigger celebratory confetti
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#0284C7', '#0EA5E9', '#38BDF8', '#10B981'],
        });

        addToast({
          title: 'MISSION COMPLETED & VERIFIED',
          message: `Mission ${mission.missionCode || mission.id} closed. ${actualWeight} kg recorded. Detections and Hotspots updated.`,
          type: 'SUCCESS',
        });
      } else {
        addToast({
          title: 'Mission Stage Advanced',
          message: `Mission ${mission.missionCode || mission.id} transitioned to ${newStatus}.`,
          type: 'INFO',
        });
      }

      await refreshData();
    } catch (err: any) {
      addToast({
        title: 'Error',
        message: err.message || 'Status update failed',
        type: 'ERROR',
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleSimulateEvidenceUpload = async (type: 'BEFORE' | 'DURING' | 'AFTER') => {
    if (!mission) return;
    try {
      const mockImgUrl =
        type === 'BEFORE'
          ? 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop&q=80'
          : type === 'DURING'
          ? 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&auto=format&fit=crop&q=80';

      const updated = await ApiService.uploadMissionEvidence(mission.id, {
        type,
        imageUrl: mockImgUrl,
        notes: `Simulated optical photographic audit log (${type} cleanup).`,
      });
      setMission(updated);
      addToast({
        title: 'Evidence Logged',
        message: `Photo verification for ${type} cleanup appended to mission archive.`,
        type: 'SUCCESS',
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-[#567394] font-mono text-xs">
        Loading mission dispatch telemetry...
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="p-8 text-center space-y-3">
        <div className="text-sm font-bold text-[#0A1C30]">Mission Record Not Found</div>
        <button
          onClick={() => navigate('/cleanup')}
          className="text-xs text-[#0284C7] font-mono hover:underline"
        >
          Return to Operations Hub
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-6xl mx-auto font-sans">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sky-900/10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/cleanup')}
            className="p-2 rounded-lg bg-[#FFFFFF] border border-sky-900/15 text-[#567394] hover:text-[#0A1C30] transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-[#0A1C30] font-mono">
                {mission.missionCode || mission.id}: {mission.title}
              </h1>
              <StatusBadge status={mission.priority} type="priority" />
              <StatusBadge status={mission.status} type="cleanup" />
            </div>
            <p className="text-xs text-[#567394] font-mono mt-1">
              Zone: {mission.zoneName} • Assigned: {mission.assignedTeam}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {mission.status === 'ASSIGNED' && (
            <button
              onClick={() => handleUpdateStatus('IN_PROGRESS')}
              disabled={updating}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0A2540] hover:bg-[#0c3156] text-white text-xs font-semibold transition-all shadow-xs"
            >
              <Clock className="w-3.5 h-3.5 text-sky-300" />
              <span>Mark IN_PROGRESS (Deploy Vessel)</span>
            </button>
          )}

          {mission.status === 'IN_PROGRESS' && (
            <button
              onClick={() => handleUpdateStatus('COMPLETED')}
              disabled={updating}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-all shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Verify & Complete Mission</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Telemetry & Map (Left) | Evidence & Weight Logger (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Mission Details & Sector Map */}
        <div className="space-y-6">
          {/* Mission Telemetry Summary */}
          <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-4 shadow-xs">
            <h3 className="text-xs font-bold text-[#0A1C30] uppercase tracking-wider font-mono flex items-center gap-2">
              <LifeBuoy className="w-4 h-4 text-[#0284C7]" />
              <span>Response Unit Parameters</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                <span className="text-[#567394] block text-[10px] uppercase font-semibold">DEPLOYED VESSEL / TEAM</span>
                <span className="text-[#0A1C30] font-bold">{mission.assignedTeam}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                <span className="text-[#567394] block text-[10px] uppercase font-semibold">ESTIMATED PAYLOAD</span>
                <span className="text-[#0A1C30] font-bold">{mission.estimatedQuantityKg} kg</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                <span className="text-[#567394] block text-[10px] uppercase font-semibold">SCHEDULED DATE</span>
                <span className="text-[#0A1C30]">{mission.scheduledDate}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                <span className="text-[#567394] block text-[10px] uppercase font-semibold">CURRENT STAGE</span>
                <span className="text-emerald-700 font-bold">{mission.status}</span>
              </div>
            </div>

            {mission.notes && (
              <div className="p-3 rounded-lg bg-[#F0F6FA] border border-sky-900/10 text-xs text-[#0A1C30]">
                <span className="text-[10px] font-mono text-[#567394] uppercase block mb-1 font-semibold">
                  Dispatch Directives
                </span>
                <p className="leading-relaxed">{mission.notes}</p>
              </div>
            )}
          </div>

          {/* Map Preview */}
          <div className="p-4 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-3 shadow-xs">
            <h3 className="text-xs font-bold text-[#0A1C30] uppercase tracking-wider font-mono">
              Deployment Sector Overlay
            </h3>
            <SensorFusionMap heightClass="h-[240px]" />
          </div>
        </div>

        {/* Right Column: Weight Logging & Before/After Evidence */}
        <div className="space-y-6">
          {/* Debris Weight Logger */}
          <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#0A1C30] uppercase tracking-wider font-mono flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#0284C7]" />
                <span>Recovered Waste Weight Logger</span>
              </h3>
              <span className="text-xs font-mono text-emerald-700 font-bold">
                {mission.status === 'COMPLETED' ? 'VERIFIED' : 'PENDING WEIGH-IN'}
              </span>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="text-xs text-[#567394] font-sans">Scale Reading (kg):</span>
                <input
                  type="number"
                  min={1}
                  disabled={mission.status === 'COMPLETED'}
                  value={actualWeight}
                  onChange={(e) => setActualWeight(Number(e.target.value))}
                  className="w-32 px-3 py-1.5 rounded bg-[#FFFFFF] border border-sky-900/15 text-[#0A1C30] font-mono font-bold text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
              <div className="text-right text-xs font-mono text-[#567394]">
                <span>Estimated: <strong>{mission.estimatedQuantityKg} kg</strong></span>
                <div className="text-[11px] text-emerald-700 mt-0.5 font-semibold">
                  Δ Variance: {actualWeight - mission.estimatedQuantityKg} kg
                </div>
              </div>
            </div>
          </div>

          {/* Evidence Verification Gallery */}
          <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#0A1C30] uppercase tracking-wider font-mono flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#0284C7]" />
                <span>Before / After Photographic Verification</span>
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              {['BEFORE', 'DURING', 'AFTER'].map((type) => {
                const found = mission.evidence?.find((e) => e.type === type);
                return (
                  <div
                    key={type}
                    className="p-2.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10 space-y-2 flex flex-col justify-between"
                  >
                    <span className="font-mono text-[10px] text-[#567394] font-bold">{type}</span>
                    {found ? (
                      <div className="aspect-square rounded-lg overflow-hidden border border-sky-900/15 bg-[#FFFFFF]">
                        <img
                          src={found.imageUrl}
                          alt={type}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="aspect-square rounded-lg border border-dashed border-sky-900/20 bg-[#FFFFFF] flex items-center justify-center text-[10px] text-[#567394] font-mono">
                        No image
                      </div>
                    )}
                    <button
                      onClick={() => handleSimulateEvidenceUpload(type as any)}
                      className="w-full py-1 rounded bg-[#FFFFFF] hover:bg-[#EBF3F9] text-[#0A1C30] text-[10px] font-mono border border-sky-900/15 shadow-xs"
                    >
                      {found ? 'Replace' : 'Upload'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
