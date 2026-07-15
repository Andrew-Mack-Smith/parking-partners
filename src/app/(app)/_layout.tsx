import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="ticket/[id]" options={{ title: 'Ticket', presentation: 'card' }} />
      <Stack.Screen name="search" options={{ title: 'Search' }} />
      <Stack.Screen name="change-location" options={{ title: 'Change Location' }} />
      <Stack.Screen name="report" options={{ title: 'Report' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    </Stack>
  );
}
