import React from 'react';

interface StatusBadgeProps {
  status: string;
  type?: 'detection' | 'alert' | 'cleanup' | 'device' | 'system' | 'ai';
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getBadgeStyle = () => {
    switch (status) {
      // Detection States: NEW, VALIDATING, CONFIRMED, TRACKING, LOST, FALSE_POSITIVE, EXPIRED, RESOLVED
      case 'NEW':
        return 'bg-[#F4F4F2] border-black/10 text-[#1C1C1B]';
      case 'VALIDATING':
        return 'bg-blue-50/80 border-blue-200 text-blue-900';
      case 'CONFIRMED':
        return 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold';
      case 'TRACKING':
        return 'bg-[#1C1C1B] border-black text-[#F4F4F2] shadow-sm';
      case 'LOST':
        return 'bg-neutral-100 border-neutral-200 text-neutral-500';
      case 'FALSE_POSITIVE':
        return 'bg-rose-50 border-rose-200 text-rose-700 line-through opacity-75';
      case 'RESOLVED':
      case 'COMPLETED':
      case 'CLEANED':
        return 'bg-teal-50 border-teal-200 text-teal-900';

      // Alert States: TRIGGERED, ACKNOWLEDGED, INVESTIGATING, ACTION_REQUIRED, ASSIGNED, RESOLVED, DISMISSED
      case 'TRIGGERED':
        return 'bg-rose-50 border-rose-300 text-rose-800 animate-pulse';
      case 'ACKNOWLEDGED':
        return 'bg-amber-50 border-amber-300 text-amber-900';
      case 'INVESTIGATING':
        return 'bg-neutral-100 border-neutral-300 text-neutral-800';
      case 'ACTION_REQUIRED':
        return 'bg-orange-50 border-orange-300 text-orange-900 font-bold';
      case 'ASSIGNED':
        return 'bg-sky-50 border-sky-200 text-sky-900';
      case 'DISMISSED':
        return 'bg-neutral-100 border-neutral-200 text-neutral-400';

      // Cleanup States: DRAFT, SCHEDULED, ASSIGNED, IN_PROGRESS, PAUSED, COMPLETED, CANCELLED
      case 'IN_PROGRESS':
        return 'bg-[#1C1C1B] border-black text-white shadow-sm';
      case 'SCHEDULED':
        return 'bg-neutral-100 border-neutral-300 text-neutral-800';
      case 'PAUSED':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'CANCELLED':
        return 'bg-neutral-100 border-neutral-200 text-neutral-500';

      // System / Device / Camera States
      case 'ONLINE':
      case 'READY':
      case 'STREAMING':
      case 'VALID':
        return 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium';
      case 'DEGRADED':
      case 'LOW_FPS':
      case 'LOW_ACCURACY':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'OFFLINE':
      case 'STOPPED':
      case 'DISCONNECTED':
      case 'NO_SIGNAL':
      case 'ERROR':
        return 'bg-rose-50 border-rose-200 text-rose-700';

      default:
        return 'bg-[#F4F4F2] border-black/10 text-[#1C1C1B]';
    }
  };

  const sizeClass = size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-[11px] px-2.5 py-0.5';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-mono font-medium uppercase tracking-wider ${getBadgeStyle()} ${sizeClass}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {status.replace(/_/g, ' ')}
    </span>
  );
};
