// Define your exported module types here.
export type AudioConverter = {
  convertToMonoWav(inputPath: string, outputPath: string, sampleRate: number, maxDurationSeconds?: number): Promise<void>;
  identifyLanguageFromMonoWav?(wavPath: string, encoderPath: string, decoderPath: string): Promise<string>;
  isShrutiSupported?(): Promise<boolean>;
  transcribeShruti?(modelPath: string, wavPath: string, language: string): Promise<string>;
};
