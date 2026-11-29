import { registerWebModule, NativeModule } from 'expo';

// AfterwordAudioConverterModule is not available on the web platform.
class AfterwordAudioConverterModule extends NativeModule<{}> {
  async convertToMonoWav(): Promise<void> {
    throw new Error('Offline audio conversion is available on Android and iOS only.');
  }
}

export default registerWebModule(AfterwordAudioConverterModule, 'AfterwordAudioConverterModule');
