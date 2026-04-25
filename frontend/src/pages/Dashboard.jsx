/**
 * OVERVIEW DASHBOARD - Main Dashboard Page
 * 
 * This is the main overview page showing:
 * - Key metrics (Solar Power, Grid Import, Battery SOC, Cost, Alerts)
 * - Quick navigation to other modules
 * - Simple status indicators
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import MetricCard from '../components/MetricCard';
import Card from '../components/Card';
import { useLiveReadings } from '../hooks/useLiveReadings';
import { useHistory } from '../hooks/useHistory';
import { useCostAnalytics } from '../hooks/useCostAnalytics';
import { useAlerts } from '../hooks/useAlerts';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { energyData, calculateCost } from "../data/energyData";

const Dashboard = () => {
  const navigate = useNavigate();
  const { reading, isConnected, error } = useLiveReadings(2000);
  const { data: history = [] } = useHistory(60);
  const { data: costData } = useCostAnalytics('24h');
  const { data: alerts = [] } = useAlerts(false);

  // Prepare sparkline data for metric cards
  const last24hData = history.slice(-24).map(r => r.solar_power_kw || 0);
  const gridData = history.slice(-24).map(r => r.grid_import_kw || 0);

  // Calculate key metrics
  const solarKw = reading?.solar_power_kw?.toFixed(2) || '0.00';
  const gridKw = reading?.grid_import_kw?.toFixed(2) || '0.00';
  const batterySOC = reading?.battery_soc_pct?.toFixed(1) || '0.0';


  // Current Cost Rate (Instantaneous) = (Solar * 1) + (Grid * 7.5)
  // This matches the logic requested by the user: 
  // Solar is 1 rs/unit, Grid is 7.5 rs/unit.
  // Since reading values are in kW, and Cost is per kWh, the instantaneous rate is ₹/hr.
  const currentCostValue = (
    (reading?.solar_power_kw || 0) * 1.0 +
    (reading?.grid_import_kw || 0) * 7.5
  );
  const currentCost = currentCostValue.toFixed(2);
  const alertsCount = alerts.length;

  // Chart data for last 24h
  const chartData = history.slice(-24).map((r) => ({
    time: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    solar: r.solar_power_kw || 0,
    grid: r.grid_import_kw || 0,
  }));

  return (
    <div className="space-y-6">
      {/* Hero Section with Image */}
      <div className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl mb-8">
        {/* Background Image - You can replace this with your own image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1509391366360-2e959784a276?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')`,
            // Alternative: Use a local image by placing it in public/images/hero-solar.jpg
            // backgroundImage: `url('/images/hero-solar.jpg')`,
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-800/80 to-slate-900/90"></div>

          {/* Animated gradient overlay for visual appeal */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 via-transparent to-blue-500/20 animate-pulse"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 h-full flex flex-col justify-center items-start px-6 md:px-12 lg:px-16">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-5xl animate-pulse">☀️</div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white drop-shadow-2xl">
                ShaktiSense
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-slate-200 mb-2 font-semibold drop-shadow-lg">
              Solar Microgrid Intelligence System
            </p>
            <p className="text-base md:text-lg text-slate-300 mb-6 drop-shadow-md">
              Real-time monitoring, analytics, and intelligent energy management for your solar microgrid
            </p>

            {/* Key Stats Overlay */}
            <div className="flex flex-wrap gap-4 mt-6">
              <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20">
                <div className="text-xs text-slate-300 mb-1">Solar Power</div>
                <div className="text-2xl font-bold text-amber-400">{solarKw} kW</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20">
                <div className="text-xs text-slate-300 mb-1">Battery SOC</div>
                <div className="text-2xl font-bold text-blue-400">{batterySOC}%</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20">
                <div className="text-xs text-slate-300 mb-1">Current Cost</div>
                <div className="text-2xl font-bold text-green-400">₹{currentCost}/hr</div>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-amber-400/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-40 h-40 bg-blue-400/20 rounded-full blur-3xl"></div>
      </div>

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Overview Dashboard</h1>
        <p className="mt-1 text-sm text-slate-300">Solar Microgrid Intelligence System - Real-time monitoring</p>
      </div>

      {/* Connection Status */}
      {!isConnected && (
        <Card>
          <div className="flex items-center space-x-3 text-red-400">
            <span className="text-xl">⚠️</span>
            <div>
              <h3 className="font-semibold">Backend Not Connected</h3>
              <p className="text-sm text-slate-300">
                Cannot connect to backend API. Please start the backend server.
                {error && <span className="block mt-1 text-xs">Error: {error}</span>}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          title="Solar Power"
          value={solarKw}
          unit="kW"
          icon="☀️"
          color="yellow"
          sparklineData={last24hData}
          tooltip="Current solar panel output"
        />
        <MetricCard
          title="Grid Import"
          value={gridKw}
          unit="kW"
          icon="🔌"
          color="orange"
          sparklineData={gridData}
          tooltip="Power drawn from grid (GIDC)"
        />
        <MetricCard
          title="Battery SOC"
          value={batterySOC}
          unit="%"
          icon="🔋"
          color="blue"
          tooltip="Battery state of charge"
        />
        <MetricCard
          title="Current Cost"
          value={currentCost}
          unit="₹/hr"
          icon="💰"
          color="purple"
          tooltip="Estimated hourly energy cost"
        />
        <MetricCard
          title="Active Alerts"
          value={alertsCount}
          unit=""
          icon="🚨"
          color={alertsCount > 0 ? 'red' : 'green'}
          tooltip="Number of unresolved alerts"
          onClick={() => navigate('/alerts')}
          className="cursor-pointer"
        />
      </div>

      {/* Quick Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Solar Production Chart */}
        <Card>
          <h3 className="text-lg font-semibold mb-4 text-white">Last 24 Hours - Solar Production</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="time"
                  stroke="#9ca3af"
                  style={{ fontSize: '12px' }}
                />
                <YAxis
                  label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }}
                  stroke="#9ca3af"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="solar"
                  stroke="#f59e0b"
                  name="Solar (kW)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">No data available</div>
          )}
        </Card>

        {/* Grid Import Chart */}
        <Card>
          <h3 className="text-lg font-semibold mb-4 text-white">Last 24 Hours - Grid Import</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="time"
                  stroke="#9ca3af"
                  style={{ fontSize: '12px' }}
                />
                <YAxis
                  label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }}
                  stroke="#9ca3af"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="grid"
                  stroke="#ef4444"
                  name="Grid Import (kW)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">No data available</div>
          )}
        </Card>
      </div>

      {/* Quick Navigation */}
      <Card>
        <h3 className="text-lg font-semibold mb-4 text-white">Quick Navigation</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/analytics')}
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 text-white font-semibold shadow-lg hover:scale-[1.02] transition-transform"
          >
            📈 Analytics
          </button>
          <button
            onClick={() => navigate('/costs')}
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-white font-semibold shadow-lg hover:scale-[1.02] transition-transform"
          >
            💰 Cost Analysis
          </button>
          <button
            onClick={() => navigate('/alerts')}
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 text-white font-semibold shadow-lg hover:scale-[1.02] transition-transform"
          >
            🚨 Alerts
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-semibold shadow-lg hover:scale-[1.02] transition-transform"
          >
            🔄 Refresh
          </button>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
