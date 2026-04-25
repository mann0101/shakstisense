// Dummy energy data for demonstration

export const energyData = {
  solarEnergyKWh: 1.47,
  gridEnergyKWh: 0.16,
  solarUnitCost: 1.0,   // solar assumed free
  gridUnitCost: 7.5    // GIDC rate
};

export function calculateCost() {
  const solarCost =
    energyData.solarEnergyKWh * energyData.solarUnitCost;

  const gridCost =
    energyData.gridEnergyKWh * energyData.gridUnitCost;

  const totalCost = solarCost + gridCost;

  const savings = gridCost; // solar replaces grid

  return {
    solarCost,
    gridCost,
    totalCost,
    savings
  };
}
