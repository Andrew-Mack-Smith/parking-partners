import { useQuery } from '@tanstack/react-query';

import { fetchLocations } from '@/lib/locations';

export function useLocations() {
  return useQuery({
    queryKey: ['locations'],
    queryFn: fetchLocations,
  });
}
