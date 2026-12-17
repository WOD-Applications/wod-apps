import React from 'react';
import { useRecordingController } from './src/useRecordingController';
import SetupScreen from './src/screens/SetupScreen';
import CameraScreen from './src/screens/CameraScreen';
import ResultScreen from './src/screens/ResultScreen';

export default function App() {
  const controller = useRecordingController();
  if (controller.screen === 'setup') return <SetupScreen controller={controller} />;
  if (controller.screen === 'saving' || controller.screen === 'done') return <ResultScreen controller={controller} />;
  return <CameraScreen controller={controller} />;
}
