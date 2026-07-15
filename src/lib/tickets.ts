import { supabase } from '@/lib/supabase';
import type { IntakeFormValues } from '@/lib/validation';
import type { Ticket, TicketStatus } from '@/lib/database.types';

/**
 * The single allowed forward path for a ticket. Transitions never skip a
 * step and never move backward — this keeps the *_at timestamps meaningful
 * for reporting later.
 */
const NEXT_STATUS: Record<TicketStatus, TicketStatus | null> = {
  received: 'parked',
  parked: 'requested',
  requested: 'ready',
  ready: 'closed',
  closed: null,
};

const TIMESTAMP_COLUMN: Record<TicketStatus, keyof Ticket | null> = {
  received: 'received_at',
  parked: 'parked_at',
  requested: 'requested_at',
  ready: 'ready_at',
  closed: 'closed_at',
};

export function getNextStatus(current: TicketStatus): TicketStatus | null {
  return NEXT_STATUS[current];
}

/**
 * The ONLY function allowed to change a ticket's status. Never update
 * `status` directly from a component — this is where SMS hooks (Twilio)
 * will attach once that integration is approved.
 */
export async function transitionTicket(ticketId: string, newStatus: TicketStatus): Promise<Ticket> {
  const timestampColumn = TIMESTAMP_COLUMN[newStatus];
  const update: Record<string, unknown> = { status: newStatus };
  if (timestampColumn) {
    update[timestampColumn] = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('tickets')
    .update(update)
    .eq('id', ticketId)
    .select()
    .single();

  if (error) throw error;
  return data as Ticket;
}

export async function fetchTicketsByStatus(locationId: string, status: TicketStatus): Promise<Ticket[]> {
  const { data, error } = await supabase
    .from('tickets')
    .select('*')
    .eq('location_id', locationId)
    .eq('status', status)
    .order('received_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Ticket[];
}

export async function fetchTicketById(ticketId: string): Promise<Ticket> {
  const { data, error } = await supabase.from('tickets').select('*').eq('id', ticketId).single();
  if (error) throw error;
  return data as Ticket;
}

export async function searchTickets(locationId: string, query: string): Promise<Ticket[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const { data, error } = await supabase
    .from('tickets')
    .select('*')
    .eq('location_id', locationId)
    .or(`ticket_number.ilike.%${trimmed}%,license_plate.ilike.%${trimmed}%`)
    .order('received_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  return (data ?? []) as Ticket[];
}

export interface CreateTicketInput extends IntakeFormValues {
  locationId: string;
  receivedBy: string | null;
}

export async function createTicket(input: CreateTicketInput): Promise<Ticket> {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('tickets')
    .insert({
      ticket_number: input.ticketNumber,
      mobile_number: input.mobileNumber || null,
      license_plate: input.licensePlate || null,
      make: input.make || null,
      vehicle_type: input.vehicleType || null,
      color: input.color || null,
      damage_noted: input.damageNoted,
      damage_notes: input.damageNotes || null,
      photo_urls: input.photoUrls,
      location_id: input.locationId,
      received_by: input.receivedBy,
      status: 'received',
      received_at: now,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Ticket;
}
