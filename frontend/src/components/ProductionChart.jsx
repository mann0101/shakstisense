import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const ProductionChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-[0_20px_50px_rgba(2,6,23,0.6)]">
        <h3 className="text-lg font-semibold mb-4 text-white">Production & Consumption</h3>
        <div className="text-center text-slate-400 py-8">No data available</div>
      </div>
    );
  }

  // Transform data for chart
  const chartData = data.map((reading, index) => ({
    time: new Date(reading.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    solar: reading.solar_power_kw,
    inverter: reading.inverter_power_kw,
    grid: reading.grid_import_kw,
    battery: reading.battery_soc_pct / 10, // Scale for visibility
  }));

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-[0_20px_50px_rgba(2,6,23,0.6)] text-slate-100">
      <h3 className="text-lg font-semibold mb-4 text-white">Production & Consumption</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="time" stroke="#cbd5f5" />
          <YAxis label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }} stroke="#cbd5f5" />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="solar" stroke="#3b82f6" name="Solar (kW)" strokeWidth={2} />
          <Line type="monotone" dataKey="inverter" stroke="#10b981" name="Inverter (kW)" strokeWidth={2} />
          <Line type="monotone" dataKey="grid" stroke="#ef4444" name="Grid Import (kW)" strokeWidth={2} />
          <Line type="monotone" dataKey="battery" stroke="#f59e0b" name="Battery SOC (x10%)" strokeWidth={2} strokeDasharray="5 5" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ProductionChart;

