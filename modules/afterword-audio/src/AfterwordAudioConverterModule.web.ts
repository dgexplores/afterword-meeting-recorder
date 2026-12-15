import { registerWebModule, NativeModule } from 'expo';

// AfterwordAudioConverterModule is not available on the web platform.
class AfterwordAudioConverterModule extends NativeModule<{}> {
  async isOfflineSmokeRequested(): Promise<boolean> { return false; }
  async convertToMonoWav(): Promise<void> {
    throw new Error('Offline audio conversion is available on Android and iOS only.');
  }
  async identifyLanguageFromMonoWav(): Promise<string> {
    throw new Error('Offline language identification is available on Android and iOS only.');
  }
  async isShrutiSupported(): Promise<boolean> { return false; }
  async transcribeShruti(): Promise<string> {
    throw new Error('Offline Hindi transcription is available on Android and iOS only.');
  }
}

export default registerWebModule(AfterwordAudioConverterModule, 'AfterwordAudioConverterModule');
