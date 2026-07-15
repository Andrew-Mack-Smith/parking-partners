import { StyleSheet, Switch, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

interface DamageToggleProps {
  noted: boolean;
  notes: string;
  onNotedChange: (value: boolean) => void;
  onNotesChange: (value: string) => void;
}

export function DamageToggle({ noted, notes, onNotedChange, onNotesChange }: DamageToggleProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <ThemedText type="smallBold">Damage noted</ThemedText>
        <Switch value={noted} onValueChange={onNotedChange} />
      </View>
      {noted ? (
        <TextInput
          style={styles.notes}
          placeholder="Describe the damage..."
          placeholderTextColor="#9CA3AF"
          value={notes}
          onChangeText={onNotesChange}
          multiline
          numberOfLines={3}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notes: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#ffffff',
    minHeight: 80,
    textAlignVertical: 'top',
  },
});
