/**
 * ALERT ENGINE - Alert Management Page
 * 
 * This page displays alerts from the simple rule-based alert engine.
 * 
 * ALERT RULE:
 * - If solar_generation < threshold AND grid_usage > 0
 *   → Trigger alert: "Solar generation dropped. System is now using GIDC power."
 * 
 * Features:
 * - View all alerts (active and resolved)
 * - Filter by status and type
 * - Resolve alerts
 * - Test alert system with mock dropout
 */

import React, { useState } from 'react';
import Card from '../components/Card';
import { useAlerts, useResolveAlert } from '../hooks/useAlerts';
import { triggerMockDropout } from '../api';

const Alerts = () => {
  const [filter, setFilter] = useState({ resolved: null, type: 'all' });
  const { data: alerts = [], isLoading } = useAlerts(filter.resolved);
  const resolveMutation = useResolveAlert();
  const [isTriggering, setIsTriggering] = useState(false);

  // Handle both array and object response formats
  const alertsList = Array.isArray(alerts) ? alerts : (alerts?.alerts || []);
  
  const filteredAlerts = filter.type === 'all'
    ? alertsList
    : alertsList.filter(a => a.alert_type === filter.type);

  const handleResolve = async (alertId) => {
    await resolveMutation.mutateAsync(alertId);
  };

  const handleTriggerDropout = async () => {
    setIsTriggering(true);
    try {
      await triggerMockDropout();
      setTimeout(() => setIsTriggering(false), 2000);
    } catch (error) {
      console.error('Error triggering dropout:', error);
      setIsTriggering(false);
    }
  };

  const getSeverityColor = (type) => {
    switch (type) {
      case 'solar_dropout':
        return 'bg-amber-400/15 border border-amber-300/40 text-amber-100';
      case 'dropout':
        return 'bg-amber-400/15 border border-amber-300/40 text-amber-100';
      default:
        return 'bg-emerald-400/15 border border-emerald-300/40 text-emerald-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center text-white">
        <div>
          <h1 className="text-3xl font-bold">Alerts</h1>
          <p className="mt-1 text-sm text-slate-300">Rule-based alert system for solar microgrid monitoring</p>
        </div>
        <button
          onClick={handleTriggerDropout}
          disabled={isTriggering}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-semibold shadow-lg hover:shadow-rose-500/40 transition disabled:opacity-50"
        >
          {isTriggering ? 'Triggering...' : 'Test Alert (Simulate Dropout)'}
        </button>
      </div>

      {/* Alert Rule Explanation */}
      <Card>
        <h3 className="text-lg font-semibold mb-3 text-white">Alert Rule</h3>
        <div className="bg-slate-950/40 border border-white/10 p-4 rounded-xl">
          <p className="text-slate-200 text-sm">
            <strong className="text-white">Condition:</strong> If solar generation drops below 0.5 kW AND system is using grid power
          </p>
          <p className="text-slate-200 text-sm mt-2">
            <strong className="text-white">Alert Message:</strong> "Solar generation dropped. System is now using GIDC power."
          </p>
        </div>
      </Card>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Status</label>
            <select
              value={filter.resolved === null ? 'all' : filter.resolved ? 'resolved' : 'active'}
              onChange={(e) => {
                const value = e.target.value;
                setFilter({
                  ...filter,
                  resolved: value === 'all' ? null : value === 'resolved',
                });
              }}
              className="w-full px-3 py-2 border border-white/15 rounded-lg bg-slate-900/40 text-white focus:ring-2 focus:ring-sky-500"
            >
              <option value="all">All Alerts</option>
              <option value="active">Active Only</option>
              <option value="resolved">Resolved Only</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Type</label>
            <select
              value={filter.type}
              onChange={(e) => setFilter({ ...filter, type: e.target.value })}
              className="w-full px-3 py-2 border border-white/15 rounded-lg bg-slate-900/40 text-white focus:ring-2 focus:ring-sky-500"
            >
              <option value="all">All Types</option>
              <option value="solar_dropout">Solar Dropout</option>
              <option value="dropout">Dropout</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setFilter({ resolved: null, type: 'all' })}
              className="w-full px-4 py-2 bg-white/10 text-slate-100 rounded-lg hover:bg-white/20 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </Card>

      {/* Alerts Table */}
      <Card>
        {isLoading ? (
          <div className="text-center py-8 text-slate-400">Loading alerts...</div>
        ) : filteredAlerts.length === 0 ? (
          <div className="text-center py-8 text-slate-400">No alerts found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-slate-100">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Message
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-transparent divide-y divide-white/10">
                {filteredAlerts.map((alert) => (
                  <tr key={alert.id} className={alert.resolved ? 'opacity-60' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-100">
                      {new Date(alert.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${getSeverityColor(alert.alert_type)}`}>
                        {alert.alert_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-100">{alert.message}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {alert.resolved ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded bg-emerald-400/20 text-emerald-100 border border-emerald-400/40">
                          Resolved
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-semibold rounded bg-rose-400/20 text-rose-100 border border-rose-400/40">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {!alert.resolved && (
                        <button
                          onClick={() => handleResolve(alert.id)}
                          className="text-emerald-300 hover:text-emerald-100"
                        >
                          Resolve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="text-sm text-slate-300 mb-1">Total Alerts</div>
          <div className="text-2xl font-bold text-white">{alertsList.length}</div>
        </Card>
        <Card>
          <div className="text-sm text-slate-300 mb-1">Active Alerts</div>
          <div className="text-2xl font-bold text-rose-300">
            {alertsList.filter(a => !a.resolved).length}
          </div>
        </Card>
        <Card>
          <div className="text-sm text-slate-300 mb-1">Resolved Alerts</div>
          <div className="text-2xl font-bold text-emerald-300">
            {alertsList.filter(a => a.resolved).length}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Alerts;
