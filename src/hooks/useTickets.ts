import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { fetchTicketById, fetchTicketsByStatus } from '@/lib/tickets';
import { supabase } from '@/lib/supabase';
import type { TicketStatus } from '@/lib/database.types';

export function ticketsQueryKey(locationId: string | null, status: TicketStatus) {
  return ['tickets', locationId, status] as const;
}

export function useTicketsByStatus(locationId: string | null, status: TicketStatus) {
  return useQuery({
    queryKey: ticketsQueryKey(locationId, status),
    queryFn: () => fetchTicketsByStatus(locationId as string, status),
    enabled: !!locationId,
  });
}

export function useTicket(ticketId: string | undefined) {
  return useQuery({
    queryKey: ['ticket', ticketId],
    queryFn: () => fetchTicketById(ticketId as string),
    enabled: !!ticketId,
  });
}

/**
 * Subscribes to realtime changes on `tickets` for the active location and
 * invalidates the relevant React Query caches so every screen (and every
 * device at the same location) updates live.
 */
export function useRealtimeTickets(locationId: string | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!locationId) return;

    const channel = supabase
      .channel(`tickets-location-${locationId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tickets', filter: `location_id=eq.${locationId}` },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['tickets', locationId] });
          const ticketId = (payload.new as { id?: string } | null)?.id ?? (payload.old as { id?: string } | null)?.id;
          if (ticketId) {
            queryClient.invalidateQueries({ queryKey: ['ticket', ticketId] });
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [locationId, queryClient]);
}
