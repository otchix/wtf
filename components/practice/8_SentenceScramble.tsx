import React, { useState, useMemo } from 'react';
import type { PracticeQuestion } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { checkAnswer, AnswerCheckResult } from '../../services/answerChecker';

type SentenceScrambleProps = Extract<PracticeQuestion, { type: 'sentence-scramble' }> & {
    onAnswered: (isCorrect: boolean) => void;
};

type SelectedWord = { word: string; originalIndex: number };

const SentenceScramble: React.FC<SentenceScrambleProps> = ({ instruction, prompt, answer, scrambledWords, onAnswered }) => {
    const [selectedWords, setSelectedWords] = useState<SelectedWord[]>([]);
    const [disabledBankIndices, setDisabledBankIndices] = useState<Set<number>>(new Set());
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isShaking, setIsShaking] = useState(false);
    const [result, setResult] = useState<AnswerCheckResult | null>(null);

    const indexedScrambledWords = useMemo(() => 
        scrambledWords.map((word, index) => ({ word, originalIndex: index })), 
    [scrambledWords]);

    const handleWordSelect = (word: string, index: number) => {
        if (isSubmitted) return;
        setSelectedWords(prev => [...prev, { word, originalIndex: index }]);
        setDisabledBankIndices(prev => new Set(prev).add(index));
    };

    const handleAnswerWordClick = (word: SelectedWord, index: number) => {
        if (isSubmitted) return;
        setSelectedWords(prev => prev.filter((_, i) => i !== index));
        setDisabledBankIndices(prev => {
            const newSet = new Set(prev);
            newSet.delete(word.originalIndex);
            return newSet;
        });
    };

    const handleCheck = () => {
        if (selectedWords.length === 0) return;
        const userAnswer = selectedWords.map(w => w.word).join(' ');
        const checkResult = checkAnswer(userAnswer, answer);
        
        setResult(checkResult);
        setIsSubmitted(true);
        onAnswered(checkResult === 'correct' || checkResult === 'almost-correct');

        if (checkResult === 'incorrect') {
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 600);
        }
    };

    const getAnswerBubbleClass = () => {
        if (!isSubmitted) return '';
        if (result === 'correct' || result === 'almost-correct') return 'btn-success text-white';
        return 'btn-error text-white';
    };

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-8">
            <div className="text-center">
                <p className="font-semibold text-2xl text-text-primary">{instruction}</p>
                <p className="text-lg text-text-secondary mt-1">{prompt}</p>
            </div>
            
            <motion.div
                className="min-h-[60px] border-b-2 border-base-300 flex flex-wrap items-center justify-center gap-2 pb-2 w-full"
                animate={isShaking ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.6 } } : {}}
            >
                <AnimatePresence>
                    {selectedWords.map((word, index) => (
                        <motion.button 
                            layoutId={`word-${word.originalIndex}`} 
                            key={`${word.originalIndex}-${index}`} 
                            onClick={() => handleAnswerWordClick(word, index)} 
                            className={`btn transition-colors duration-300 ${isSubmitted ? getAnswerBubbleClass() : 'btn-primary'}`}
                            animate={{ scale: [1, 1.05, 1], transition: { duration: 0.6 } }}
                            exit={{ opacity: 0, scale: 0.8 }}
                        >
                            {word.word}
                        </motion.button>
                    ))}
                </AnimatePresence>
            </motion.div>

            <div className="flex flex-wrap items-center justify-center gap-2">
                {indexedScrambledWords.map(({ word, originalIndex }) => {
                    const isDisabled = disabledBankIndices.has(originalIndex);
                    return (
                        <motion.button
                            key={originalIndex}
                            layoutId={`word-${originalIndex}`}
                            onClick={() => handleWordSelect(word, originalIndex)}
                            disabled={isDisabled}
                            className="btn btn-outline btn-lg"
                            style={{ opacity: isDisabled ? 0.3 : 1, cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        >
                            {word}
                        </motion.button>
                    );
                })}
            </div>
            
            {!isSubmitted && (
                 <button 
                    onClick={handleCheck} 
                    disabled={selectedWords.length === 0}
                    className="btn btn-primary btn-lg mt-4"
                >
                    Check
                </button>
            )}
        </div>
    );
};

export default SentenceScramble;
