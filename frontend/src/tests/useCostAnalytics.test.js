import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCostAnalytics } from '../hooks/useCostAnalytics';
import * as api from '../api';

// Mock the API
vi.mock('../api', () => ({
  getCostAnalytics: vi.fn(),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useCostAnalytics', () => {
  it('should fetch cost analytics data', async () => {
    const mockData = {
      total_cost: 45.67,
      savings: 28.5,
      grid_energy_kwh: 10.0,
      solar_energy_kwh: 94.0,
    };

    api.getCostAnalytics.mockResolvedValue(mockData);

    const { result } = renderHook(() => useCostAnalytics('24h'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockData);
    expect(api.getCostAnalytics).toHaveBeenCalledWith('24h');
  });
});

