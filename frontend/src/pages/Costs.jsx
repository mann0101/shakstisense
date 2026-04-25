import React, { useState, useMemo } from "react";
import Card from "../components/Card";
import { energyData, calculateCost } from "../data/energyData";
// import { useCostAnalytics } from '../hooks/useCostAnalytics';
import { useHistory } from '../hooks/useHistory';

/* ---------- Cost Period Card ---------- */
const CostPeriodCard = ({ title, data, isLoading }) => {
  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <div className="h-4 bg-slate-700 rounded w-1/3 mb-4"></div>
        <div className="h-8 bg-slate-700 rounded w-1/2 mb-2"></div>
        <div className="h-4 bg-slate-700 rounded w-2/3"></div>
      </Card>
    );
  }

  const { total_cost = 0, savings = 0 } = data || {};

  return (
    <Card>
      <div className="text-sm text-slate-400 mb-1">{title}</div>
      <div className="flex justify-between items-end">
        <div>
          <div className="text-2xl font-bold text-white">
            ₹{Number(total_cost).toFixed(2)}
          </div>
          <div className="text-xs text-slate-500 mt-1">Total Cost</div>
        </div>
        <div className="text-right">
          <div className="text-lg font-semibold text-green-400">
            ₹{Number(savings).toFixed(2)}
          </div>
          <div className="text-xs text-green-500/80">Saved</div>
        </div>
      </div>
    </Card>
  );
};

/* ---------- Cost Analytics Overview ---------- */
const CostAnalyticsOverview = () => {
  // Logic matches Analytics.jsx for consistency
  const limitMap = {
    "24h": 24,
    "7d": 168,
    "30d": 720
  };

  const { data: history24h = [] } = useHistory(limitMap["24h"]);
  const { data: history7d = [] } = useHistory(limitMap["7d"]);
  const { data: history30d = [] } = useHistory(limitMap["30d"]);

  // Calculation function using energyData prices
  const calculatePeriodCost = (historyData) => {
    let solarEnergy = 0;
    let gridEnergy = 0;

    // Summing kW directly (as per Analytics.jsx logic)
    historyData.forEach(r => {
      const solarKw = r.solar_power_kw || 0;
      const gridKw = r.grid_import_kw || 0;
      solarEnergy += solarKw;
      if (solarKw === 0) {
        gridEnergy += gridKw;
      }
    });

    const totalSolarCost = solarEnergy * energyData.solarUnitCost;
    const totalGridCost = gridEnergy * energyData.gridUnitCost;
    const totalCost = totalSolarCost + totalGridCost;

    // Projected Grid Only Cost (if all energy came from grid)
    const totalEnergy = solarEnergy + gridEnergy;
    const gridOnlyCost = totalEnergy * energyData.gridUnitCost;
    const savings = gridOnlyCost - totalCost;

    return {
      total_cost: totalCost,
      savings: savings > 0 ? savings : 0
    };
  };

  const cost24h = calculatePeriodCost(history24h);
  const cost7d = calculatePeriodCost(history7d);
  const cost30d = calculatePeriodCost(history30d);

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-4">Cost Intelligence</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* We format data to match what CostPeriodCard expects */}
        <CostPeriodCard title="Last 24 Hours" data={cost24h} isLoading={false} />
        <CostPeriodCard title="Last 7 Days" data={cost7d} isLoading={false} />
        <CostPeriodCard title="Last 30 Days" data={cost30d} isLoading={false} />
      </div>
    </div>
  );
};

/* ---------- MAIN PAGE ---------- */
const Costs = () => {
  /* ---- Live Cost (Dummy Data) ---- */
  const cost = calculateCost();

  /* ---- Simulation State ---- */
  const [sim, setSim] = useState({
    solarEnergy: energyData.solarEnergyKWh,
    gridEnergy: energyData.gridEnergyKWh,
    solarUnitCost: energyData.solarUnitCost,
    gridUnitCost: energyData.gridUnitCost,
  });

  const simResult = useMemo(() => {
    const solarCost = sim.solarEnergy * sim.solarUnitCost;
    const gridCost = sim.gridEnergy * sim.gridUnitCost;
    const totalCost = solarCost + gridCost;
    const gridOnlyCost = (sim.solarEnergy + sim.gridEnergy) * sim.gridUnitCost;
    const savings = gridOnlyCost - totalCost;

    return { solarCost, gridCost, totalCost, gridOnlyCost, savings };
  }, [sim]);

  return (
    <div className="space-y-6">

      {/* Cost Analytics Overview (24h, 7d, 30d) */}
      <CostAnalyticsOverview />
      <Card>
        <h3 className="text-lg font-semibold text-white mb-2">
          Cost Simulation Tool
        </h3>
        <p className="text-sm text-slate-400">
          Simulate different solar and grid usage scenarios.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="space-y-3">
            {[
              ["Solar units (kWh)", "solarEnergy"],
              ["Grid units (kWh)", "gridEnergy"],
              ["Solar unit cost (₹)", "solarUnitCost"],
              ["Grid unit cost (₹)", "gridUnitCost"],
            ].map(([label, key]) => (
              <div key={key}>
                <label className="text-sm text-slate-300">{label}</label>
                <input
                  type="number"
                  step="0.1"
                  value={sim[key]}
                  onChange={(e) =>
                    setSim({ ...sim, [key]: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/60 text-white"
                />
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-slate-950/40 rounded-lg">
              <div className="text-xs text-slate-400">Total Cost</div>
              <div className="text-2xl font-bold text-white">
                ₹{simResult.totalCost.toFixed(2)}
              </div>
            </div>

            <div className="p-4 bg-slate-950/40 rounded-lg">
              <div className="text-xs text-slate-400">Grid-only Cost</div>
              <div className="text-2xl font-bold text-slate-300">
                ₹{simResult.gridOnlyCost.toFixed(2)}
              </div>
            </div>

            <div className="p-4 bg-green-950/40 rounded-lg border border-green-500/40">
              <div className="text-xs text-green-300">Savings</div>
              <div className="text-2xl font-bold text-green-400">
                ₹{simResult.savings.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Costs;
