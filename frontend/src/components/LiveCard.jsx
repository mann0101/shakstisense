import React from 'react';

const LiveCard = ({ title, value, unit, icon, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
  };

  return (
    <div className={`p-6 rounded-lg border-2 ${colorClasses[color] || colorClasses.blue} shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide">{title}</h3>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      <div className="flex items-baseline">
        <span className="text-3xl font-bold">{value}</span>
        {unit && <span className="ml-2 text-lg text-gray-600">{unit}</span>}
      </div>
    </div>
  );
};

export default LiveCard;

