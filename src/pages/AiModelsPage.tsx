import React, { useState } from 'react';
import {
  BrainCircuit,
  Cpu,
  Sparkles,
  CheckCircle2,
  Sliders,
  TrendingUp,
  Activity,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AiModelsPage: React.FC = () => {
  const { addToast } = useApp();
  const [activeModel, setActiveModel] = useState<string>('yolo-v14');
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.65);
  const [iouThreshold, setIouThreshold] = useState<number>(0.45);

  const models = [
    {
      id: 'yolo-v14',
      name: 'OceanGuard YOLO v1.4 Marine',
      version: 'v1.4.2-tensorrt',
      status: 'PRODUCTION_ACTIVE',
      mapScore: '89.4%',
      precision: '91.2%',
      recall: '87.8%',
      latency: '14.2 ms',
      dataset: '184,000 Coastal & Drone Annotated Frames',
      desc: 'Custom-trained YOLO architecture optimized for turbulent water reflections, partial wave submersion, and coastal glare compensation.',
    },
    {
      id: 'marinedet-vit',
      name: 'MarineDet-ViT (Vision Transformer)',
      version: 'v0.8.0-experimental',
      status: 'STAGING_EVALUATION',
      mapScore: '92.1%',
      precision: '93.8%',
      recall: '90.4%',
      latency: '34.6 ms',
      dataset: '220,000 Multi-spectral EO/IR Frames',
      desc: 'Next-generation attention transformer model for long-range floating micro-debris identification.',
    },
    {
      id: 'resnet-marine',
      name: 'MarineDebris-ResNet50',
      version: 'v2.1.0-legacy',
      status: 'LEGACY_BASELINE',
      mapScore: '81.6%',
      precision: '83.2%',
      recall: '79.1%',
      latency: '22.0 ms',
      dataset: '90,000 Fixed Camera Frames',
      desc: 'Legacy convolutional classification baseline for comparative validation.',
    },
  ];

  const handleApplyParams = () => {
    addToast({
      title: 'AI Hyperparameters Updated',
      message: `Confidence Threshold set to ${(confidenceThreshold * 100).toFixed(0)}%, NMS IoU set to ${(iouThreshold * 100).toFixed(0)}%`,
      type: 'SUCCESS',
    });
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <div className="flex items-center gap-2.5">
            <BrainCircuit className="w-5 h-5 text-[#1C1C1B]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1B]">
              AI Model Registry & Inference Pipeline
            </h1>
          </div>
          <p className="text-xs text-[#71716E] mt-1">
            Weights catalog, benchmark evaluations, mAP precision curves and TensorRT acceleration runtimes
          </p>
        </div>
      </div>

      {/* Model Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {models.map((m) => {
          const isActive = activeModel === m.id;
          return (
            <div
              key={m.id}
              className={`p-5 rounded-xl border transition-all space-y-4 shadow-sm flex flex-col justify-between bg-[#FFFFFF] ${
                isActive
                  ? 'border-black ring-1 ring-black/10'
                  : 'border-black/[0.08]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      m.status === 'PRODUCTION_ACTIVE'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : m.status === 'STAGING_EVALUATION'
                        ? 'bg-[#F4F4F2] text-[#1C1C1B] border-black/10'
                        : 'bg-[#F9F9F7] text-[#71716E] border-black/10'
                    }`}
                  >
                    {m.status}
                  </span>
                  <span className="text-[11px] font-mono text-[#71716E]">{m.version}</span>
                </div>

                <h3 className="text-base font-bold text-[#1C1C1B]">{m.name}</h3>
                <p className="text-xs text-[#71716E] leading-relaxed">{m.desc}</p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                    <span className="text-[#71716E] block text-[10px] font-semibold">mAP@0.5:0.95</span>
                    <span className="text-emerald-700 font-bold">{m.mapScore}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                    <span className="text-[#71716E] block text-[10px] font-semibold">INFERENCE SPEED</span>
                    <span className="text-[#1C1C1B] font-bold">{m.latency}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                    <span className="text-[#71716E] block text-[10px] font-semibold">PRECISION</span>
                    <span className="text-[#1C1C1B] font-bold">{m.precision}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                    <span className="text-[#71716E] block text-[10px] font-semibold">RECALL</span>
                    <span className="text-[#1C1C1B] font-bold">{m.recall}</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveModel(m.id)}
                  className={`w-full py-2 rounded-lg text-xs font-mono font-semibold transition-all shadow-sm ${
                    isActive
                      ? 'bg-[#1C1C1B] text-[#F4F4F2] font-bold'
                      : 'bg-[#F4F4F2] text-[#1C1C1B] hover:bg-[#E8E8E6] border border-black/10'
                  }`}
                >
                  {isActive ? 'Active Serving Pipeline' : 'Switch Inference Model'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hyperparameter Tuner */}
      <div className="p-5 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#1C1C1B]" />
            <h3 className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
              Serving Hyperparameter Thresholds
            </h3>
          </div>
          <button
            onClick={handleApplyParams}
            className="px-3 py-1.5 rounded-lg bg-[#1C1C1B] hover:bg-black text-[#F4F4F2] text-xs font-mono font-bold transition-colors shadow-sm"
          >
            Apply Thresholds
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-xs">
          <div className="space-y-2">
            <div className="flex justify-between text-[#1C1C1B] font-mono">
              <span>Confidence Cutoff Threshold:</span>
              <strong className="text-[#1C1C1B]">{(confidenceThreshold * 100).toFixed(0)}%</strong>
            </div>
            <input
              type="range"
              min={0.3}
              max={0.95}
              step={0.05}
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
              className="w-full accent-[#1C1C1B] cursor-pointer"
            />
            <p className="text-[11px] text-[#71716E]">
              Lower thresholds increase sensitivity for submerged translucent items; higher values prevent false alarms.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[#1C1C1B] font-mono">
              <span>NMS IoU Overlap Suppressor:</span>
              <strong className="text-[#1C1C1B]">{(iouThreshold * 100).toFixed(0)}%</strong>
            </div>
            <input
              type="range"
              min={0.2}
              max={0.8}
              step={0.05}
              value={iouThreshold}
              onChange={(e) => setIouThreshold(Number(e.target.value))}
              className="w-full accent-[#1C1C1B] cursor-pointer"
            />
            <p className="text-[11px] text-[#71716E]">
              Controls bounding box deduplication when multiple camera angles capture the same debris track.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
