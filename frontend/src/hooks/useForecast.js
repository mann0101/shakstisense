import { useQuery } from '@tanstack/react-query';
import { getForecast } from '../api';

/**
 * useForecast
 *
 * Adapts the ML prediction API response (`/api/prediction/solar`)
 * into the simple array shape expected by the legacy `Forecast` page.
 *
 * Backend returns an object:
 *   {
 *     forecast: [
 *       { timestamp, forecast_kw, confidence, ... },
 *       ...
 *     ],
 *     metrics: { ... },
 *     ...
 *   }
 *
 * The `Forecast.jsx` UI expects:
 *   [{ timestamp, solar_power_kw, confidence }]
 */
export const useForecast = (hours = 24, enabled = true) => {
  return useQuery({
    queryKey: ['forecast', hours],
    queryFn: async () => {
      const res = await getForecast(hours);
      const raw = res?.forecast ?? [];

      return raw.map((item) => ({
        timestamp: item.timestamp,
        // Map ML forecast (kW) into the legacy field
        solar_power_kw: item.forecast_kw ?? 0,
        // Backend confidence is percentage (e.g. 80.0);
        // `Forecast.jsx` multiplies by 100 again, so convert to 0‑1.
        confidence:
          typeof item.confidence === 'number'
            ? item.confidence / 100
            : 0.75,
      }));
    },
    enabled,
    refetchInterval: 300000, // Refetch every 5 minutes
  });
};

