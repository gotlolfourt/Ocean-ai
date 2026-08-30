import React from 'react';
import { X, ShieldAlert, CheckCircle2, TrendingUp, Anchor, Compass, Waves } from 'lucide-react';
import { RiskFactor } from '../../types';
import { RiskBadge } from './RiskBadge';

interface ExplainableRiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  detectionId: string;
  className: string;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  factors: RiskFactor[];
  estimatedDistance?: number;
  speedKmh?: number;
}

export const ExplainableRiskModal: React.FC<ExplainableRiskModalProps> = ({
  isOpen,
  onClose,
  detectionId,
  className,
  riskScore,
  riskLevel,
  factors,
  estimatedDistance = 420,
  speedKmh = 2.3,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sky-950/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl bg-[#FFFFFF] border border-sky-900/20 rounded-2xl shadow-2xl shadow-sky-950/20 overflow-hidden font-sans">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-sky-900/10 bg-gradient-to-r from-[#EBF3F9] to-[#E2EDF6]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#0A1C30]">Explainable Risk Analysis</h3>
                <RiskBadge score={riskScore} level={riskLevel} size="sm" />
              </div>
              <p className="text-xs text-[#567394] font-mono mt-0.5">
                Target: {className} • {detectionId}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#567394] hover:text-[#0A1C30] rounded-lg hover:bg-[#DEECF6] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Top Score Banner */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-[#F0F6FA] border border-sky-900/10">
            <div>
              <span className="text-[10px] font-bold text-[#567394] tracking-wider uppercase font-mono">Deterministic Risk Index</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-bold font-mono text-rose-700">{riskScore}</span>
                <span className="text-xs font-mono text-[#567394]">/ 100</span>
                <span className="ml-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-mono">
                  {riskLevel} THREAT
                </span>
              </div>
            </div>
            <div className="text-right text-xs font-mono text-[#567394] space-y-1">
              <div className="flex items-center gap-1.5 justify-end">
                <Anchor className="w-3.5 h-3.5 text-[#0A1C30]" />
                <span>Fairway Distance: <strong className="text-[#0A1C30]">{estimatedDistance}m</strong></span>
              </div>
              <div className="flex items-center gap-1.5 justify-end">
                <Compass className="w-3.5 h-3.5 text-[#0A1C30]" />
                <span>Drift Speed: <strong className="text-[#0A1C30]">{speedKmh} km/h (NE)</strong></span>
              </div>
            </div>
          </div>

          {/* Factor Breakdown */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold tracking-wider text-[#567394] uppercase font-mono">
              Deterministic Score Contributors
            </h4>
            <div className="space-y-2">
              {factors && factors.length > 0 ? (
                factors.map((factor, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between p-3 rounded-xl bg-[#F8FAFC] border border-sky-900/10 hover:border-sky-300 transition-colors"
                  >
                    <div className="space-y-0.5 pr-4">
                      <div className="text-xs font-bold text-[#0A1C30] flex items-center gap-2">
                        <span>{factor.name}</span>
                      </div>
                      <p className="text-xs text-[#567394] leading-relaxed">{factor.reason}</p>
                    </div>
                    <div className="shrink-0 font-mono text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                      +{factor.score}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-xs text-[#567394]">No active breakdown factors available.</div>
              )}
            </div>
          </div>

          {/* AI Recommended Response */}
          <div className="p-3.5 rounded-xl bg-[#EBF3F9] border border-sky-900/10 text-xs text-[#0A1C30] space-y-1">
            <div className="font-bold text-[#0A1C30] flex items-center gap-1.5 font-mono text-[11px] uppercase">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Recommended Operational Protocol</span>
            </div>
            <p className="text-[#567394] leading-relaxed text-xs">
              Immediate containment required. Vessel entanglement risk in primary shipping channel is elevated. Dispatched UAV surveillance or shallow-draft cleanup vessel recommended within operational window.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-sky-900/10 bg-[#F0F6FA]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#0A1C30] hover:bg-[#DEECF6] bg-[#FFFFFF] rounded-lg border border-sky-900/15 transition-colors shadow-xs"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
};
