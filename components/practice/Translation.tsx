import React, { useState } from 'react';
import type { PracticeQuestion } from '../../types';
import VirtualKeyboard from '../ui/VirtualKeyboard';
import { useResponsive } from '../../hooks/useResponsive';
import { Lightbulb } from 'lucide-react';

// FIX: An interface cannot extend a union type. Create a new type for component props
// by intersecting the specific question type from the union with other props.
type TranslationProps = Extract<PracticeQuestion, { type: 'translation' }> & {
    onAnswered: (isCorrect: boolean) => void;
};

const Translation: React.FC<TranslationProps> = ({ question, prompt, answer, onAnswered }) => {
  const [value, setValue] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isHintActive, setIsHintActive] = useState(false);
  const { isMobile } = useResponsive();

  const isCorrect = value.trim().toLowerCase() === answer.toLowerCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isSubmitted) return;
    setIsSubmitted(true);
    onAnswered(isCorrect);
  };
  
  const handleVirtualKeyPress = (key: string) => {
    if (isSubmitted) return;

    if (key === 'Backspace') {
      setValue(prev => prev.slice(0, -1));
    } else if (key === ' ' || key === ',' || key === '.') {
      setValue(prev => prev + key);
    } else if (key.length === 1) {
      setValue(prev => prev + key);
    }
    
    if (isSubmitted) {
        setIsSubmitted(false);
    }
  };

  const getHighlightedKey = () => {
    if (isHintActive && value.length < answer.length) {
        if (answer.toLowerCase().startsWith(value.toLowerCase())) {
            return answer[value.length];
        }
    }
    return undefined;
  };

  const getInputClass = () => {
    if (!isSubmitted) return 'input-bordered';
    return isCorrect ? 'input-success' : 'input-error';
  }

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto">
      <div className="flex-1 flex flex-col items-center justify-center text-center py-2">
          <div className="flex items-center justify-center gap-4 mb-2">
              <p className="font-semibold text-2xl text-text-primary">{question}</p>
              <button onClick={() => setIsHintActive(prev => !prev)} className="btn btn-ghost btn-circle" aria-label="Toggle hint">
                  <Lightbulb className={isHintActive ? "text-yellow-400" : "text-text-secondary"} />
              </button>
          </div>
          <p className="text-lg text-text-secondary mb-6">{prompt}</p>
          <form onSubmit={handleSubmit} className="space-y-4 w-full">
            {isMobile ? (
                <div className={`textarea w-full text-lg ${getInputClass()} min-h-[7rem] flex items-center justify-center p-2`}>
                     {value || <span className="text-base-content/40">Your translation...</span>}
                </div>
            ) : (
                <textarea
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value);
                    if (isSubmitted) setIsSubmitted(false);
                  }}
                  className={`textarea w-full text-lg ${getInputClass()}`}
                  placeholder="Your translation..."
                  rows={3}
                  autoFocus
                />
            )}
            <button type="submit" className="btn btn-primary btn-lg w-full md:w-auto" disabled={isSubmitted || !value.trim()}>
                Check
            </button>
          </form>
      </div>
      <VirtualKeyboard onKeyPress={handleVirtualKeyPress} isMobile={isMobile} highlightKey={getHighlightedKey()} />
    </div>
  );
};

export default Translation;