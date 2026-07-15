import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { HamburgerMenu } from '@/components/hamburger-menu';
import { EmptyState } from '@/components/empty-state';
import { useAuth } from '@/hooks/useAuth';
import { useRealtimeTickets } from '@/hooks/useTickets';

function HamburgerButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.headerButton} hitSlop={12}>
      <Ionicons name="menu" size={24} color="#111827" />
    </Pressable>
  );
}

export default function TabsLayout() {
  const { activeLocationId } = useAuth();
  const [menuVisible, setMenuVisible] = useState(false);

  useRealtimeTickets(activeLocationId);

  if (!activeLocationId) {
    return (
      <EmptyState
        title="No location assigned"
        subtitle="Ask a manager to assign your profile to a location, or set one via Change Location in the menu."
      />
    );
  }

  return (
    <>
      <Tabs
        screenOptions={{
          headerLeft: () => <HamburgerButton onPress={() => setMenuVisible(true)} />,
          tabBarActiveTintColor: '#2563EB',
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Receive',
            tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="parked"
          options={{
            title: 'Parked',
            tabBarIcon: ({ color, size }) => <Ionicons name="car-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="requested"
          options={{
            title: 'Requested',
            tabBarIcon: ({ color, size }) => <Ionicons name="hand-left-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="ready"
          options={{
            title: 'Ready',
            tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-circle-outline" size={size} color={color} />,
          }}
        />
      </Tabs>
      <HamburgerMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    marginLeft: 16,
    padding: 4,
  },
});
