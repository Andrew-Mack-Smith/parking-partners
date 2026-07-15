import { useRouter } from 'expo-router';
import { useCallback } from 'react';

export function useTicketListNavigation() {
  const router = useRouter();
  return useCallback(
    (ticketId: string) => {
      router.push({ pathname: '/ticket/[id]', params: { id: ticketId } });
    },
    [router],
  );
}
