export type RecordingResult = { uri: string } | undefined;
export type FinalizationStatus = 'saved' | 'galleryDenied' | 'saveError';

type FinalizationDependencies = {
  recording: Promise<RecordingResult> | null;
  requestGalleryPermission: () => Promise<{ granted: boolean }>;
  saveToGallery: (uri: string) => Promise<unknown>;
};

export async function finalizeRecording({
  recording,
  requestGalleryPermission,
  saveToGallery,
}: FinalizationDependencies): Promise<FinalizationStatus> {
  try {
    const result = await recording;
    if (!result?.uri) return 'saveError';

    const permission = await requestGalleryPermission();
    if (!permission.granted) return 'galleryDenied';

    await saveToGallery(result.uri);
    return 'saved';
  } catch {
    return 'saveError';
  }
}
