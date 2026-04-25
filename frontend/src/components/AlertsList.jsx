import React from 'react';
import { useResolveAlert } from '../hooks/useAlerts';

const AlertsList = ({ alerts = [] }) => {
  const resolveMutation = useResolveAlert();

  const handleResolve = async (alertId) => {
    await resolveMutation.mutateAsync(alertId);
  };

  if (alerts.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        No active alerts
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`p-4 rounded-2xl border transition ${
            alert.resolved
              ? 'bg-slate-900/40 border-white/5 text-slate-300 opacity-70'
              : 'bg-rose-500/10 border-rose-400/40 text-slate-50 shadow-[0_12px_35px_rgba(244,63,94,0.25)]'
          }`}
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-xl border ${
                    alert.alert_type === 'anomaly'
                      ? 'bg-rose-500/20 border-rose-400/60 text-rose-100'
                      : alert.alert_type === 'dropout'
                      ? 'bg-amber-400/20 border-amber-300/60 text-amber-50'
                      : 'bg-emerald-400/20 border-emerald-300/60 text-emerald-50'
                  }`}
                >
                  {alert.alert_type}
                </span>
                {alert.resolved && (
                  <span className="px-2 py-1 text-xs font-semibold rounded-xl bg-emerald-500/20 text-emerald-100 border border-emerald-400/40">
                    Resolved
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-100">{alert.message}</p>
              <p className="text-xs text-slate-400 mt-1">
                {new Date(alert.timestamp).toLocaleString()}
              </p>
            </div>
            {!alert.resolved && (
              <button
                onClick={() => handleResolve(alert.id)}
                className="ml-4 px-3 py-1 text-sm rounded-full bg-emerald-500/80 text-slate-900 font-semibold hover:bg-emerald-400 transition"
              >
                Resolve
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertsList;
