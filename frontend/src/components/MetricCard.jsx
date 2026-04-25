import React from 'react';

// Simple SVG sparkline component
const Sparkline = ({ data, color = '#3b82f6', width = 200, height = 48 }) => {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="sparkline">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

const MetricCard = ({ title, value, unit, icon, color = 'blue', trend, sparklineData, tooltip, onClick, className = '' }) => {
  const colorClasses = {
    blue: 'bg-gradient-to-br from-sky-500/25 via-slate-900/45 to-slate-900/70 border-sky-300/40 text-sky-50',
    green: 'bg-gradient-to-br from-emerald-400/25 via-slate-900/45 to-slate-900/70 border-emerald-300/40 text-emerald-50',
    yellow: 'bg-gradient-to-br from-amber-400/30 via-slate-900/50 to-slate-900/70 border-amber-300/40 text-amber-50',
    purple: 'bg-gradient-to-br from-fuchsia-500/25 via-slate-900/45 to-slate-900/70 border-fuchsia-300/40 text-fuchsia-50',
    orange: 'bg-gradient-to-br from-orange-500/25 via-slate-900/45 to-slate-900/70 border-orange-300/40 text-orange-50',
    red: 'bg-gradient-to-br from-rose-500/25 via-slate-900/45 to-slate-900/70 border-rose-300/40 text-rose-50',
  };

  const strokeColors = {
    blue: '#3b82f6',
    green: '#10b981',
    yellow: '#f59e0b',
    purple: '#8b5cf6',
    orange: '#f97316',
    red: '#ef4444',
  };

  return (
    <div
      className={`p-6 rounded-3xl border ${colorClasses[color] || colorClasses.blue} shadow-[0_25px_50px_rgba(2,6,23,0.65)] backdrop-blur-2xl transition-all transform-gpu hover:-translate-y-1.5 hover:shadow-[0_35px_65px_rgba(2,6,23,0.8)] relative ${onClick ? 'cursor-pointer' : ''} ${className}`}
      title={tooltip}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide">{title}</h3>
        {icon && <span className="text-2xl" aria-hidden="true">{icon}</span>}
      </div>
      <div className="flex items-baseline justify-between">
        <div>
          <span className="text-3xl font-bold">{value}</span>
          {unit && <span className="ml-2 text-lg text-gray-600">{unit}</span>}
        </div>
        {trend && (
          <span className={`text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      {sparklineData && sparklineData.length > 0 && (
        <div className="mt-4 h-12">
          <Sparkline data={sparklineData} color={strokeColors[color] || strokeColors.blue} />
        </div>
      )}
    </div>
  );
};

export default MetricCard;
