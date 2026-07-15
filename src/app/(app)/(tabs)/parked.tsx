import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TicketListItem } from '@/components/ticket-list-item';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useTicketsByStatus } from '@/hooks/useTickets';
import { useTicketListNavigation } from '@/hooks/useTicketListNavigation';

type SortOrder = 'newest' | 'oldest';

export default function ParkedScreen() {
  const { activeLocationId } = useAuth();
  const { data: tickets, isLoading } = useTicketsByStatus(activeLocationId, 'parked');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOrder>('newest');
  const openTicket = useTicketListNavigation();

  const filtered = useMemo(() => {
    const list = (tickets ?? []).filter((ticket) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        ticket.ticket_number.toLowerCase().includes(q) ||
        (ticket.license_plate ?? '').toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const aTime = new Date(a.parked_at ?? a.received_at ?? 0).getTime();
      const bTime = new Date(b.parked_at ?? b.received_at ?? 0).getTime();
      return sort === 'newest' ? bTime - aTime : aTime - bTime;
    });
  }, [tickets, query, sort]);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.controls}>
        <TextInput
          style={styles.search}
          placeholder="Search ticket # or plate"
          placeholderTextColor="#9CA3AF"
          value={query}
          onChangeText={setQuery}
        />
        <View style={styles.sortRow}>
          <SortButton label="Newest" active={sort === 'newest'} onPress={() => setSort('newest')} />
          <SortButton label="Oldest" active={sort === 'oldest'} onPress={() => setSort('oldest')} />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={filtered.length === 0 ? styles.emptyContent : styles.listContent}
        renderItem={({ item }) => <TicketListItem ticket={item} onPress={() => openTicket(item.id)} />}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.two }} />}
        ListEmptyComponent={
          !isLoading ? <EmptyState title="No Parked Cars" subtitle="Received vehicles will show up here." /> : null
        }
      />
    </ThemedView>
  );
}

function SortButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <ThemedView type={active ? 'backgroundSelected' : 'backgroundElement'} style={styles.sortButton}>
        <ThemedText type="smallBold" themeColor={active ? 'text' : 'textSecondary'}>
          {label}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controls: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  search: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  sortRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  sortButton: {
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  listContent: {
    padding: Spacing.four,
  },
  emptyContent: {
    flexGrow: 1,
  },
});
