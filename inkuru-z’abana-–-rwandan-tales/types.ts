export enum LanguageCode {
  Kinyarwanda = 'rw',
  English = 'en',
  French = 'fr',
  Swahili = 'sw',
  Arabic = 'ar',
  Spanish = 'es',
  Portuguese = 'pt',
  German = 'de',
  Chinese = 'zh',
}

export interface Language {
  code: LanguageCode;
  name: string;
}

export type Translations = {
  [key in LanguageCode]: {
    [key: string]: string;
  };
};

export interface StoryScene {
  imagePrompt: string;
  textKey: string;
}

export interface Story {
  id: string;
  titleKey: string;
  coverImagePrompt: string;
  scenes: StoryScene[];
  moralKey: string;
}

export interface GeneratedStoryScene {
    text: string;
    imagePrompt: string;
}

export interface GeneratedStory {
    title: string;
    scenes: GeneratedStoryScene[];
    moral: string;
}
