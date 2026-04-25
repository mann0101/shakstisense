import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const CostCard = ({ costData, forecastData }) => {
  const currentCost = costData?.total_cost || 0;
  const savings = costData?.savings || 0;
  const dailyTotals = costData?.daily_totals || [];

  // Prepare chart data
  const chartData = dailyTotals.map(day => ({
    date: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    cost: parseFloat(day.cost.toFixed(2)),
  }));

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-[0_20px_50px_rgba(2,6,23,0.6)] text-slate-100">
      <h3 className="text-lg font-semibold mb-4 text-white">Cost Analytics</h3>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-sky-500/15 border border-sky-400/40 p-4 rounded-2xl">
          <div className="text-sm text-slate-200 mb-1">Total Cost (24h)</div>
          <div className="text-2xl font-bold text-sky-200">₹{currentCost.toFixed(2)}</div>
        </div>
        <div className="bg-emerald-500/15 border border-emerald-400/40 p-4 rounded-2xl">
          <div className="text-sm text-slate-200 mb-1">Estimated Savings</div>
          <div className="text-2xl font-bold text-emerald-200">₹{savings.toFixed(2)}</div>
        </div>
      </div>

      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#cbd5f5" />
            <YAxis label={{ value: 'Cost (₹)', angle: -90, position: 'insideLeft' }} stroke="#cbd5f5" />
            <Tooltip />
            <Bar dataKey="cost" fill="#3b82f6" name="Daily Cost (₹)" />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="text-center text-slate-400 py-4">No cost data available</div>
      )}
    </div>
  );
};

export default CostCard;

