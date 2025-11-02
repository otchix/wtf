import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { PracticeQuestion } from '../../types';
import { Volume2 } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';
import { motion, AnimatePresence } from 'framer-motion';
import { playCorrectSound } from '../../services/soundService';

type ChooseTranslationImageProps = Extract<PracticeQuestion, { type: 'match-image-translation' }> & {
  onAnswered: (isCorrect: boolean) => void;
};

// Generic shuffle function
const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

interface CardItem {
    prompt: string;
    answer: string;
    imageSeed: string;
    originalIndex: number;
}

const ChooseTranslationImage: React.FC<ChooseTranslationImageProps> = ({ pairs, onAnswered }) => {
    const prompts = useMemo(() => pairs.map((p, index) => ({ ...p, originalIndex: index })), [pairs]);
    const cards = useMemo(() => shuffleArray(prompts), [prompts]);
    
    const [matchedIndices, setMatchedIndices] = useState<Set<number>>(new Set());
    const [incorrectCardIndex, setIncorrectCardIndex] = useState<number | null>(null);
    const [revealedPrompts, setRevealedPrompts] = useState<Record<number, string>>({});

    // The current prompt is the first one that hasn't been matched yet.
    const currentPrompt = useMemo(() => {
        return prompts.find(p => !matchedIndices.has(p.originalIndex));
    }, [prompts, matchedIndices]);

    const handleSpeak = useCallback(async (text: string) => {
        try {
            await getAndPlaySpeech(text);
        } catch (e) {
            console.error("Speech synthesis failed", e);
        }
    }, []);

    useEffect(() => {
        // When all pairs are matched, signal completion.
        if (pairs.length > 0 && matchedIndices.size === pairs.length) {
            const timer = setTimeout(() => onAnswered(true), 500);
            return () => clearTimeout(timer);
        }
    }, [matchedIndices, pairs.length, onAnswered]);

    // Automatically play TTS for the current prompt when it changes.
    useEffect(() => {
        if (currentPrompt) {
            const timer = setTimeout(() => handleSpeak(currentPrompt.prompt), 500);
            return () => clearTimeout(timer);
        }
    }, [currentPrompt, handleSpeak]);

    const handleCardClick = (clickedCard: CardItem, clickedCardRenderIndex: number) => {
        if (!currentPrompt || matchedIndices.has(clickedCard.originalIndex)) return;

        const isCorrect = currentPrompt.originalIndex === clickedCard.originalIndex;

        if (isCorrect) {
            playCorrectSound();
            // Add to matched set, which will trigger a re-render and update `currentPrompt`.
            setMatchedIndices(prev => new Set(prev).add(currentPrompt.originalIndex));
            // Store the Russian prompt to display on the matched card.
            setRevealedPrompts(prev => ({ ...prev, [clickedCard.originalIndex]: currentPrompt.prompt }));
            setIncorrectCardIndex(null);
        } else {
            // Incorrect selection
            setIncorrectCardIndex(clickedCardRenderIndex);
            onAnswered(false); // Signal incorrect answer to parent to handle lives.
            setTimeout(() => setIncorrectCardIndex(null), 500);
        }
    };

    const shakeAnimation = {
        x: [0, -5, 5, -5, 5, 0],
        transition: { duration: 0.5, ease: "easeInOut" as const },
    };

    return (
        <motion.div layout className="w-full mx-auto flex flex-col items-center">
             <AnimatePresence>
                {currentPrompt && (
                    <motion.div
                        key="prompt-container"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto', transition: { duration: 0.4, ease: "easeInOut" }}}
                        exit={{ opacity: 0, height: 0, transition: { duration: 0.4, ease: "easeInOut" }}}
                        className="w-full overflow-hidden mb-2"
                    >
                        <div className="bg-base-100 border border-base-300 p-1 rounded-xl shadow-sm w-full">
                            <button 
                                className="flex items-center justify-center w-full text-lg font-semibold text-text-primary h-12"
                                onClick={() => handleSpeak(currentPrompt.prompt)}
                            >
                                <Volume2 className="mr-2 text-text-secondary" size={20} />
                                <span>{currentPrompt.prompt}</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-2 gap-2 w-full">
                {cards.map((card, index) => {
                    const isMatched = matchedIndices.has(card.originalIndex);
                    const isIncorrect = incorrectCardIndex === index;
                    const revealedPrompt = revealedPrompts[card.originalIndex];

                    return (
                         <motion.div
                            key={card.originalIndex}
                            animate={isIncorrect ? shakeAnimation : {}}
                            className="w-full"
                        >
                            <button
                                onClick={() => handleCardClick(card, index)}
                                disabled={isMatched}
                                className="bg-base-100 border-2 border-base-300 shadow-sm rounded-xl w-full overflow-hidden text-center transition-all duration-300 hover:border-brand-primary disabled:transform-none"
                            >
                                <figure className="w-full aspect-square overflow-hidden">
                                    <motion.img 
                                        src={`https://picsum.photos/seed/${card.imageSeed}/300/300`} 
                                        alt={card.answer} 
                                        className="w-full h-full object-cover"
                                        animate={{ filter: isMatched ? 'grayscale(100%)' : 'grayscale(0%)' }}
                                        transition={{ duration: 0.5, ease: "easeInOut" }}
                                    />
                                </figure>
                                <div className="p-1 transition-colors duration-300 min-h-[36px] flex flex-col justify-center border-t-2 border-base-300">
                                    {revealedPrompt && (
                                        <p className="font-semibold text-sm text-text-primary leading-tight">{revealedPrompt}</p>

                                    )}
                                    <p className="text-sm text-text-secondary leading-tight">{card.answer}</p>
                                </div>
                            </button>
                        </motion.div>
                    )
                })}
            </div>
        </motion.div>
    );
};

export default ChooseTranslationImage;