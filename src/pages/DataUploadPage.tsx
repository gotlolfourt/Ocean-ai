import React, { useState } from 'react';
import {
  UploadCloud,
  FileVideo,
  Play,
  CheckCircle2,
  Cpu,
  Radar,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  RefreshCw,
  FolderOpen,
  Film,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { Detection } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';

export const DataUploadPage: React.FC = () => {
  const { navigate, addToast, refreshData } = useApp();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const [processedResults, setProcessedResults] = useState<Detection[]>([]);

  const pipelineStages = [
    { title: 'Upload & Ingestion', desc: 'Receiving raw 4K stream payload' },
    { title: 'Format Validation & Transcode', desc: 'H.265 / H.264 optical stream verification' },
    { title: 'Frame Extraction & Super-Res', desc: 'Sampling 5 frames/sec with anti-glare filtering' },
    { title: 'YOLOv1.4 Inference', desc: 'Marine multi-class object detection & bounding' },
    { title: 'Feature Classification', desc: 'Estimating material composition & size metrics' },
    { title: 'Hydrodynamic Drift Tracking', desc: 'Computing velocity vector & fairway collision paths' },
    { title: 'Deterministic Risk Scoring', desc: 'Applying Section 13 hazard scoring formula' },
    { title: 'Database Persist & Alert Broadcast', desc: 'Indexing targets and notifying command center' },
  ];

  const handleSelectSample = () => {
    // Create a mock file
    const sample = new File(['mock_video_bytes'], 'UAV_Patrol_Sector4_Konkan_4K.mp4', {
      type: 'video/mp4',
    });
    setSelectedFile(sample);
  };

  const handleStartProcessing = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setCurrentStepIndex(0);
    setProcessedResults([]);

    try {
      for (let i = 0; i < pipelineStages.length; i++) {
        setCurrentStepIndex(i);
        await new Promise((r) => setTimeout(r, 600)); // smooth visual simulation
      }

      // Ingest via API
      const result = await ApiService.ingestDroneVideo({
        filename: selectedFile.name,
        zoneId: 'zone-4',
        deviceId: 'drone-01',
      });

      // Fetch latest detections to show results
      const dets = await ApiService.getDetections();
      setProcessedResults(dets.slice(0, 4));

      addToast({
        title: 'Video Ingestion Complete',
        message: `Extracted ${dets.length} objects from ${selectedFile.name}. Detections indexed.`,
        type: 'SUCCESS',
      });

      await refreshData();
    } catch (err: any) {
      addToast({
        title: 'Processing Error',
        message: err.message || 'Pipeline failed',
        type: 'ERROR',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-6xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <div className="flex items-center gap-2.5">
            <UploadCloud className="w-5 h-5 text-[#1C1C1B]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1B]">
              Drone & Video Ingestion Pipeline
            </h1>
          </div>
          <p className="text-xs text-[#71716E] mt-1">
            Process aerial UAV video logs, coastal surveillance clips, and external marine footage
          </p>
        </div>
      </div>

      {/* Upload Dropzone & Sample Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div
            onClick={() => handleSelectSample()}
            className="p-8 rounded-2xl border-2 border-dashed border-black/20 bg-[#FFFFFF] hover:border-black/50 hover:bg-[#F9F9F7] transition-all cursor-pointer text-center space-y-3 shadow-sm"
          >
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#F4F4F2] border border-black/10 text-[#1C1C1B]">
              <Film className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm font-bold text-[#1C1C1B] block">
                {selectedFile ? selectedFile.name : 'Click to select or drop coastal video file'}
              </span>
              <p className="text-xs text-[#71716E] font-mono mt-1">
                Supports MP4, AVI, MOV (Up to 4K 60FPS) • Drone & Fixed Cam Feeds
              </p>
            </div>

            {selectedFile && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F2] border border-black/10 text-[#1C1C1B] text-xs font-mono font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Payload Ready for YOLO Pipeline</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={handleSelectSample}
              className="text-xs font-mono text-[#1C1C1B] hover:underline flex items-center gap-1.5 font-semibold"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#1C1C1B]" />
              <span>Load Pre-configured UAV Patrol Sample Footage</span>
            </button>

            <button
              onClick={handleStartProcessing}
              disabled={!selectedFile || isProcessing}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C1C1B] hover:bg-black text-[#F4F4F2] font-semibold text-xs uppercase tracking-wider transition-all shadow-sm disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Run YOLO Extraction Pipeline</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pipeline Specifications Box */}
        <div className="p-5 rounded-2xl border border-black/[0.08] bg-[#FFFFFF] space-y-3 text-xs shadow-sm">
          <span className="font-bold text-[#1C1C1B] font-mono uppercase tracking-wider block">
            Pipeline Architecture Specs
          </span>
          <div className="space-y-2 text-[#71716E] font-mono text-[11px]">
            <div className="flex justify-between border-b border-black/[0.06] pb-1">
              <span>Model:</span>
              <strong className="text-[#1C1C1B]">OceanGuard YOLO v1.4</strong>
            </div>
            <div className="flex justify-between border-b border-black/[0.06] pb-1">
              <span>Mean Precision:</span>
              <strong className="text-emerald-700">91.2%</strong>
            </div>
            <div className="flex justify-between border-b border-black/[0.06] pb-1">
              <span>Sampling Rate:</span>
              <strong className="text-[#1C1C1B]">5 fps (adaptive)</strong>
            </div>
            <div className="flex justify-between border-b border-black/[0.06] pb-1">
              <span>Classification:</span>
              <strong className="text-[#1C1C1B]">8 Marine Classes</strong>
            </div>
            <div className="flex justify-between">
              <span>GPU Cluster:</span>
              <strong className="text-[#1C1C1B]">TensorRT Acceleration</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 8-Stage Animated Pipeline Progress */}
      <div className="p-5 rounded-2xl border border-black/[0.08] bg-[#FFFFFF] space-y-4 shadow-sm">
        <span className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono block">
          Multi-Stage Inference & Risk Engine Pipeline
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {pipelineStages.map((stage, idx) => {
            const isDone = currentStepIndex > idx;
            const isCurrent = currentStepIndex === idx;

            return (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border transition-all ${
                  isCurrent
                    ? 'border-black bg-black text-white shadow-sm animate-pulse'
                    : isDone
                    ? 'border-emerald-300 bg-emerald-50/50 text-emerald-900'
                    : 'border-black/[0.06] bg-[#F9F9F7] text-[#71716E]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-[10px] font-bold">0{idx + 1}</span>
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  ) : isCurrent ? (
                    <RefreshCw className="w-4 h-4 text-white animate-spin" />
                  ) : (
                    <div className="w-3 h-3 rounded-full border border-black/20" />
                  )}
                </div>
                <div className={`text-xs font-bold ${isCurrent ? 'text-white' : 'text-[#1C1C1B]'}`}>{stage.title}</div>
                <p className={`text-[10px] mt-0.5 leading-tight ${isCurrent ? 'text-gray-300' : 'text-[#71716E]'}`}>{stage.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Extracted Targets Result */}
      {processedResults.length > 0 && (
        <div className="p-5 rounded-2xl border border-black/[0.08] bg-[#FFFFFF] space-y-4 shadow-sm animate-in fade-in duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#1C1C1B]" />
              <h3 className="text-sm font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
                Extracted Debris Targets from Ingestion
              </h3>
            </div>
            <button
              onClick={() => navigate('/detections')}
              className="text-xs font-mono text-[#1C1C1B] hover:underline font-semibold"
            >
              Open Detection Catalog →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {processedResults.map((det) => (
              <div
                key={det.id}
                onClick={() => navigate(`/detections/${det.id}`)}
                className="p-3.5 rounded-xl border border-black/[0.08] bg-[#F9F9F7] hover:border-black/30 transition-all cursor-pointer space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#1C1C1B]">{det.trackId || det.id}</span>
                  <RiskBadge score={det.riskScore} level={det.riskLevel} size="sm" />
                </div>
                <div className="text-xs font-semibold text-[#1C1C1B]">{det.className}</div>
                <div className="text-[11px] font-mono text-[#71716E]">
                  Conf: {Math.round(det.confidence * 100)}% • Size: {det.estimatedSizeMeters}m
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
