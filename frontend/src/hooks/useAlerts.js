import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAlerts, resolveAlert } from '../api';

export const useAlerts = (resolved = null) => {
  return useQuery({
    queryKey: ['alerts', resolved],
    queryFn: () => getAlerts(resolved),
    refetchInterval: 10000, // Refetch every 10 seconds
    select: (data) => {
      // Handle both array and object response formats
      if (Array.isArray(data)) return data;
      return data?.alerts || [];
    },
  });
};

export const useResolveAlert = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: resolveAlert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
};

