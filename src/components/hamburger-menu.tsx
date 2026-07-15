import { useRouter } from 'expo-router';
import { Modal, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/hooks/useAuth';

interface MenuItem {
  label: string;
  route?: '/search' | '/change-location' | '/report' | '/settings';
  action?: 'sign-out';
}

const MENU_ITEMS: MenuItem[] = [
  { label: 'Search', route: '/search' },
  { label: 'Change Location', route: '/change-location' },
  { label: 'Report', route: '/report' },
  { label: 'Settings', route: '/settings' },
  { label: 'Sign out', action: 'sign-out' },
];

export function HamburgerMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const router = useRouter();
  const { signOut } = useAuth();

  async function handlePress(item: MenuItem) {
    onClose();
    if (item.action === 'sign-out') {
      await signOut();
      return;
    }
    if (item.route) {
      router.push(item.route);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable>
          <ThemedView style={styles.sheet}>
            {MENU_ITEMS.map((item, index) => (
              <Pressable
                key={item.label}
                style={[styles.item, index === MENU_ITEMS.length - 1 && styles.itemLast]}
                onPress={() => handlePress(item)}>
                <ThemedText
                  type="default"
                  themeColor={item.action === 'sign-out' ? undefined : 'text'}
                  style={item.action === 'sign-out' ? styles.signOutLabel : undefined}>
                  {item.label}
                </ThemedText>
              </Pressable>
            ))}
          </ThemedView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  sheet: {
    position: 'absolute',
    top: 90,
    left: 16,
    minWidth: 220,
    borderRadius: 14,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  item: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  itemLast: {
    borderBottomWidth: 0,
  },
  signOutLabel: {
    color: '#DC2626',
  },
});
