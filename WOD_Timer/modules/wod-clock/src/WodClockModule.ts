import { NativeModule, requireNativeModule } from 'expo';

declare class WodClockModule extends NativeModule {
  now(): number;
}

export default requireNativeModule<WodClockModule>('WodClock');
