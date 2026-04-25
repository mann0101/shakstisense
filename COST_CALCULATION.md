# Cost Calculation Logic

This document explains how the "Energy Cost Intelligence" and "Cost Analytics" systems calculate financial metrics in the application.

## Overview

The cost calculation logic is designed to align consistently with the **Energy Analytics** dashboard. It processes historical sensor readings to estimate costs over specific timeframes (24 Hours, 7 Days, 30 Days).

## Data Sources

The calculations rely on two primary data sources:

1.  **Historical Sensor Data** (`useHistory` hook):
    *   Fetches sequential energy readings from the backend simulator.
    *   **24 Hours**: Uses the last 24 data samples.
    *   **7 Days**: Uses the last 168 data samples.
    *   **30 Days**: Uses the last 720 data samples.

2.  **Unit Costs** (`energyData.js`):
    *   **Solar Unit Cost**: ₹1.00 / unit (Assumed maintenance/operational cost).
    *   **Grid Unit Cost**: ₹7.50 / unit (Standard GIDC rate).

## Calculation Formula

The total cost is derived by summing the power usage from each data sample and multiplying by the respective unit cost.

### 1. Energy Aggregation
The system iterates through every data point in the requested timeframe:

*   **Solar Energy**: Sum of all `solar_power_kw` readings.
*   **Grid Energy**: Sum of all `grid_import_kw` readings *only when solar power is 0*.
    *   *Note: This logic prioritizes solar usage; grid is assumed to be used only when solar is unavailable, per the Analytics page logic.*

### 2. Financial Metrics

Once the total Solar and Grid energy (in terms of sample accumulation) are determined, the costs are calculated as follows:

```math
Total Cost = (Total Solar Energy × Solar Unit Cost) + (Total Grid Energy × Grid Unit Cost)
```

### 3. Savings Calculation

Savings are calculated by comparing the actual total cost against a hypothetical scenario where **only** the grid was used for all energy needs.

```math
Grid Only Cost = (Total Solar Energy + Total Grid Energy) × Grid Unit Cost
Savings = Grid Only Cost - Total Cost
```

## Consistency

This method ensures that the numbers shown in the **Cost Intelligence** cards match the trends and totals displayed on the **Energy Analytics** graphs, providing a unified view of the system's performance.
