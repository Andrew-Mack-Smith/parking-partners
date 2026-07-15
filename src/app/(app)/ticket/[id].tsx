import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { StatusPill } from '@/components/status-pill';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTicket } from '@/hooks/useTickets';
import { getNextStatus, transitionTicket } from '@/lib/tickets';
import type { TicketStatus } from '@/lib/database.types';

const ACTION_LABEL: Record<TicketStatus, string | null> = {
  received: 'Park',
  parked: 'Request',
  requested: 'Mark Ready',
  ready: 'Close / Complete',
  closed: null,
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <ThemedText themeColor="textSecondary" type="small">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}

export default function TicketDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: ticket, isLoading, refetch } = useTicket(id);
  const [transitioning, setTransitioning] = useState(false);

  if (isLoading || !ticket) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText themeColor="textSecondary">Loading ticket...</ThemedText>
      </ThemedView>
    );
  }

  const nextStatus = getNextStatus(ticket.status);
  const actionLabel = ACTION_LABEL[ticket.status];

  async function handleAction() {
    if (!ticket || !nextStatus) return;
    setTransitioning(true);
    try {
      await transitionTicket(ticket.id, nextStatus);
      await refetch();
      if (nextStatus === 'closed') {
        router.back();
      }
    } catch (error) {
      Alert.alert('Could not update ticket', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setTransitioning(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.ticketNumber}>
          #{ticket.ticket_number}
        </ThemedText>
        <StatusPill status={ticket.status} />
      </ThemedView>

      {ticket.photo_urls.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoScroll}>
          {ticket.photo_urls.map((url) => (
            <Image key={url} source={{ uri: url }} style={styles.photo} contentFit="cover" />
          ))}
        </ScrollView>
      ) : null}

      <ThemedView type="backgroundElement" style={styles.card}>
        <DetailRow label="Make" value={ticket.make ?? '—'} />
        <DetailRow label="Type" value={ticket.vehicle_type ?? '—'} />
        <DetailRow label="Color" value={ticket.color ?? '—'} />
        <DetailRow label="License plate" value={ticket.license_plate ?? '—'} />
        <DetailRow label="Mobile number" value={ticket.mobile_number ?? '—'} />
      </ThemedView>

      {ticket.damage_noted ? (
        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold" style={styles.damageTitle}>
            Damage noted
          </ThemedText>
          <ThemedText type="small">{ticket.damage_notes || 'No details provided'}</ThemedText>
        </ThemedView>
      ) : null}

      {actionLabel && nextStatus ? (
        <PrimaryButton label={actionLabel} onPress={handleAction} loading={transitioning} />
      ) : (
        <ThemedText themeColor="textSecondary" style={styles.closedNote}>
          This ticket is closed.
        </ThemedText>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketNumber: {
    fontSize: 28,
  },
  photoScroll: {
    flexGrow: 0,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 12,
    marginRight: Spacing.two,
    backgroundColor: '#E5E7EB',
  },
  card: {
    borderRadius: 12,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  damageTitle: {
    marginBottom: 2,
  },
  closedNote: {
    textAlign: 'center',
  },
});
