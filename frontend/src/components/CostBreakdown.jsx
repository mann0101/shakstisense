import React from 'react';

const CostBreakdown = ({ costData }) => {
  if (!costData) return null;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">Grid Cost</span>
        <span className="font-medium">₹{costData.grid_cost?.toFixed(2) || '0.00'}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">Solar Op Cost</span>
        <span className="font-medium">₹{costData.solar_op_cost?.toFixed(2) || '0.00'}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">Battery Cycle Cost</span>
        <span className="font-medium">₹{costData.battery_cycle_cost?.toFixed(2) || '0.00'}</span>
      </div>
      <div className="border-t pt-2 flex justify-between font-semibold">
        <span>Total Cost</span>
        <span>₹{costData.total_cost?.toFixed(2) || '0.00'}</span>
      </div>
    </div>
  );
};

export default CostBreakdown;

