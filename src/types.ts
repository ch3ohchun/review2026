export type PlanetProp =
  | 'rose'
  | 'lamppost'
  | 'volcano'
  | 'baobab'
  | 'house'
  | 'compass'
  | 'book'
  | 'music'
  | 'crown'
  | 'lantern'
  | 'teacup'
  | 'telescope';

export interface PlanetPalette {
  base: string;
  highlight: string;
  shadow: string;
  glow: string;
  ring?: string;
}

export interface QuestionItem {
  id: number;
  question: string;
  placeholder: string;
  category: string;
  planetCode: string;
  planetTitle: string;
  palette: PlanetPalette;
  prop: PlanetProp;
  hasRing: boolean;
}

export type AspectRatio = '16:9' | '9:16';

export interface ReviewData {
  version: 1;
  year: number;
  authorName: string;
  subtitle: string;
  answers: Record<number, string>;
  updatedAt: string;
}

export interface VideoSettings {
  aspectRatio: AspectRatio;
  secondsPerSlide: number;
  includeUnanswered: boolean;
  enableMusic: boolean;
}
