// Define your exported module types here.
export type AudioConverter = {
  convertToMonoWav(inputPath: string, outputPath: string, sampleRate: number): Promise<void>;
};
