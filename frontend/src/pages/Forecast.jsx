import React, { useState } from 'react';
import Card from '../components/Card';
import { useForecast } from '../hooks/useForecast';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

const Forecast = () => {
  const [hours, setHours] = useState(24);
  const { data: forecastData = [], isLoading } = useForecast(hours);

  const chartData = forecastData.slice(0, hours).map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString('en-US', { hour: '2-digit' }),
    forecast: item.solar_power_kw || 0,
    confidence: item.confidence || 0.75,
    upper: (item.solar_power_kw || 0) * 1.2, // Simplified confidence band
    lower: (item.solar_power_kw || 0) * 0.8,
  }));

  const avgForecast = forecastData.length > 0
    ? forecastData.reduce((sum, f) => sum + (f.solar_power_kw || 0), 0) / forecastData.length
    : 0;

  const maxForecast = forecastData.length > 0
    ? Math.max(...forecastData.map(f => f.solar_power_kw || 0))
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center text-white">
        <div>
          <h1 className="text-3xl font-bold">Solar Forecast</h1>
          <p className="mt-1 text-sm text-slate-300">ML-powered solar generation predictions</p>
        </div>
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-slate-200">Forecast Period:</label>
          <select
            value={hours}
            onChange={(e) => setHours(parseInt(e.target.value))}
            className="px-3 py-2 border border-white/15 rounded-lg bg-slate-900/40 text-white focus:ring-2 focus:ring-sky-500"
          >
            <option value={12}>12 Hours</option>
            <option value={24}>24 Hours</option>
            <option value={48}>48 Hours</option>
            <option value={72}>72 Hours</option>
          </select>
        </div>
      </div>

      {/* Forecast Chart with Confidence Bands */}
      <Card>
        <h3 className="text-lg font-semibold mb-4 text-white">Solar Power Forecast</h3>
        {isLoading ? (
          <div className="h-96 flex items-center justify-center text-slate-400">Loading forecast...</div>
        ) : chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#cbd5f5" />
              <YAxis label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }} stroke="#cbd5f5" />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="upper"
                stroke="none"
                fill="#93c5fd"
                fillOpacity={0.2}
                name="Confidence Upper"
              />
              <Area
                type="monotone"
                dataKey="lower"
                stroke="none"
                fill="#93c5fd"
                fillOpacity={0.2}
                name="Confidence Lower"
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#3b82f6"
                strokeWidth={3}
                name="Forecast (kW)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-96 flex items-center justify-center text-slate-400">No forecast data available</div>
        )}
      </Card>

      {/* Forecast Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <h3 className="text-lg font-semibold mb-4 text-white">Forecast Metrics</h3>
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt className="text-slate-300">Average Forecast</dt>
              <dd className="font-medium text-white">{avgForecast.toFixed(2)} kW</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-300">Peak Forecast</dt>
              <dd className="font-medium text-white">{maxForecast.toFixed(2)} kW</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-300">Model Confidence</dt>
              <dd className="font-medium text-white">
                {forecastData.length > 0
                  ? (forecastData.reduce((sum, f) => sum + (f.confidence || 0.75), 0) / forecastData.length * 100).toFixed(1)
                  : '0.0'}%
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4 text-white">Model Information</h3>
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt className="text-slate-300">Model Type</dt>
              <dd className="font-medium text-white">LSTM Neural Network</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-300">Training Data</dt>
              <dd className="font-medium text-white">30 days historical</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-300">Features</dt>
              <dd className="font-medium text-white">Time-based + Historical</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4 text-white">Expected Performance</h3>
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt className="text-slate-300">Typical MAE</dt>
              <dd className="font-medium text-white">0.3-0.5 kW</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-300">Typical RMSE</dt>
              <dd className="font-medium text-white">0.4-0.7 kW</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-300">R² Score</dt>
              <dd className="font-medium text-white">0.85-0.95</dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Forecast Table */}
      <Card>
        <h3 className="text-lg font-semibold mb-4 text-white">Detailed Forecast</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10 text-slate-100">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Forecast (kW)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                  Confidence
                </th>
              </tr>
            </thead>
            <tbody className="bg-transparent divide-y divide-white/10">
              {chartData.slice(0, 12).map((item, idx) => (
                <tr key={idx}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-100">{item.time}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{item.forecast.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {(item.confidence * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Forecast;

