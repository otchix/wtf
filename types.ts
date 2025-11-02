import { LucideIcon } from 'lucide-react';

export type PracticeQuestion =
  | {
      type: 'translate-word-bank';
      instruction: string; // e.g., "Write this in English"
      prompt: string; // e.g., "Это Виктор."
      answer: string; // e.g., "This is Victor."
      distractors: string[]; // e.g., ["Nina", "am", "doctor"]
    }
  | {
      type: 'listen-transcribe-word-bank';
      instruction: string; // e.g., "Tap what you hear"
      prompt: string; // The text to be spoken, e.g., "Привет, я Нина."
      answer: string; // The same as prompt
      distractors: string[]; // e.g., ["мама", "актёр", "это"]
    }
  | {
      type: 'matching';
      instruction: string;
      pairs: { prompt: string; answer: string }[];
    }
  | {
      type: 'match-image-translation';
      instruction: string;
      pairs: { prompt: string; answer: string; imageSeed: string }[];
    }
    // FIX: Add missing question types for components used in LessonDetail.tsx
  | {
      type: 'multiple-choice';
      question: string;
      options: string[];
      answer: string;
    }
  | {
      type: 'fill-in-the-blank';
      question: string;
      answer: string;
    }
  | {
      type: 'translation';
      question: string;
      prompt: string;
      answer: string;
    }
  | {
      type: 'sentence-scramble';
      instruction: string;
      prompt: string; // English translation
      answer: string; // The correct Russian sentence
      scrambledWords: string[];
    }
  | {
      type: 'dialogue-completion';
      instruction: string;
      dialogue: { speaker: string; line: string }[];
      options: string[];
      answer: string;
    }
  | {
      type: 'audio-to-image-match';
      instruction: string;
      prompt: string; // The Russian word to be spoken
      answer: string; // The English translation of the prompt
      options: {
        en: string; // English description for image seed
        imageSeed: string;
      }[];
    }
  | {
      type: 'multi-turn-dialogue';
      instruction: string;
      initialDialogue: { speaker: string; line: string }[];
      turns: {
        aiResponse: { speaker: string; line: string };
        userOptions: string[];
        correctAnswer: string;
      }[];
    };

export interface PracticeSession {
  id: string;
  title: string;
  questions: PracticeQuestion[];
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  status: 'Completed' | 'In Progress' | 'Not Started';
  theory: string;
  examples: { ru: string; en: string; exampleWord?: string; letter?: string }[];
  practiceSessions: PracticeSession[];
}

export interface Chapter {
  id: number;
  title: string;
  lessons: Lesson[];
}

export type Message = {
    role: 'user' | 'model';
    parts: { text: string }[];
};

export type GeminiChatResponse = {
  response: string;
  suggestions: string[];
};

// --- New Dialog Types for Interactive Chat ---

export interface UserOption {
  ru: string;
  en: string;
}

export interface DialogTurn {
  ai: {
    ru: string;
    en: string;
    speaker: 'barista' | 'stranger' | 'friend';
  };
  userOptions: UserOption[];
}

export interface DialogScenario {
  id: string;
  title: string;
  emoji: string;
  partnerName: string;
  description: string;
  turns: DialogTurn[];
  conclusion: {
    ru: string;
    en: string;
  };
}

// --- New Achievement Type for Profile ---
export interface Achievement {
  id:string;
  name: string;
  icon: LucideIcon;
  earned: boolean;
}
// FIX: Moved VocabCard and VocabSet here to be shared types.
// --- Vocabulary Types ---
export interface VocabCard {
  russian: string;
  english: string;
}

export interface VocabSet {
  id: string;
  name: string;
  emoji: string;
  cards: VocabCard[];
}