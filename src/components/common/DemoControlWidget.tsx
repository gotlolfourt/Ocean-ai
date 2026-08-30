import React, { useState } from 'react';
import { Play, RotateCcw, ChevronRight, Sparkles, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const DemoControlWidget: React.FC = () => {
  const { runDemoScenarioStep, resetDemoBaseline } = useApp();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const demoSteps = [
    { step: 1, label: 'Login as Field Operator', desc: 'Authenticate as Marcus Chen' },
    { step: 2, label: 'Open Command Dashboard', desc: 'Verify 1,284 detections, 21 high-risk, 18 hotspots, 7 alerts' },
    { step: 3, label: 'Live Monitoring AI Feed', desc: 'Plastic Bottle 94%, Fishing Net 89%, Plastic Bag 91%' },
    { step: 4, label: 'Debris Appears: Track #1042', desc: 'Assign Track #1042, 89/100 Critical Risk' },
    { step: 6, label: 'Generate Critical Alert', desc: 'Automatic broadcast to command room' },
    { step: 7, label: 'Acknowledge Alert', desc: 'Operator Marcus Chen confirms threat' },
    { step: 8, label: 'Create Mission CM-204', desc: 'Zone 4, 82kg debris, Coastal Team A' },
    { step: 10, label: 'Mission IN_PROGRESS', desc: 'Advance recovery skimmer deployment' },
    { step: 11, label: 'Upload Recovery Evidence', desc: 'Log before/after post-recovery imagery' },
    { step: 12, label: 'Complete Mission & Resolve', desc: 'Resolve detections, update Hotspot & KPIs' },
    { step: 14, label: 'Open Analytics Trends', desc: 'Inspect pollution trends and insights' },
    { step: 15, label: 'Generate Formal Report', desc: 'Export executive compliance report' },
  ];

  const handleRunStep = async (stepNum: number) => {
    setIsRunning(true);
    setCurrentStep(stepNum);
    try {
      await runDemoScenarioStep(stepNum);
    } finally {
      setIsRunning(false);
    }
  };

  const handleNext = async () => {
    const currentIndex = demoSteps.findIndex((s) => s.step === currentStep);
    const nextStepObj = demoSteps[currentIndex + 1] || demoSteps[0];
    await handleRunStep(nextStepObj.step);
  };

  const handleReset = async () => {
    setIsRunning(true);
    setCurrentStep(1);
    try {
      await resetDemoBaseline();
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm w-full font-sans transition-all duration-300">
      <div className="bg-[#FFFFFF] border border-sky-900/15 rounded-xl shadow-xl shadow-sky-950/10 overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#EBF3F9] to-[#E2EDF6] border-b border-sky-900/10">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0284C7]"></span>
            </span>
            <span className="text-xs font-bold tracking-wider text-[#0A1C30] uppercase flex items-center gap-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" />
              Demo Controller
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleReset}
              disabled={isRunning}
              title="Reset Demo to Initial State"
              className="p-1 text-[#567394] hover:text-[#0A1C30] hover:bg-[#D9E9F4] rounded transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1 text-[#567394] hover:text-[#0A1C30] hover:bg-[#D9E9F4] rounded transition-colors"
            >
              {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Body when open */}
        {isOpen && (
          <div className="p-3 space-y-3 bg-[#FFFFFF]">
            <div className="flex items-center justify-between">
              <div className="text-xs text-[#567394]">
                Current: <strong className="text-[#0A1C30] font-mono">Step {currentStep}</strong>
              </div>
              <button
                onClick={handleNext}
                disabled={isRunning}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-[#0A2540] hover:bg-[#0c3156] text-white rounded-lg transition-all shadow-xs disabled:opacity-50"
              >
                <span>Run Next</span>
                <ChevronRight className="w-3.5 h-3.5 text-sky-300" />
              </button>
            </div>

            {/* Quick step pills */}
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {demoSteps.map((s) => {
                const isActive = s.step === currentStep;
                return (
                  <button
                    key={s.step}
                    onClick={() => handleRunStep(s.step)}
                    disabled={isRunning}
                    className={`w-full text-left p-2 rounded-lg text-xs transition-all flex items-start justify-between border ${
                      isActive
                        ? 'bg-[#0A2540] text-white border-sky-900 shadow-xs'
                        : 'bg-[#F4F8FA] border-sky-900/10 text-[#567394] hover:border-sky-300 hover:text-[#0A1C30] hover:bg-[#EBF3F9]'
                    }`}
                  >
                    <div className="space-y-0.5 pr-2">
                      <div className="font-semibold flex items-center gap-1.5">
                        <span
                          className={`font-mono text-[9px] px-1 py-0.2 rounded ${
                            isActive ? 'bg-sky-800 text-sky-100' : 'bg-[#DDEBF5] text-[#0A1C30]'
                          }`}
                        >
                          S{s.step}
                        </span>
                        <span>{s.label}</span>
                      </div>
                      <p className={`text-[10px] line-clamp-1 ${isActive ? 'text-sky-200' : 'text-[#567394]'}`}>
                        {s.desc}
                      </p>
                    </div>
                    {isActive ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Play className="w-3 h-3 text-sky-400 opacity-40 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Reset button bar */}
            <div className="pt-2 border-t border-sky-900/10 flex items-center justify-between text-[11px] text-[#567394]">
              <span className="font-mono text-[10px] text-[#567394]">Deterministic Scenario</span>
              <button
                onClick={handleReset}
                className="text-[#0284C7] hover:text-[#0369A1] font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Baseline
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
