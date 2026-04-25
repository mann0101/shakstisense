import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { useLiveReadings } from '../hooks/useLiveReadings';
import { useWebSocket } from '../hooks/useWebSocket';
import { triggerMockDropout } from '../api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const Live = () => {
  // Try WebSocket first, fallback to polling
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  const { data: wsReading, isConnected: wsConnected } = useWebSocket(API_URL);
  const { reading: pollReading, isConnected: pollConnected } = useLiveReadings(1000);
  
  // Use WebSocket data if available, otherwise use polling
  const reading = wsReading || pollReading;
  const isConnected = wsConnected || pollConnected;
  
  const [history, setHistory] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    if (reading) {
      setHistory((prev) => {
        const updated = [...prev, reading];
        return updated.slice(-60); // Keep last 60 readings
      });
    }
  }, [reading]);

  const handleSimulateDropout = async () => {
    setIsSimulating(true);
    try {
      await triggerMockDropout();
      setTimeout(() => setIsSimulating(false), 2000);
    } catch (error) {
      console.error('Error triggering dropout:', error);
      setIsSimulating(false);
    }
  };

  const chartData = history.map((r, idx) => ({
    time: new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    solar: r.solar_power_kw || 0,
    grid: r.grid_import_kw || 0,
    battery: (r.battery_soc_pct || 0) / 10, // Scale for visibility
    inverter: r.inverter_power_kw || 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Live Monitor</h1>
          <p className="mt-1 text-sm text-gray-500">Real-time solar microgrid monitoring</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className={`flex items-center ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
            <div className={`w-3 h-3 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
            <span className="text-sm font-medium">{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
          <button
            onClick={handleSimulateDropout}
            disabled={isSimulating}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSimulating ? 'Simulating...' : 'Simulate Dropout'}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="text-sm text-gray-500 mb-1">Solar Power</div>
          <div className="text-2xl font-bold text-yellow-600">
            {reading?.solar_power_kw?.toFixed(2) || '0.00'} kW
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-500 mb-1">Inverter Power</div>
          <div className="text-2xl font-bold text-green-600">
            {reading?.inverter_power_kw?.toFixed(2) || '0.00'} kW
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-500 mb-1">Battery SOC</div>
          <div className="text-2xl font-bold text-blue-600">
            {reading?.battery_soc_pct?.toFixed(1) || '0.0'}%
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-500 mb-1">Grid Import</div>
          <div className="text-2xl font-bold text-orange-600">
            {reading?.grid_import_kw?.toFixed(2) || '0.00'} kW
          </div>
        </Card>
      </div>

      {/* Live Chart */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Live Power Flow</h3>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="solar"
                stroke="#f59e0b"
                name="Solar (kW)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="inverter"
                stroke="#10b981"
                name="Inverter (kW)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="grid"
                stroke="#ef4444"
                name="Grid Import (kW)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="battery"
                stroke="#3b82f6"
                name="Battery SOC (x10%)"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-96 flex items-center justify-center text-gray-500">
            Waiting for data...
          </div>
        )}
      </Card>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold mb-4">Solar Panel Details</h3>
          <dl className="space-y-2">
            <div className="flex justify-between">
              <dt className="text-gray-500">Voltage</dt>
              <dd className="font-medium">{reading?.solar_voltage?.toFixed(1) || '0.0'} V</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Current</dt>
              <dd className="font-medium">{reading?.solar_current_a?.toFixed(2) || '0.00'} A</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Power</dt>
              <dd className="font-medium">{reading?.solar_power_kw?.toFixed(2) || '0.00'} kW</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4">Battery Details</h3>
          <dl className="space-y-2">
            <div className="flex justify-between">
              <dt className="text-gray-500">State of Charge</dt>
              <dd className="font-medium">{reading?.battery_soc_pct?.toFixed(1) || '0.0'}%</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Voltage</dt>
              <dd className="font-medium">{reading?.battery_voltage?.toFixed(1) || '0.0'} V</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Current</dt>
              <dd className="font-medium">
                {reading?.battery_current_a?.toFixed(2) || '0.00'} A
                {reading?.battery_current_a < 0 && <span className="text-green-600 ml-1">(Charging)</span>}
                {reading?.battery_current_a > 0 && <span className="text-red-600 ml-1">(Discharging)</span>}
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
};

export default Live;

