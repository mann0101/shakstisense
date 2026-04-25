import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const ForecastChart = ({ forecastData }) => {
  if (!forecastData || forecastData.length === 0) {
    return (
      <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-[0_20px_50px_rgba(2,6,23,0.6)]">
        <h3 className="text-lg font-semibold mb-4 text-white">24-Hour Forecast</h3>
        <div className="text-center text-slate-400 py-8">No forecast data available</div>
      </div>
    );
  }

  const chartData = forecastData.map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString('en-US', { hour: '2-digit' }),
    forecast: item.solar_power_kw,
  }));

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-[0_20px_50px_rgba(2,6,23,0.6)] text-slate-100">
      <h3 className="text-lg font-semibold mb-4 text-white">24-Hour Solar Forecast</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="time" stroke="#cbd5f5" />
          <YAxis label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }} stroke="#cbd5f5" />
          <Tooltip />
          <Line type="monotone" dataKey="forecast" stroke="#8b5cf6" name="Forecast (kW)" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ForecastChart;

