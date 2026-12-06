export function readBoundedJson(response: Response): Promise<unknown>;
export function assertProcessorResult(data: unknown, duration: number): asserts data is {
  turns: Array<{
    id: string;
    start: number;
    end: number;
    speaker: string;
    text: string;
    words?: Array<{ text: string; start: number }>;
    unclearWords?: Array<{ from: number; to: number }>;
    reviewReason?: 'decoder-limit';
  }>;
  summary: {
    topic: string;
    highlights: Array<{
      kind: 'point' | 'decision' | 'action' | 'question' | 'risk' | 'disagreement';
      text: string;
      turnIds: string[];
    }>;
  };
};
