import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { PrimaryButton } from '@/components/primary-button';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import { useSession } from '@/features/auth/session-provider';
import { listGalleryAssets, uploadTripImage } from '@/features/gallery/api';

export default function GalleryScreen() {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const [caption, setCaption] = useState('');

  const galleryQuery = useQuery({
    queryKey: ['gallery', tripId],
    queryFn: () => listGalleryAssets(tripId),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];

      await uploadTripImage({
        tripId,
        uploaderId: session!.user.id,
        uri: asset.uri,
        caption: caption.trim(),
        mimeType: asset.mimeType,
      });
    },
    onSuccess: async () => {
      setCaption('');
      await queryClient.invalidateQueries({ queryKey: ['gallery', tripId] });
    },
    onError: (error) => {
      Alert.alert('Không upload được ảnh', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    },
  });

  return (
    <AuthenticatedScreen
      title="Gallery"
      subtitle="A soft shared album for the trip, stored privately and visible only to members."
    >
      <SectionCard
        description="Add a small caption so the memory is easier to scan later."
        eyebrow="Upload"
        title="Share a new photo"
        variant="light"
      >
        <TextField
          label="Caption"
          placeholder="Bình minh ở hồ Tuyền Lâm"
          value={caption}
          onChangeText={setCaption}
          variant="light"
        />
        <PrimaryButton
          label="Chọn ảnh từ thư viện"
          loading={uploadMutation.isPending}
          disabled={!session}
          onPress={() => uploadMutation.mutate()}
        />
      </SectionCard>

      <SectionCard
        description="These memories stay attached to the trip for the whole group."
        eyebrow="Album"
        title="Shared photos"
        variant="light"
      >
        {galleryQuery.data?.length ? (
          galleryQuery.data.map((item) => (
            <View key={item.id} style={styles.assetCard}>
              {item.signedUrl ? <Image source={item.signedUrl} style={styles.image} contentFit="cover" /> : null}
              <View style={styles.assetBody}>
                <Text style={styles.caption}>{item.caption || 'Không có caption'}</Text>
                <Text style={styles.meta}>{item.created_at}</Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{galleryQuery.isLoading ? 'Đang tải gallery...' : 'No photo yet'}</Text>
            <Text style={styles.emptyText}>Ảnh đầu tiên bạn upload sẽ mở album chung cho cả nhóm.</Text>
          </View>
        )}
      </SectionCard>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  assetCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e8df',
    borderRadius: 24,
    borderWidth: 1,
    gap: 10,
    overflow: 'hidden',
    shadowColor: '#7f9f88',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 220,
    backgroundColor: '#eef4ec',
  },
  assetBody: {
    gap: 4,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  caption: {
    color: '#1f2a24',
    fontSize: 14,
    fontWeight: '700',
  },
  meta: {
    color: '#6f7c74',
    fontSize: 12,
  },
  emptyState: {
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  emptyTitle: {
    color: '#314037',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: '#617168',
    fontSize: 14,
    lineHeight: 21,
  },
});