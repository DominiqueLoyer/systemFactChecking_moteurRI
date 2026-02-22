
import React from 'react';

interface MetricCardProps {
  label: string;
  value: number; // 0-1 for progress bar
  displayValue?: string; // Optional custom string to display (e.g., "12Y")
  suffix?: string; // Optional suffix (defaults to %)
  color?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, displayValue, suffix = '%', color }) => {
  // Determine color based on label if not explicitly provided
  const getDisplayColor = () => {
    const l = label.toLowerCase();
    if (l === 'authority') return 'bg-orange-500';
    if (l === 'domain age') return 'bg-emerald-500';
    if (color) return color;
    
    switch (l) {
      case 'relevance':
        return 'bg-blue-500';
      case 'precision':
        return 'bg-purple-500';
      case 'recall':
        return 'bg-pink-500';
      default:
        return 'bg-blue-600';
    }
  };

  const percentage = Math.min(100, Math.max(0, value * 100));
  const displayColor = getDisplayColor();
  const finalDisplay = displayValue !== undefined ? displayValue : `${(value * 100).toFixed(0)}${suffix}`;
  
  return (
    <div className="flex flex-col gap-1.5 w-full group/metric">
      <div className="flex justify-between items-center text-[10px] font-bold tracking-wider uppercase text-slate-500 group-hover/metric:text-slate-400 transition-colors">
        <span>{label}</span>
        <span className="text-slate-300">{finalDisplay}</span>
      </div>
      <div className="h-1.5 w-full bg-slate-800/50 rounded-full overflow-hidden border border-slate-800">
        <div 
          className={`h-full ${displayColor} transition-all duration-700 ease-out shadow-[0_0_10px_rgba(0,0,0,0.3)]`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default MetricCard;
