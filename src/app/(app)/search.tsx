import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, TextInput, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { ThemedView } from '@/components/themed-view';
import { TicketListItem } from '@/components/ticket-list-item';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useTicketListNavigation } from '@/hooks/useTicketListNavigation';
import { searchTickets } from '@/lib/tickets';
import type { Ticket } from '@/lib/database.types';

export default function SearchScreen() {
  const { activeLocationId } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const openTicket = useTicketListNavigation();

  async function handleChange(value: string) {
    setQuery(value);
    if (!activeLocationId || value.trim().length === 0) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const tickets = await searchTickets(activeLocationId, value);
      setResults(tickets);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search by ticket # or plate"
        placeholderTextColor="#9CA3AF"
        value={query}
        onChangeText={handleChange}
        autoFocus
      />

      {loading ? (
        <ActivityIndicator style={styles.loading} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={results.length === 0 ? styles.emptyContent : styles.listContent}
          renderItem={({ item }) => <TicketListItem ticket={item} onPress={() => openTicket(item.id)} />}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.two }} />}
          ListEmptyComponent={
            searched ? <EmptyState title="No matches" subtitle="Try a different ticket number or plate." /> : null
          }
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.three,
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
  loading: {
    marginTop: Spacing.four,
  },
  listContent: {
    gap: Spacing.two,
  },
  emptyContent: {
    flexGrow: 1,
  },
});
