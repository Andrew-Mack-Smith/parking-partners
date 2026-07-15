import Constants from 'expo-constants';
import { StyleSheet } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

export default function SettingsScreen() {
  const { profile, session, signOut } = useAuth();

  return (
    <ThemedView style={styles.container}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">Signed in as</ThemedText>
        <ThemedText>{profile?.full_name ?? session?.user.email}</ThemedText>
        <ThemedText themeColor="textSecondary" type="small">
          Role: {profile?.role ?? 'unknown'}
        </ThemedText>
      </ThemedView>

      <ThemedText themeColor="textSecondary" type="small">
        App version {Constants.expoConfig?.version}
      </ThemedText>

      <PrimaryButton label="Sign out" variant="destructive" onPress={signOut} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  card: {
    borderRadius: 12,
    padding: Spacing.three,
    gap: 4,
  },
});
