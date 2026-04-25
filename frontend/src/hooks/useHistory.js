import { useQuery } from '@tanstack/react-query';
import { getHistory } from '../api';

export const useHistory = (minutes = 60, enabled = true) => {
  return useQuery({
    queryKey: ['history', minutes],
    queryFn: () => getHistory(minutes),
    enabled,
    refetchInterval: 60000, // Refetch every minute
    onError: (error) => {
      console.error('Error fetching history:', error);
    },
  });
};

