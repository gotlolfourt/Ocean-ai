import React from 'react';

interface RiskBadgeProps {
  score: number;
  level?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  showScore?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  score,
  level: overrideLevel,
  showScore = true,
  size = 'md',
  onClick,
}) => {
  let level = overrideLevel;
  if (!level) {
    if (score >= 80) level = 'CRITICAL';
    else if (score >= 60) level = 'HIGH';
    else if (score >= 30) level = 'MEDIUM';
    else level = 'LOW';
  }

  const styles = {
    CRITICAL: {
      bg: 'bg-rose-50',
      border: 'border-rose-300',
      text: 'text-rose-900',
      dot: 'bg-rose-600',
      glow: 'shadow-xs',
    },
    HIGH: {
      bg: 'bg-orange-50',
      border: 'border-orange-300',
      text: 'text-orange-900',
      dot: 'bg-orange-600',
      glow: '',
    },
    MEDIUM: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-900',
      dot: 'bg-amber-600',
      glow: '',
    },
    LOW: {
      bg: 'bg-[#EBF3F9]',
      border: 'border-sky-900/15',
      text: 'text-[#3E5C76]',
      dot: 'bg-sky-500',
      glow: '',
    },
  }[level];

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-0.5 font-medium',
    lg: 'text-xs px-3 py-1 font-semibold',
  }[size];

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border ${styles.bg} ${styles.border} ${styles.text} ${styles.glow} ${sizeClasses} ${
        onClick ? 'cursor-pointer hover:bg-white transition-all shadow-xs' : ''
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${styles.dot} ${level === 'CRITICAL' ? 'animate-ping' : ''}`} />
      <span className="uppercase font-mono tracking-wider">{level}</span>
      {showScore && <span className="opacity-70 font-mono text-[10px]">({score})</span>}
    </span>
  );
};
