import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

// FIX: Made shuffleArray generic to handle arrays of objects.
const shuffleArray = <T,>(array: T[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

interface WordBankProps {
  words: string[];
  onSelect: (word: string, index: number) => void;
  disabledIndices: Set<number>;
}

const WordBank: React.FC<WordBankProps> = ({ words, onSelect, disabledIndices }) => {
  // useMemo to shuffle only once when the words prop changes
  const shuffledWords = useMemo(() => {
    const indexedWords = words.map((word, index) => ({ word, originalIndex: index }));
    const shuffled = shuffleArray(indexedWords);
    return shuffled;
  }, [words]);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {/* FIX: Destructuring from object element now works correctly. */}
      {shuffledWords.map(({ word, originalIndex }) => {
        const isDisabled = disabledIndices.has(originalIndex);
        return (
          <motion.button
            key={originalIndex}
            layoutId={`word-${originalIndex}`}
            onClick={() => onSelect(word, originalIndex)}
            disabled={isDisabled}
            className="btn btn-outline btn-lg"
            style={{
              opacity: isDisabled ? 0.3 : 1,
              cursor: isDisabled ? 'not-allowed' : 'pointer',
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            {word}
          </motion.button>
        );
      })}
    </div>
  );
};

export default WordBank;
