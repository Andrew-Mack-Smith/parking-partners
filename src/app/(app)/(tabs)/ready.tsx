import { FlatList, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { ThemedView } from '@/components/themed-view';
import { TicketListItem } from '@/components/ticket-list-item';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useTicketsByStatus } from '@/hooks/useTickets';
import { useTicketListNavigation } from '@/hooks/useTicketListNavigation';

export default function ReadyScreen() {
  const { activeLocationId } = useAuth();
  const { data: tickets, isLoading } = useTicketsByStatus(activeLocationId, 'ready');
  const openTicket = useTicketListNavigation();

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={tickets ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={(tickets ?? []).length === 0 ? styles.emptyContent : styles.listContent}
        renderItem={({ item }) => <TicketListItem ticket={item} onPress={() => openTicket(item.id)} />}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.two }} />}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState title="No Ready Cars" subtitle="Cars ready for pickup will show up here." />
          ) : null
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.four,
  },
  emptyContent: {
    flexGrow: 1,
  },
});
