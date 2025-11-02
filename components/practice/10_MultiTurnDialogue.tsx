import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { PracticeQuestion } from '../../types';
import { motion } from 'framer-motion';
import { playIncorrectSound } from '../../services/soundService';
import { getAndPlaySpeech } from '../../services/ttsService';

type MultiTurnDialogueProps = Extract<PracticeQuestion, { type: 'multi-turn-dialogue' }> & {
    onAnswered: (isCorrect: boolean) => void;
};

type DialogueMessage = {
    speaker: string;
    line: string;
};

const MultiTurnDialogue: React.FC<MultiTurnDialogueProps> = ({ instruction, initialDialogue, turns, onAnswered }) => {
    const [dialogueHistory, setDialogueHistory] = useState<DialogueMessage[]>(initialDialogue || []);
    const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
    const [disabledOptions, setDisabledOptions] = useState<Set<string>>(new Set());
    const [isAiTyping, setIsAiTyping] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);
    const isMounted = useRef(true);

    useEffect(() => {
        // Cleanup on unmount
        return () => {
            isMounted.current = false;
            window.speechSynthesis.cancel();
        };
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [dialogueHistory, isAiTyping]);

    const handleSpeak = useCallback(async (text: string) => {
        if (!isMounted.current) return;
        setIsSpeaking(true);
        try {
            await getAndPlaySpeech(text);
        } catch (error) {
            console.error("Speech synthesis failed", error);
        } finally {
            if (isMounted.current) {
                setIsSpeaking(false);
            }
        }
    }, []);

    useEffect(() => {
        const playInitialSound = async () => {
            if (initialDialogue && initialDialogue.length > 0) {
                // Wait for component to mount and transition in
                await new Promise(resolve => setTimeout(resolve, 500));
                const lastInitialMessage = initialDialogue[initialDialogue.length - 1];
                if (lastInitialMessage) {
                    await handleSpeak(lastInitialMessage.line);
                }
            }
        };
        playInitialSound();
    }, [initialDialogue, handleSpeak]);


    if (!turns || turns.length === 0 || !initialDialogue) {
        return <div className="text-center text-error">Invalid question data: Missing turns or initial dialogue.</div>;
    }

    const currentTurn = turns[currentTurnIndex];

    const handleSelect = async (option: string) => {
        if (isAiTyping || disabledOptions.has(option) || isSpeaking || !currentTurn) return;

        if (option === currentTurn.correctAnswer) {
            // Correct choice
            
            // 1. Add user's message to chat FIRST for immediate visual feedback.
            const userMessage: DialogueMessage = { speaker: 'You', line: option };
            setDialogueHistory(prev => [...prev, userMessage]);

            // 2. Play audio for the user's correct choice.
            await handleSpeak(option);
            if (!isMounted.current) return;

            // 3. AI starts "typing" after user's audio finishes.
            setIsAiTyping(true);
            const aiResponseLine = currentTurn.aiResponse.line;
            // Dynamic delay based on response length for a more natural feel.
            const typingDelay = 800 + (aiResponseLine.length * 40) + Math.random() * 400;

            setTimeout(async () => {
                if (!isMounted.current) return;

                const nextAiMessage = currentTurn.aiResponse;
                setDialogueHistory(prev => [...prev, nextAiMessage]);
                setIsAiTyping(false);
                
                // 4. Play audio for the AI's response.
                await handleSpeak(nextAiMessage.line);
                if (!isMounted.current) return;

                const nextTurnIndex = currentTurnIndex + 1;
                if (nextTurnIndex >= turns.length) {
                    // Conversation finished
                    setTimeout(() => { if (isMounted.current) onAnswered(true); }, 500);
                } else {
                    setCurrentTurnIndex(nextTurnIndex);
                    setDisabledOptions(new Set()); // Reset for next turn
                }
            }, typingDelay);

        } else {
            // Incorrect choice
            playIncorrectSound();
            setDisabledOptions(prev => new Set(prev).add(option));
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <p className="font-semibold text-2xl mb-4 text-center text-text-primary">{instruction}</p>
            
            <div className="space-y-2 bg-base-200 p-4 rounded-xl mb-6 h-64 overflow-y-auto no-scrollbar">
                {dialogueHistory.map((turn, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className={`chat ${turn.speaker === 'You' ? 'chat-end' : 'chat-start'}`}
                    >
                        <div className="chat-header text-sm text-text-secondary mb-1">{turn.speaker}</div>
                        <div className={`chat-bubble whitespace-pre-line ${turn.speaker === 'You' ? 'bg-brand-primary text-white' : 'bg-base-300 text-text-primary'}`}>
                           {turn.line}
                        </div>
                    </motion.div>
                ))}
                {isAiTyping && (
                     <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="chat chat-start"
                    >
                        <div className="chat-header text-sm text-text-secondary mb-1">{currentTurn.aiResponse.speaker}</div>
                        <div className="chat-bubble bg-base-300">
                           <span className="loading loading-dots loading-md"></span>
                        </div>
                    </motion.div>
                )}
                <div ref={chatEndRef}></div>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {currentTurn.userOptions.map((option, index) => {
                    const isDisabled = disabledOptions.has(option) || isSpeaking || isAiTyping;
                    return (
                        <button
                            key={index}
                            onClick={() => handleSelect(option)}
                            disabled={isDisabled}
                            className={`btn h-auto py-3 text-lg justify-start transition-opacity ${disabledOptions.has(option) ? 'btn-disabled opacity-40' : 'btn-outline bg-base-100'}`}
                        >
                            <span className="flex-1 text-left">{option}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default MultiTurnDialogue;