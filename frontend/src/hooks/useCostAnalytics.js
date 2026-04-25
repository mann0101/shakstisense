import { useQuery } from '@tanstack/react-query';
import { getCostAnalytics } from '../api';

export const useCostAnalytics = (range = '24h', enabled = true) => {
  return useQuery({
    queryKey: ['costAnalytics', range],
    queryFn: () => getCostAnalytics(range),
    enabled,
    refetchInterval: 60000, // Refetch every minute
  });
};

