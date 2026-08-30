import React from 'react';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, CheckCircle, Info, XCircle, X, ShieldAlert } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-16 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const icons = {
          CRITICAL: <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />,
          ERROR: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
          WARNING: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
          SUCCESS: <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />,
          INFO: <Info className="w-5 h-5 text-neutral-800 shrink-0" />,
        }[toast.type];

        const borderBg = {
          CRITICAL: 'bg-[#FFFFFF] border-rose-300 text-[#1C1C1B] shadow-xl',
          ERROR: 'bg-[#FFFFFF] border-rose-300 text-[#1C1C1B] shadow-xl',
          WARNING: 'bg-[#FFFFFF] border-amber-300 text-[#1C1C1B] shadow-xl',
          SUCCESS: 'bg-[#FFFFFF] border-emerald-300 text-[#1C1C1B] shadow-xl',
          INFO: 'bg-[#FFFFFF] border-black/10 text-[#1C1C1B] shadow-xl',
        }[toast.type];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border backdrop-blur-md transition-all duration-300 animate-in slide-in-from-right-4 ${borderBg}`}
          >
            {icons}
            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold font-mono tracking-wide uppercase text-[#1C1C1B]">
                  {toast.title}
                </span>
                <span className="text-[10px] font-mono text-[#71716E]">{toast.timestamp}</span>
              </div>
              <p className="text-xs text-[#71716E] mt-1 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 text-[#71716E] hover:text-[#1C1C1B] rounded hover:bg-[#F4F4F2] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
