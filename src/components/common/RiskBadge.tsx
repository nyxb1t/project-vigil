import React from 'react';
import { RiskTier } from '@/types/vigil';
import { cn, getRiskColorClass } from '@/lib/utils';

interface RiskBadgeProps {
  tier: RiskTier;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
  showScore?: boolean;
  className?: string;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  tier,
  score,
  size = 'md',
  showScore = false,
  className,
}) => {
  const colors = getRiskColorClass(tier);

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5 font-medium',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold tracking-wider',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold tracking-wider',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  return (
    <span
      role="status"
      aria-label={`Risk Level: ${tier}${score !== undefined ? `, Score: ${score.toFixed(2)}` : ''}`}
      className={cn(
        'inline-flex items-center rounded-md border transition-all duration-150',
        colors.badge,
        sizeClasses[size],
        className
      )}
    >
      <span className={cn('rounded-full animate-pulse', colors.dot, dotSizes[size])} />
      <span>{tier} RISK</span>
      {showScore && score !== undefined && (
        <span className="font-mono opacity-90 pl-1 border-l border-current/20">
          {score.toFixed(2)}
        </span>
      )}
    </span>
  );
};
