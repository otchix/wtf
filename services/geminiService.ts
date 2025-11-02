import { GoogleGenAI, Type } from "@google/genai";
import type { Message, GeminiChatResponse, PracticeQuestion } from '../types';

// FIX: Per coding guidelines, initialize with a named apiKey parameter.
// Assume API_KEY is available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const model = 'gemini-2.5-flash';

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    response: {
      type: Type.STRING,
      description: 'Your main response to the user.'
    },
    suggestions: {
      type: Type.ARRAY,
      description: 'Three concise, helpful, and varied suggestions for the user to say next. These should be in Russian with English translations in parentheses.',
      items: {
        type: Type.STRING
      }
    }
  },
  required: ['response', 'suggestions']
};

export const getAIResponse = async (history: Message[], newMessage: string, scenario: 'general' | 'cafe'): Promise<GeminiChatResponse> => {
  let systemInstruction = "You are a helpful and patient Russian language tutor. Provide clear explanations and examples. Keep answers concise unless asked for details. If you provide Russian text, always include a simple English translation in parentheses. Also provide three suggestions for the user's next message.";

  if (scenario === 'cafe') {
    systemInstruction = "You are a friendly barista in a Russian coffee shop. The user is a language learner trying to practice. Role-play with them, respond in simple Russian, and provide English translations in parentheses. Keep your responses short and natural for a cafe setting. Also provide three suggestions for the user's next message.";
  }
  
  // FIX: The `history` parameter already contains the full conversation history.
  const contents = history;

  try {
    // FIX: Replaced deprecated `ai.chats.create` with `ai.models.generateContent`.
    const result = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });
    
    const jsonText = result.text.trim();
    // In case the response is not valid JSON, we provide a fallback.
    try {
        const parsed = JSON.parse(jsonText) as GeminiChatResponse;
        return parsed;
    } catch (e) {
        console.error("Failed to parse Gemini JSON response:", jsonText);
        return {
            response: jsonText, // return the raw text if parsing fails
            suggestions: [],
        };
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return {
        response: "Извините, у меня возникла проблема. Пожалуйста, попробуйте еще раз. (Sorry, I encountered a problem. Please try again.)",
        suggestions: []
    };
  }
};

// --- New AI Question Generation Service ---

const questionSchemas: Record<string, any> = {
    'translate-word-bank': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['translate-word-bank'] },
            instruction: { type: Type.STRING, description: "e.g., 'Write this in English'" },
            prompt: { type: Type.STRING, description: "A simple Russian sentence or phrase." },
            answer: { type: Type.STRING, description: "The correct English translation of the prompt." },
            distractors: { type: Type.ARRAY, description: "An array of 3-4 incorrect English words.", items: { type: Type.STRING } }
        },
        required: ['type', 'instruction', 'prompt', 'answer', 'distractors']
    },
    'listen-transcribe-word-bank': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['listen-transcribe-word-bank'] },
            instruction: { type: Type.STRING, description: "e.g., 'Tap what you hear'" },
            prompt: { type: Type.STRING, description: "A simple Russian sentence or phrase." },
            answer: { type: Type.STRING, description: "The same Russian sentence as the prompt." },
            distractors: { type: Type.ARRAY, description: "An array of 3-4 incorrect Russian words.", items: { type: Type.STRING } }
        },
        required: ['type', 'instruction', 'prompt', 'answer', 'distractors']
    },
    'matching': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['matching'] },
            instruction: { type: Type.STRING, description: "e.g., 'Match the pairs'" },
            pairs: {
                type: Type.ARRAY,
                description: "An array of 5 Russian words/phrases and their English translations.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        prompt: { type: Type.STRING, description: "A Russian word or phrase." },
                        answer: { type: Type.STRING, description: "The corresponding English translation." }
                    },
                    required: ['prompt', 'answer']
                }
            }
        },
        required: ['type', 'instruction', 'pairs']
    },
    'match-image-translation': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['match-image-translation'] },
            instruction: { type: Type.STRING, description: "e.g., 'Choose the correct image'" },
            pairs: {
                type: Type.ARRAY,
                description: "An array of 4 pairs of Russian words and their English translations. The English translation MUST be a single, concrete, picturable noun (e.g., 'cat', 'house', 'apple').",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        prompt: { type: Type.STRING, description: "A Russian concrete noun." },
                        answer: { type: Type.STRING, description: "The corresponding single English concrete noun." }
                    },
                    required: ['prompt', 'answer']
                }
            }
        },
        required: ['type', 'instruction', 'pairs']
    },
    'multiple-choice': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['multiple-choice'] },
            question: { type: Type.STRING, description: "A multiple-choice question about Russian grammar or vocabulary." },
            options: { type: Type.ARRAY, description: "An array of 3-4 possible answers.", items: { type: Type.STRING } },
            answer: { type: Type.STRING, description: "The correct answer, which must be one of the options." }
        },
        required: ['type', 'question', 'options', 'answer']
    },
    'fill-in-the-blank': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['fill-in-the-blank'] },
            question: { type: Type.STRING, description: "A Russian sentence with a blank denoted by '______'." },
            answer: { type: Type.STRING, description: "The single Russian word that correctly fills the blank." }
        },
        required: ['type', 'question', 'answer']
    },
    'translation': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['translation'] },
            question: { type: Type.STRING, description: "e.g., 'Translate the following into Russian:'" },
            prompt: { type: Type.STRING, description: "A simple English sentence to be translated." },
            answer: { type: Type.STRING, description: "The correct Russian translation of the prompt." }
        },
        required: ['type', 'question', 'prompt', 'answer']
    },
    'sentence-scramble': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['sentence-scramble'] },
            instruction: { type: Type.STRING, description: "e.g., 'Put the words in the correct order'" },
            prompt: { type: Type.STRING, description: "The English translation of the sentence." },
            answer: { type: Type.STRING, description: "A simple, correct Russian sentence (3-5 words)." },
            scrambledWords: { type: Type.ARRAY, description: "An array containing the words of the Russian sentence in a random order.", items: { type: Type.STRING } }
        },
        required: ['type', 'instruction', 'prompt', 'answer', 'scrambledWords']
    },
    'dialogue-completion': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['dialogue-completion'] },
            instruction: { type: Type.STRING, description: "e.g., 'Choose the best response'" },
            dialogue: {
                type: Type.ARRAY,
                description: "An array of 1-2 dialogue turns to provide context. The last turn is from a speaker 'A'. The user must choose a response for speaker 'B'.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        speaker: { type: Type.STRING, description: "e.g., 'Alex' or 'Barista'" },
                        line: { type: Type.STRING, description: "The dialogue line in Russian." }
                    },
                    required: ['speaker', 'line']
                }
            },
            options: { type: Type.ARRAY, description: "An array of 3 possible Russian responses for the user.", items: { type: Type.STRING } },
            answer: { type: Type.STRING, description: "The most logical response from the options." }
        },
        required: ['type', 'instruction', 'dialogue', 'options', 'answer']
    },
    'audio-to-image-match': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['audio-to-image-match'] },
            instruction: { type: Type.STRING, description: "e.g., 'Listen and choose the correct image'" },
            prompt: { type: Type.STRING, description: "A single, concrete, picturable Russian noun (e.g., 'кошка', 'дом', 'яблоко')." },
            answer: { type: Type.STRING, description: "The English translation of the prompt." },
            options: {
                type: Type.ARRAY,
                description: "An array of 4 objects, each representing an image option. One must correspond to the prompt. The others are distractors.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        en: { type: Type.STRING, description: "A single English concrete noun for the image." },
                        imageSeed: { type: Type.STRING, description: "A unique string to be used as a seed for an image URL, derived from the English noun (e.g., 'cat', 'red-apple')." }
                    },
                    required: ['en', 'imageSeed']
                }
            }
        },
        required: ['type', 'instruction', 'prompt', 'answer', 'options']
    },
    'multi-turn-dialogue': {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: ['multi-turn-dialogue'] },
            instruction: { type: Type.STRING, description: "e.g., 'Complete the conversation.'" },
            initialDialogue: {
                type: Type.ARRAY,
                description: "An array of 1-3 dialogue turns to start the conversation. The last line should be from the AI, prompting the user for a response.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        speaker: { type: Type.STRING },
                        line: { type: Type.STRING }
                    },
                    required: ['speaker', 'line']
                }
            },
            turns: {
                type: Type.ARRAY,
                description: "An array of 2-3 interactive turns for the user. Each turn represents a point where the user must choose a response.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        userOptions: {
                            type: Type.ARRAY,
                            description: "An array of 3 possible Russian user responses.",
                            items: { type: Type.STRING }
                        },
                        correctAnswer: {
                            type: Type.STRING,
                            description: "The correct/most natural response from the userOptions."
                        },
                        aiResponse: {
                            type: Type.OBJECT,
                            properties: {
                                speaker: { type: Type.STRING },
                                line: { type: Type.STRING, description: "The AI's next line, responding to the user's correctAnswer." }
                            },
                            required: ['speaker', 'line']
                        }
                    },
                    required: ['userOptions', 'correctAnswer', 'aiResponse']
                }
            }
        },
        required: ['type', 'instruction', 'initialDialogue', 'turns']
    }
};

export const generatePracticeQuestion = async (
    questionType: PracticeQuestion['type'],
    previousAnswers: string[] = []
): Promise<PracticeQuestion | null> => {
    const schema = questionSchemas[questionType];
    let userPrompt = `Generate one practice question of type "${questionType}".`;
    if (questionType === 'multi-turn-dialogue') {
        userPrompt += " The dialogue should be a natural, coherent conversation between two speakers. The user should be one of the speakers. The turns should logically follow each other. Ensure the options provided to the user are plausible, with one being clearly the most appropriate response. The AI's response should be a direct and natural reaction to the user's correct answer.";
    }
    if (previousAnswers.length > 0) {
        // Use the last 5 answers to keep the prompt concise but still provide context.
        const answersToAvoid = previousAnswers.slice(-5).join('; ');
        userPrompt += ` The answer should not be substantively similar to any of these past answers: "${answersToAvoid}".`;
    }

    if (!schema) {
        console.error(`No schema defined for question type: ${questionType}`);
        return null;
    }

    const systemInstruction = `You are a Russian language expert creating practice questions for A1-level learners. The questions must be simple, common, and grammatically correct. Ensure the vocabulary and grammar are suitable for absolute beginners. Generate one question in the specified JSON format. CRUCIALLY, you MUST NOT generate a question if its primary answer or main content (e.g., the words in a matching exercise) has already been provided in the user prompt. Ensure variety and creativity.`;

    try {
        const result = await ai.models.generateContent({
            model: model,
            contents: userPrompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: schema,
            },
        });

        const jsonText = result.text.trim();
        const parsedQuestion = JSON.parse(jsonText);

        return parsedQuestion as PracticeQuestion;

    } catch (error) {
        console.error(`Error generating question of type ${questionType}:`, error);
        return null;
    }
};
