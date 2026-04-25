/**
 * ANALYTICS PAGE
 * Shows energy trends and source comparison
 * Battery and pie charts intentionally excluded
 */

import React, { useMemo, useState } from "react";
import Card from "../components/Card";
import { useHistory } from "../hooks/useHistory";
import TimeRangePicker from "../components/TimeRangePicker";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from "recharts";

const Analytics = () => {
  const [range, setRange] = useState("24h");

  const limitMap = {
    "24h": 24,
    "7d": 168,
    "30d": 720
  };

  const { data: history = [] } = useHistory(limitMap[range]);

  /**
   * Energy aggregation
   */
  const analytics = useMemo(() => {
    let solarEnergy = 0;
    let gridEnergy = 0;

    const trend = history.map(r => {
      const solarKw = r.solar_power_kw || 0;
      const gridKw = r.grid_import_kw || 0;

      solarEnergy += solarKw;

      if (solarKw === 0) {
        gridEnergy += gridKw;
      }

      return {
        time: new Date(r.timestamp).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit"
        }),
        solarEnergy: Number(solarEnergy.toFixed(2)),
        gridEnergy: Number(gridEnergy.toFixed(2))
      };
    });

    return {
      trend,
      totalSolar: solarEnergy,
      totalGrid: gridEnergy
    };
  }, [history]);

  const totalEnergy = analytics.totalSolar + analytics.totalGrid;

  const comparisonData = [
    {
      name: range === "24h" ? "Today" : range === "7d" ? "This Week" : "This Month",
      Solar: analytics.totalSolar,
      Grid: analytics.totalGrid
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Energy Analytics</h1>
          <p className="text-sm text-slate-300">
            Solar vs Grid energy trends
          </p>
        </div>

        <TimeRangePicker value={range} onChange={setRange} />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="text-sm text-slate-400">Solar Energy</div>
          <div className="text-2xl font-bold text-amber-400">
            {analytics.totalSolar.toFixed(2)} kWh
          </div>
        </Card>

        <Card>
          <div className="text-sm text-slate-400">Grid Energy</div>
          <div className="text-2xl font-bold text-red-400">
            {analytics.totalGrid.toFixed(2)} kWh
          </div>
        </Card>

        <Card>
          <div className="text-sm text-slate-400">Total Energy</div>
          <div className="text-2xl font-bold text-blue-400">
            {totalEnergy.toFixed(2)} kWh
          </div>
        </Card>

        <Card>
          <div className="text-sm text-slate-400">Solar Contribution</div>
          <div className="text-2xl font-bold text-green-400">
            {totalEnergy
              ? ((analytics.totalSolar / totalEnergy) * 100).toFixed(1)
              : 0}%
          </div>
        </Card>
      </div>

      {/* Line Chart */}
      <Card>
        <h3 className="text-lg font-semibold text-white mb-4">
          Energy Trend Over Time
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analytics.trend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="solarEnergy"
              stroke="#f59e0b"
              strokeWidth={3}
              name="Solar Energy"
            />
            <Line
              type="monotone"
              dataKey="gridEnergy"
              stroke="#ef4444"
              strokeWidth={3}
              name="Grid Energy"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Bar Comparison */}
      <Card>
        <h3 className="text-lg font-semibold text-white mb-4">
          Energy Source Comparison
        </h3>

        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Legend />
            <Bar dataKey="Solar" fill="#f59e0b" />
            <Bar dataKey="Grid" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Explanation */}
      <Card>
        <h3 className="text-lg font-semibold text-white mb-2">
          Analytics Insight
        </h3>
        <ul className="text-sm text-slate-300 space-y-1">
          <li>• Solar energy is prioritized whenever available</li>
          <li>• Grid power is used only during low or zero solar periods</li>
          <li>• Battery metrics are monitored in real time on the dashboard</li>
        </ul>
      </Card>
    </div>
  );
};

export default Analytics;
