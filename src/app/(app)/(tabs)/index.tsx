import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet } from 'react-native';

import { BarcodeScannerModal } from '@/components/barcode-scanner-modal';
import { DamageToggle } from '@/components/damage-toggle';
import { FormField } from '@/components/form-field';
import { PhotoPicker } from '@/components/photo-picker';
import { PrimaryButton } from '@/components/primary-button';
import { SelectField } from '@/components/select-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { VEHICLE_COLORS, VEHICLE_MAKES, VEHICLE_TYPES } from '@/constants/vehicle-options';
import { useAuth } from '@/hooks/useAuth';
import { createTicket, transitionTicket } from '@/lib/tickets';
import { uploadTicketPhoto } from '@/lib/photos';
import { intakeFormSchema } from '@/lib/validation';

const EMPTY_FORM = {
  ticketNumber: '',
  mobileNumber: '',
  licensePlate: '',
  make: undefined as string | undefined,
  vehicleType: undefined as string | undefined,
  color: undefined as string | undefined,
  damageNoted: false,
  damageNotes: '',
  photoUris: [] as string[],
};

export default function ReceiveScreen() {
  const { profile, activeLocationId } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [scannerVisible, setScannerVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handlePark() {
    const result = intakeFormSchema.safeParse({
      ticketNumber: form.ticketNumber,
      mobileNumber: form.mobileNumber,
      licensePlate: form.licensePlate,
      make: form.make,
      vehicleType: form.vehicleType,
      color: form.color,
      damageNoted: form.damageNoted,
      damageNotes: form.damageNotes,
      photoUrls: [],
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        fieldErrors[String(issue.path[0])] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});

    if (!activeLocationId) {
      Alert.alert('No location', 'Your session is not assigned to a location.');
      return;
    }

    setSubmitting(true);
    try {
      const photoUrls = await Promise.all(
        form.photoUris.map((uri) => uploadTicketPhoto(uri, form.ticketNumber)),
      );

      const ticket = await createTicket({
        ...result.data,
        photoUrls,
        locationId: activeLocationId,
        receivedBy: profile?.id ?? null,
      });

      await transitionTicket(ticket.id, 'parked');

      setForm(EMPTY_FORM);
      Alert.alert('Parked', `Ticket #${ticket.ticket_number} is now parked.`);
    } catch (error) {
      Alert.alert('Could not park vehicle', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedView style={styles.ticketRow}>
          <ThemedView style={styles.ticketInput}>
            <FormField
              label="Ticket number"
              required
              value={form.ticketNumber}
              onChangeText={(value) => update('ticketNumber', value)}
              placeholder="e.g. 1042"
              error={errors.ticketNumber}
            />
          </ThemedView>
          <Pressable style={styles.scanButton} onPress={() => setScannerVisible(true)}>
            <ThemedText type="smallBold" style={styles.scanButtonLabel}>
              Scan
            </ThemedText>
          </Pressable>
        </ThemedView>

        <FormField
          label="Mobile number"
          value={form.mobileNumber}
          onChangeText={(value) => update('mobileNumber', value)}
          placeholder="Optional"
          keyboardType="phone-pad"
        />

        <FormField
          label="License plate"
          value={form.licensePlate}
          onChangeText={(value) => update('licensePlate', value)}
          placeholder="Optional"
          autoCapitalize="characters"
        />

        <SelectField label="Make" value={form.make} options={VEHICLE_MAKES} onChange={(v) => update('make', v)} />
        <SelectField
          label="Vehicle type"
          value={form.vehicleType}
          options={VEHICLE_TYPES}
          onChange={(v) => update('vehicleType', v)}
        />
        <SelectField label="Color" value={form.color} options={VEHICLE_COLORS} onChange={(v) => update('color', v)} />

        <PhotoPicker photos={form.photoUris} onChange={(photos) => update('photoUris', photos)} />

        <DamageToggle
          noted={form.damageNoted}
          notes={form.damageNotes}
          onNotedChange={(v) => update('damageNoted', v)}
          onNotesChange={(v) => update('damageNotes', v)}
        />

        <PrimaryButton label="Park" onPress={handlePark} loading={submitting} style={styles.submitButton} />
      </ScrollView>

      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScanned={(data) => {
          update('ticketNumber', data);
          setScannerVisible(false);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  ticketInput: {
    flex: 1,
  },
  scanButton: {
    height: 50,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanButtonLabel: {
    color: '#ffffff',
  },
  submitButton: {
    marginTop: Spacing.two,
  },
});
