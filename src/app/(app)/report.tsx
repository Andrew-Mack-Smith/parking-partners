import { EmptyState } from '@/components/empty-state';
import { ThemedView } from '@/components/themed-view';

export default function ReportScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <EmptyState
        title="Reporting coming soon"
        subtitle="Ticket timestamps are already being recorded so reports can be built here later."
      />
    </ThemedView>
  );
}
