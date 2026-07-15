import { StyleSheet, Text, View } from 'react-native';

import type { TicketStatus } from '@/lib/database.types';

const STATUS_LABEL: Record<TicketStatus, string> = {
  received: 'Received',
  parked: 'Parked',
  requested: 'Requested',
  ready: 'Ready',
  closed: 'Closed',
};

const STATUS_COLOR: Record<TicketStatus, { background: string; text: string }> = {
  received: { background: '#E5E7EB', text: '#374151' },
  parked: { background: '#DBEAFE', text: '#1D4ED8' },
  requested: { background: '#FEF3C7', text: '#B45309' },
  ready: { background: '#D1FAE5', text: '#047857' },
  closed: { background: '#E5E7EB', text: '#6B7280' },
};

export function StatusPill({ status }: { status: TicketStatus }) {
  const colors = STATUS_COLOR[status];
  return (
    <View style={[styles.pill, { backgroundColor: colors.background }]}>
      <Text style={[styles.text, { color: colors.text }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
