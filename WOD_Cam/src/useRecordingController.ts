import { useCallback, useEffect, useRef, useState } from 'react';
import { useCameraPermissions, useMicrophonePermissions, type CameraView } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library/legacy';
import { Alert } from 'react-native';
import { useTranslations, type MessageKey } from '@wod/ui';
import { finalizeRecording } from './finalizeRecording';

type Screen = 'setup' | 'camera' | 'countdown' | 'workout' | 'saving' | 'done';

export function useRecordingController() {
  const t = useTranslations();
  const [screen, setScreen] = useState<Screen>('setup');
  const [timeCap, setTimeCap] = useState(12 * 60);
  const [remaining, setRemaining] = useState(12 * 60);
  const [countdown, setCountdown] = useState(10);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [torch, setTorch] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [recordingReady, setRecordingReady] = useState(false);
  const [saveMessage, setSaveMessage] = useState<MessageKey | null>(null);
  const [cameraError, setCameraError] = useState<MessageKey | null>(null);

  const cameraRef = useRef<CameraView | null>(null);
  const recordingStarted = useRef(false);
  const recordingStopped = useRef(false);
  const finishRequested = useRef(false);
  const startedAt = useRef(0);
  const recordingResult = useRef<Promise<{ uri: string } | undefined> | null>(null);
  const timeCapRef = useRef(timeCap);

  useEffect(() => { timeCapRef.current = timeCap; }, [timeCap]);

  const goToCamera = useCallback(async () => {
    setCameraError(null);
    if (!permission?.granted) {
      const response = await requestPermission();
      if (!response.granted) {
        setCameraError('cam.cameraPermission');
        return;
      }
    }
    if (!microphonePermission?.granted) {
      const response = await requestMicrophonePermission();
      if (!response.granted) {
        setCameraError('cam.micPermission');
        return;
      }
    }
    recordingStarted.current = false;
    recordingStopped.current = false;
    finishRequested.current = false;
    setRecordingReady(false);
    setRemaining(timeCap);
    setScreen('camera');
  }, [microphonePermission?.granted, permission?.granted, requestMicrophonePermission, requestPermission, timeCap]);

  const saveRecording = useCallback(async () => {
    if (finishRequested.current) return;
    finishRequested.current = true;
    setScreen('saving');
    const status = await finalizeRecording({
      recording: recordingResult.current,
      requestGalleryPermission: () => MediaLibrary.requestPermissionsAsync(true, ['video']),
      saveToGallery: (uri) => MediaLibrary.saveToLibraryAsync(uri),
    });
    setSaveMessage((`cam.${status}`) as const);
    setScreen('done');
  }, []);

  const stopRecording = useCallback(() => {
    if (recordingStopped.current) return;
    recordingStopped.current = true;
    cameraRef.current?.stopRecording();
    void saveRecording();
  }, [saveRecording]);

  const leaveCamera = () => {
    if (recordingStarted.current && !recordingStopped.current) {
      Alert.alert(
        t('cam.finishQuestion'),
        t('cam.finishDescription'),
        [
          { text: t('cam.keepGoing'), style: 'cancel' },
          { text: t('cam.finishSave'), onPress: stopRecording },
        ],
      );
    } else {
      reset();
    }
  };

  const startCameraRecording = useCallback(() => {
    if (recordingStarted.current || !cameraRef.current) return;
    recordingStarted.current = true;
    setRecordingReady(true);
    recordingResult.current = cameraRef.current.recordAsync().catch(() => {
      setCameraError('cam.cameraError');
      recordingStarted.current = false;
      setRecordingReady(false);
      return undefined;
    });
  }, []);

  const startWorkout = useCallback(() => {
    if (!recordingStarted.current) {
      Alert.alert(t('cam.preparingTitle'), t('cam.preparingMessage'));
      return;
    }
    setCountdown(10);
    setScreen('countdown');
  }, [t]);

  useEffect(() => {
    if (screen !== 'countdown') return;
    const endAt = Date.now() + countdown * 1000;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setCountdown(left);
      if (left === 0) {
        startedAt.current = Date.now();
        setScreen('workout');
      }
    }, 100);
    return () => clearInterval(interval);
    // Countdown is a single 10-second run; the deadline is the source of truth.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  useEffect(() => {
    if (screen !== 'workout') return;
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      const left = Math.max(0, timeCapRef.current - elapsed);
      setRemaining(left);
      if (left <= 0) stopRecording();
    }, 100);
    return () => clearInterval(interval);
  }, [screen, stopRecording]);

  const reset = () => {
    recordingStarted.current = false;
    recordingStopped.current = false;
    finishRequested.current = false;
    recordingResult.current = null;
    setSaveMessage(null);
    setCameraError(null);
    setRecordingReady(false);
    setRemaining(timeCap);
    setScreen('setup');
  };

  const adjustCap = (delta: number) => {
    setTimeCap((current) => Math.min(60 * 60, Math.max(60, current + delta)));
  };

  return {
    screen, timeCap, setTimeCap, remaining, countdown, facing, setFacing, torch, setTorch,
    recordingReady, saveMessage, cameraError, setCameraError, cameraRef, goToCamera,
    leaveCamera, startCameraRecording, startWorkout, stopRecording, reset, adjustCap,
  };
}

export type RecordingController = ReturnType<typeof useRecordingController>;
