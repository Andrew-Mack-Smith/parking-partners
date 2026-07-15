import { Pressable, StyleSheet, View } from 'react-native';

import { StatusPill } from '@/components/status-pill';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { Ticket } from '@/lib/database.types';

function timeAgo(isoDate: string | null): string {
  if (!isoDate) return '';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function TicketListItem({ ticket, onPress }: { ticket: Ticket; onPress: () => void }) {
  const subtitleParts = [ticket.make, ticket.color, ticket.vehicle_type].filter(Boolean);

  return (
    <Pressable onPress={onPress}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.header}>
          <ThemedText type="smallBold">#{ticket.ticket_number}</ThemedText>
          <StatusPill status={ticket.status} />
        </View>
        {subtitleParts.length > 0 ? (
          <ThemedText themeColor="textSecondary" type="small">
            {subtitleParts.join(' · ')}
          </ThemedText>
        ) : null}
        {ticket.license_plate ? (
          <ThemedText themeColor="textSecondary" type="small">
            Plate: {ticket.license_plate}
          </ThemedText>
        ) : null}
        <ThemedText themeColor="textSecondary" type="small">
          {timeAgo(ticket.received_at)}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
});
