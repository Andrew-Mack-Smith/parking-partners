/**
 * Hand-written types mirroring the Supabase schema in `supabase/migrations`.
 * If the schema changes, update this file to match.
 */

export type TicketStatus = 'received' | 'parked' | 'requested' | 'ready' | 'closed';

export type ProfileRole = 'attendant' | 'manager';

export interface Location {
  id: string;
  name: string;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  role: ProfileRole;
  location_id: string | null;
}

export interface Ticket {
  id: string;
  ticket_number: string;
  status: TicketStatus;
  mobile_number: string | null;
  license_plate: string | null;
  make: string | null;
  vehicle_type: string | null;
  color: string | null;
  damage_noted: boolean;
  damage_notes: string | null;
  photo_urls: string[];
  location_id: string;
  received_by: string | null;
  received_at: string | null;
  parked_at: string | null;
  requested_at: string | null;
  ready_at: string | null;
  closed_at: string | null;
}

export interface Database {
  public: {
    Tables: {
      locations: {
        Row: Location;
        Insert: Partial<Location> & { name: string };
        Update: Partial<Location>;
        Relationships: [];
      };
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; full_name: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      tickets: {
        Row: Ticket;
        Insert: Partial<Ticket> & { ticket_number: string; location_id: string };
        Update: Partial<Ticket>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
