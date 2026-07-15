import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useLocations } from '@/hooks/useLocations';

export default function ChangeLocationScreen() {
  const { activeLocationId, setActiveLocationId } = useAuth();
  const { data: locations, isLoading } = useLocations();
  const router = useRouter();

  if (isLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={locations ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={(locations ?? []).length === 0 ? styles.emptyContent : styles.list}
        renderItem={({ item }) => {
          const selected = item.id === activeLocationId;
          return (
            <Pressable
              onPress={() => {
                setActiveLocationId(item.id);
                router.back();
              }}>
              <ThemedView type={selected ? 'backgroundSelected' : 'backgroundElement'} style={styles.item}>
                <ThemedText type="default">{item.name}</ThemedText>
                {selected ? <ThemedText type="smallBold">Current</ThemedText> : null}
              </ThemedView>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyState title="No locations" subtitle="Ask a manager to add a location." />}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.four,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: Spacing.two,
  },
  emptyContent: {
    flexGrow: 1,
  },
  item: {
    borderRadius: 12,
    padding: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
