
export interface Word {
  id: string;
  english: string;
  chinese: string;
  pronunciation: string;
  unit: string;
  isFavorite?: boolean;
}

export enum AppState {
  HOME = 'HOME',
  UNIT_VIEW = 'UNIT_VIEW',
  FLASHCARD = 'FLASHCARD',
  QUIZ = 'QUIZ',
  SPELLING = 'SPELLING',
  ADVENTURE = 'ADVENTURE'
}

export interface Unit {
  id: string;
  title: string;
  icon: string;
  color: string;
}

export interface StorySegment {
  plot: string;
  challengeWord: string;
  chineseClue: string;
}
