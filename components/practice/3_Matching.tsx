

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { PracticeQuestion } from '../../types';
import { Volume2 } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';
import { motion } from 'framer-motion';
import { playCorrectSound } from '../../services/soundService';
import { useResponsive } from '../../hooks/useResponsive';

type MatchingProps = Extract<PracticeQuestion, { type: 'matching' }> & {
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

// Interface for items to track original index
interface Item {
  value: string;
  originalIndex: number;
}

const isRussian = (text: string) => /[а-яА-ЯёЁ]/.test(text);

const Matching: React.FC<MatchingProps> = ({ pairs, onAnswered }) => {
  // Defensive guard to prevent crashes and blank screens if pairs are missing or empty
  if (!Array.isArray(pairs) || pairs.length === 0) {
    return (
        <div className="text-center text-red-500 font-semibold p-4 bg-red-100 rounded-lg">
            Error: Could not load matching exercise. Data is missing.
        </div>
    );
  }

  const { isMobile } = useResponsive();

  const prompts = useMemo(() => 
    pairs.map((p, index): Item => ({ value: p.prompt, originalIndex: index })), 
    [pairs]
  );
  
  const [answers, setAnswers] = useState<Item[]>(() => 
    shuffleArray(pairs.map((p, index): Item => ({ value: p.answer, originalIndex: index })))
  );
  
  const [matchedPairs, setMatchedPairs] = useState<Set<number>>(new Set());
  const [selectedPrompt, setSelectedPrompt] = useState<Item | null>(null);
  const [incorrectAnswer, setIncorrectAnswer] = useState<Item | null>(null);
  const [matchedHeights, setMatchedHeights] = useState<Record<number, number>>({});
  const promptRefs = useRef<Map<number, HTMLButtonElement | null>>(new Map());
  const answerRefs = useRef<Map<number, HTMLButtonElement | null>>(new Map());


  const currentPrompt = useMemo(() => {
    return prompts.find(p => !matchedPairs.has(p.originalIndex));
  }, [prompts, matchedPairs]);

  const handleSpeak = useCallback(async (text: string) => {
    try {
        await getAndPlaySpeech(text);
    } catch (e) {
        console.error("Speech synthesis failed", e);
    }
  }, []);

  useEffect(() => {
    if (currentPrompt) {
        setSelectedPrompt(currentPrompt);
        handleSpeak(currentPrompt.value);
    }
  }, [currentPrompt, handleSpeak]);

  useEffect(() => {
    if (pairs.length > 0 && matchedPairs.size === pairs.length) {
      const timer = setTimeout(() => onAnswered(true), 500);
      return () => clearTimeout(timer);
    }
  }, [matchedPairs, pairs.length, onAnswered]);

  useEffect(() => {
    const newlyMatched = [...matchedPairs].filter(index => matchedHeights[index] === undefined);

    if (newlyMatched.length === 0) return;

    // Use a timeout to allow framer-motion to finish animating the layout shift
    // before we measure the final height. The animation duration is 0.3s.
    const timer = setTimeout(() => {
      const newHeights: Record<number, number> = {};
      
      for (const index of newlyMatched) {
        const promptEl = promptRefs.current.get(index);
        const answerEl = answerRefs.current.get(index);

        if (promptEl && answerEl) {
          const promptHeight = promptEl.offsetHeight;
          const answerHeight = answerEl.offsetHeight;
          const maxHeight = Math.max(promptHeight, answerHeight);
          
          if (promptHeight !== maxHeight || answerHeight !== maxHeight) {
             newHeights[index] = maxHeight;
          }
        }
      }

      if (Object.keys(newHeights).length > 0) {
        setMatchedHeights(prev => ({ ...prev, ...newHeights }));
      }
    }, 350); // Slightly longer than the 0.3s animation duration

    return () => clearTimeout(timer);

  }, [matchedPairs, matchedHeights]);


  const handleAnswerClick = (answer: Item) => {
    if (!selectedPrompt || matchedPairs.has(answer.originalIndex)) return;

    const isCorrect = selectedPrompt.originalIndex === answer.originalIndex;

    if (isCorrect) {
      playCorrectSound();
      // Only speak the answer if it's in Russian.
      if (isRussian(answer.value)) {
        handleSpeak(answer.value);
      }
      setMatchedPairs(prev => new Set(prev).add(selectedPrompt.originalIndex));
      setIncorrectAnswer(null);
      
      // Reorder the answers list so the matched one is in its final position for the animation
      setAnswers(currentAnswers => {
        const newAnswers = [...currentAnswers];
        const matchedAnswerIndexInShuffled = newAnswers.findIndex(a => a.originalIndex === answer.originalIndex);
        const targetIndex = selectedPrompt.originalIndex;

        // Swap the matched answer with whatever is at the target position.
        // This moves the matched answer into its final, sorted spot.
        if (matchedAnswerIndexInShuffled !== -1 && matchedAnswerIndexInShuffled !== targetIndex) {
            [newAnswers[matchedAnswerIndexInShuffled], newAnswers[targetIndex]] = [newAnswers[targetIndex], newAnswers[matchedAnswerIndexInShuffled]];
        }
        return newAnswers;
      });
      // The current prompt will update in the next render via the useMemo hook
      // which will then update the selected prompt via useEffect.

    } else {
      setIncorrectAnswer(answer);
      onAnswered(false); // Signal incorrect answer to parent
      setTimeout(() => setIncorrectAnswer(null), 500);
    }
  };

  const shakeAnimation = {
    x: [0, -5, 5, -5, 5, 0],
    transition: { duration: 0.5, ease: "easeInOut" as const },
  };
  
  // The grid gap is `gap-x-3` (12px).
  // To leave a small gap of ~4px, we need to move each side by: (12 - 4) / 2 = 4px
  const connectDistance = 4;

  const colClasses = isMobile ? 'space-y-1' : 'space-y-2';
  const btnHeightClass = isMobile ? 'h-auto min-h-[3.25rem] py-2' : 'h-14';
  const btnTextClass = isMobile ? 'text-base' : 'text-sm';

  return (
    <div className="w-full max-w-lg mx-auto grid grid-cols-2 gap-x-3 py-4">
      {/* Column A: Prompts */}
      <div className={colClasses}>
        {prompts.map((prompt) => {
          const isMatched = matchedPairs.has(prompt.originalIndex);
          const isCurrent = currentPrompt?.originalIndex === prompt.originalIndex;
          const height = matchedHeights[prompt.originalIndex];
          const placeholderHeight = isMobile ? '3.3rem' : '3.5rem';

          // Only render matched items and the current one. Future items are placeholders.
          if (!isMatched && !isCurrent) {
            return <div key={`placeholder-${prompt.originalIndex}`} style={{ height: placeholderHeight }}></div>;
          }

          return (
            <motion.div 
              key={`prompt-${prompt.originalIndex}`} 
              layout
              animate={{ x: isMatched ? connectDistance : 0 }} // Moves closer on match
              transition={{ type: 'tween', ease: 'easeOut', duration: 0.3 }}
            >
              <button
                ref={el => promptRefs.current.set(prompt.originalIndex, el)}
                style={height ? { height: `${height}px` } : {}}
                disabled={isMatched}
                className={`btn ${btnHeightClass} w-full justify-start ${btnTextClass} whitespace-normal transition-all duration-300 rounded-r-none
                  ${isMatched ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' : 'bg-base-200 border-base-300'}
                  ${isCurrent ? 'ring-2 ring-brand-primary' : ''}
                  ${!isMatched && !isCurrent ? 'hover:border-brand-primary/50' : ''}
                `}
              >
                <span className="font-semibold text-left flex-1">{prompt.value}</span>
                {isMatched ? null : <Volume2 size={isMobile ? 16 : 18} className="text-text-secondary/70 ml-1 flex-shrink-0" />}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Column B: Answers */}
      <div className={colClasses}>
        {answers.map((answer) => {
          const isMatched = matchedPairs.has(answer.originalIndex);
          const isIncorrect = incorrectAnswer?.originalIndex === answer.originalIndex;
          const height = matchedHeights[answer.originalIndex];

          return (
            <motion.div 
                key={`answer-${answer.originalIndex}`}
                layout
                animate={isIncorrect ? shakeAnimation : { x: isMatched ? -connectDistance : 0 }} // Moves closer on match
                transition={{ type: 'tween', ease: 'circOut', duration: 0.4 }}
            >
              <button
                ref={el => answerRefs.current.set(answer.originalIndex, el)}
                onClick={() => handleAnswerClick(answer)}
                style={height ? { height: `${height}px` } : {}}
                disabled={isMatched}
                className={`btn ${btnHeightClass} w-full justify-start ${btnTextClass} whitespace-normal transition-all duration-300 rounded-l-none
                  ${isMatched ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 opacity-60' : 'bg-base-200 border-base-300'}
                  ${isIncorrect ? 'border-red-500/50 bg-red-500/10' : ''}
                  ${!isMatched && !isIncorrect ? 'hover:border-brand-primary/50' : ''}
                `}
              >
                <span className="text-left flex-1">{answer.value}</span>
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Matching;