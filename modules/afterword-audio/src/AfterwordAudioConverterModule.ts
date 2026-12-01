import { NativeModule, requireNativeModule } from 'expo';

declare class AfterwordAudioConverterModule extends NativeModule<{}> {
  isOfflineSmokeRequested(): Promise<boolean>;
  convertToMonoWav(inputPath: string, outputPath: string, sampleRate: number): Promise<void>;
}

export default requireNativeModule<AfterwordAudioConverterModule>('AfterwordAudioConverter');
