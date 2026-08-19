export interface AppState {
  apiKey: string;
  model: string;
  postType: 'single' | 'carousel';
  aspectRatio: string;
  imageSize: string;
  topic: string;
  tone: string;
  extraPrompt: string;
  brandAnalysis: string;
  brandLogo: string | null; // base64
  generatedImages: string[];
  generatedCaption: string;
  isGenerating: boolean;
  carouselCount: number;
}
