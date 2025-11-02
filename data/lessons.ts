import type { Chapter } from '../types';

export const chapters: Chapter[] = [
  {
    id: 1,
    title: 'Основы (The Basics)',
    lessons: [
      {
        id: '1-1',
        title: 'Русский алфавит (The Russian Alphabet)',
        description: 'Learn the 33 letters of the Cyrillic alphabet.',
        status: 'Completed',
        theory: `The Russian alphabet, also known as the Cyrillic alphabet, has 33 letters. Some look like Latin letters but sound different, while others are completely new. Mastering the alphabet is the first crucial step to reading and speaking Russian.`,
        examples: [
          { ru: 'А а', en: '[a]', exampleWord: 'Арбуз (Watermelon)', letter: 'А' },
          { ru: 'Б б', en: '[b]', exampleWord: 'Банан (Banana)', letter: 'Б' },
          { ru: 'В в', en: '[v]', exampleWord: 'Вода (Water)', letter: 'В' },
          { ru: 'Г г', en: '[g]', exampleWord: 'Город (City)', letter: 'Г' },
          { ru: 'Д д', en: '[d]', exampleWord: 'Дом (House)', letter: 'Д' },
          { ru: 'Е е', en: '[ye]', exampleWord: 'Еда (Food)', letter: 'Е' },
          { ru: 'Ё ё', en: '[yo]', exampleWord: 'Ёлка (Fir tree)', letter: 'Ё' },
          { ru: 'Ж ж', en: '[zh]', exampleWord: 'Жук (Beetle)', letter: 'Ж' },
          { ru: 'З з', en: '[z]', exampleWord: 'Зонт (Umbrella)', letter: 'З' },
          { ru: 'И и', en: '[i]', exampleWord: 'Игра (Game)', letter: 'И' },
          { ru: 'Й й', en: '[y]', exampleWord: 'Йогурт (Yogurt)', letter: 'Й' },
          { ru: 'К к', en: '[k]', exampleWord: 'Кот (Cat)', letter: 'К' },
        ],
        practiceSessions: [
          {
            id: '1-1-1',
            title: 'Practice 1/1',
            questions: [
               { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Дом', answer: 'House', distractors: ['Cat', 'Water', 'Game'] },
               { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Кот', answer: 'Cat', distractors: ['House', 'Water', 'Game'] },
               { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Вода', answer: 'Вода', distractors: ['Город', 'Дом', 'Еда'] },
               { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Город', answer: 'City', distractors: ['Water', 'Game', 'Cat'] },
               { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Арбуз', answer: 'Арбуз', distractors: ['Банан', 'Вода', 'Кот'] },
               { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Банан', answer: 'Banana', distractors: ['Watermelon', 'Food', 'Game'] },
               { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Еда', answer: 'Еда', distractors: ['Вода', 'Дом', 'Игра'] },
               { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Игра', answer: 'Game', distractors: ['House', 'City', 'Cat'] },
               { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Зонт', answer: 'Umbrella', distractors: ['Yogurt', 'Beetle', 'Fir tree'] },
               { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Жук', answer: 'Жук', distractors: ['Зонт', 'Йогурт', 'Ёлка'] },
               { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Ёлка', answer: 'Fir tree', distractors: ['Beetle', 'Yogurt', 'Game'] },
               { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Йогурт', answer: 'Yogurt', distractors: ['Watermelon', 'City', 'Umbrella'] },
            ]
          }
        ]
      },
      {
        id: '1-2',
        title: 'Основные приветствия (Basic Greetings)',
        description: 'How to say hello, goodbye, and thank you.',
        status: 'In Progress',
        theory: `Greetings are the first thing you learn in any language. Russian has formal and informal ways to greet people. 'Здравствуйте' is the formal 'hello', which you would use with strangers or in professional settings. 'Привет' is the informal 'hi' for friends and family.`,
        examples: [
            { ru: 'Привет! (Privet!)', en: 'Hi! (Informal)' },
            { ru: 'Здравствуйте! (Zdravstvuyte!)', en: 'Hello! (Formal)' },
            { ru: 'Спасибо! (Spasibo!)', en: 'Thank you!' },
            { ru: 'Пожалуйста! (Pozhaluysta!)', en: 'You\'re welcome! / Please!' },
            { ru: 'До свидания! (Do svidaniya!)', en: 'Goodbye!' },
        ],
        practiceSessions: [
          {
            id: '1-2-0',
            title: 'Practice 1/2',
            questions: [
              {
                type: 'match-image-translation',
                instruction: 'Choose the correct translation',
                pairs: [
                  { prompt: 'Я', answer: 'I', imageSeed: 'senior-woman-weights' },
                  { prompt: 'Ты', answer: 'you (sg.)', imageSeed: 'man-pointing' },
                  { prompt: 'Мы', answer: 'we', imageSeed: 'kids-party' },
                  { prompt: 'Вы', answer: 'you (pl.)', imageSeed: 'family-outdoors' },
                ]
              }
            ]
          },
          {
            id: '1-2-1',
            title: 'Practice 2/2',
            questions: [
              {
                type: 'matching',
                instruction: 'Match the items',
                pairs: [
                  { prompt: 'Привет', answer: 'Hi (Informal)' },
                  { prompt: 'Здравствуйте', answer: 'Hello (Formal)' },
                  { prompt: 'Спасибо', answer: 'Thank you' },
                  { prompt: 'Пожалуйста', answer: 'Please / You\'re welcome' },
                  { prompt: 'До свидания', answer: 'Goodbye' },
                  { prompt: 'Да', answer: 'Yes' },
                  { prompt: 'Нет', answer: 'No' },
                ]
              }
            ]
          }
        ]
      },
      {
        id: '1-3',
        title: 'Знакомство (Introductions)',
        description: 'Introduce yourself and ask for someone\'s name.',
        status: 'Not Started',
        theory: `Let's learn how to introduce ourselves. The phrase "Меня зовут..." literally translates to "Me they call...", which is the standard way to say "My name is...".`,
        examples: [
            { ru: 'Меня зовут... (Menya zovut...)', en: 'My name is...' },
            { ru: 'Как вас зовут? (Kak vas zovut?)', en: 'What is your name? (Formal)' },
            { ru: 'Очень приятно. (Ochen priyatno.)', en: 'Nice to meet you.' },
        ],
        practiceSessions: [
          {
            id: '1-3-1',
            title: 'Practice 1/1',
            questions: [
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Меня зовут Алекс.', answer: 'My name is Alex.', distractors: ['You', 'are', 'Hello', 'What'] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Очень приятно', answer: 'Очень приятно', distractors: ['Здравствуйте', 'Меня', 'зовут', 'Как'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Как вас зовут?', answer: 'What is your name?', distractors: ['My', 'Nice', 'meet', 'is'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Это Анна.', answer: 'This is Anna.', distractors: ["I", "am", "Hello", "Victor"] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Меня зовут Иван', answer: 'Меня зовут Иван', distractors: ['Как', 'вас', 'Очень', 'приятно'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Я Виктор.', answer: 'I am Victor.', distractors: ['You', 'are', 'is', 'Maria'] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Это Мария', answer: 'Это Мария', distractors: ['Я', 'Анна', 'зовут', 'Как'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'А вас?', answer: 'And you?', distractors: ['What', 'is', 'name', 'My'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Я Алекс. А вас?', answer: 'I am Alex. And you?', distractors: ['My', 'name', 'is', 'Goodbye'] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Я Анна', answer: 'Я Анна', distractors: ['Меня', 'зовут', 'Это', 'Виктор'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Меня зовут Нина.', answer: 'My name is Nina.', distractors: ['What', 'is', 'your', 'Alex'] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Как вас зовут', answer: 'Как вас зовут', distractors: ['Меня', 'зовут', 'Очень', 'приятно'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Это Виктор.', answer: 'This is Victor.', distractors: ["I", "am", "Maria", "Hello"] },
            ]
          }
        ]
      }
    ]
  },
  {
    id: 2,
    title: 'Грамматика (Grammar)',
    lessons: [
       {
        id: '2-1',
        title: 'Существительные и род (Nouns and Gender)',
        description: 'Understand the concept of grammatical gender in Russian.',
        status: 'Not Started',
        theory: `In Russian, every noun has a grammatical gender: masculine, feminine, or neuter. You can often tell the gender by the ending of the word. Masculine nouns often end in a consonant, feminine in -а or -я, and neuter in -о or -е.`,
        examples: [
          { ru: 'Стол (Stol) - Masculine', en: 'Table' },
          { ru: 'Книга (Kniga) - Feminine', en: 'Book' },
          { ru: 'Окно (Okno) - Neuter', en: 'Window' },
        ],
        practiceSessions: [
           {
            id: '2-1-1',
            title: 'Practice 1/2',
            questions: [
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Книга', answer: 'Book', distractors: ['Window', 'Table', 'Map'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Стол', answer: 'Table', distractors: ['Book', 'Window', 'Chair'] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Окно', answer: 'Окно', distractors: ['Стол', 'Книга', 'Дверь'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Карта', answer: 'Map', distractors: ['Table', 'Book', 'House'] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Стул', answer: 'Стул', distractors: ['Стол', 'Окно', 'Книга'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Дверь', answer: 'Door', distractors: ['Window', 'Map', 'Book'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Мальчик', answer: 'Boy', distractors: ['Girl', 'Man', 'Woman'] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Девочка', answer: 'Девочка', distractors: ['Мальчик', 'Женщина', 'Мужчина'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Женщина', answer: 'Woman', distractors: ['Man', 'Boy', 'Girl'] },
              { type: 'listen-transcribe-word-bank', instruction: 'Tap what you hear', prompt: 'Мужчина', answer: 'Мужчина', distractors: ['Женщина', 'Девочка', 'Мальчик'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Вода', answer: 'Water', distractors: ['Milk', 'Bread', 'Cheese'] },
              { type: 'translate-word-bank', instruction: 'Write this in English', prompt: 'Хлеб', answer: 'Bread', distractors: ['Water', 'Milk', 'Cheese'] },
            ]
           },
           {
            id: '2-1-2',
            title: 'Practice 2/2',
            questions: [
                {
                    type: 'multiple-choice',
                    question: "What is the gender of the word 'книга' (book)?",
                    options: ['Masculine', 'Feminine', 'Neuter'],
                    answer: 'Feminine',
                },
                {
                    type: 'multiple-choice',
                    question: "What is the gender of the word 'стол' (table)?",
                    options: ['Masculine', 'Feminine', 'Neuter'],
                    answer: 'Masculine',
                },
                {
                    type: 'multiple-choice',
                    question: "What is the gender of the word 'окно' (window)?",
                    options: ['Masculine', 'Feminine', 'Neuter'],
                    answer: 'Neuter',
                },
                {
                    type: 'fill-in-the-blank',
                    question: 'Меня ______ Алекс. (My name is Alex.)',
                    answer: 'зовут',
                },
                {
                    type: 'fill-in-the-blank',
                    question: 'Как ______ зовут? (What is your name?)',
                    answer: 'вас',
                },
                {
                    type: 'fill-in-the-blank',
                    question: 'Это ______. (This is Anna.)',
                    answer: 'Анна',
                },
                {
                    type: 'translation',
                    question: 'Translate the following into Russian:',
                    prompt: 'Nice to meet you.',
                    answer: 'Очень приятно.',
                },
                {
                    type: 'translation',
                    question: 'Translate the following into Russian:',
                    prompt: 'Thank you!',
                    answer: 'Спасибо!',
                },
                {
                    type: 'translation',
                    question: 'Translate the following into Russian:',
                    prompt: 'Goodbye!',
                    answer: 'До свидания!',
                },
            ],
           }
        ]
      },
    ]
  }
];