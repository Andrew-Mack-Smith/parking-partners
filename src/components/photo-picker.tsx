import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

interface PhotoPickerProps {
  photos: string[];
  onChange: (photos: string[]) => void;
}

export function PhotoPicker({ photos, onChange }: PhotoPickerProps) {
  async function addPhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      const library = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!library.granted) {
        Alert.alert('Permission needed', 'Camera and photo library access are required to add photos.');
        return;
      }
      return pickFromLibrary();
    }

    const result = await ImagePicker.launchCameraAsync({ quality: 0.6, allowsEditing: false });
    if (!result.canceled && result.assets[0]) {
      onChange([...photos, result.assets[0].uri]);
    }
  }

  async function pickFromLibrary() {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.6, allowsMultipleSelection: true });
    if (!result.canceled) {
      onChange([...photos, ...result.assets.map((asset) => asset.uri)]);
    }
  }

  function removePhoto(uri: string) {
    onChange(photos.filter((photo) => photo !== uri));
  }

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold">Photos</ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
        {photos.map((uri) => (
          <Pressable key={uri} onLongPress={() => removePhoto(uri)} style={styles.thumbnailWrapper}>
            <Image source={{ uri }} style={styles.thumbnail} contentFit="cover" />
          </Pressable>
        ))}
        <Pressable style={styles.addButton} onPress={addPhoto}>
          <ThemedText type="title" style={styles.addIcon}>
            +
          </ThemedText>
        </Pressable>
      </ScrollView>
      {photos.length > 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          Long-press a photo to remove it
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  scroll: {
    flexGrow: 0,
  },
  thumbnailWrapper: {
    marginRight: 10,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
  addButton: {
    width: 80,
    height: 80,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addIcon: {
    fontSize: 28,
    lineHeight: 30,
    color: '#9CA3AF',
  },
});
