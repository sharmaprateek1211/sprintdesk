import { useQuery } from '@tanstack/react-query';
import { getMockData } from '../api/data';

export const useMockData = () => {
  return useQuery({
    queryKey: ['mock-data'],
    queryFn: getMockData,
    staleTime: Infinity,
  });
};