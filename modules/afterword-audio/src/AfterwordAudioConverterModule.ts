import { NativeModule, requireNativeModule } from 'expo';

declare class AfterwordAudioConverterModule extends NativeModule<{}> {
  convertToMonoWav(inputPath: string, outputPath: string, sampleRate: number): Promise<void>;
}

export default requireNativeModule<AfterwordAudioConverterModule>('AfterwordAudioConverter');
