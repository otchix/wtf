import React, { useState } from 'react';
import type { PracticeQuestion } from '../../types';
import VirtualKeyboard from '../ui/VirtualKeyboard';
import { useResponsive } from '../../hooks/useResponsive';
import { Lightbulb } from 'lucide-react';

// FIX: An interface cannot extend a union type. Create a new type for component props
// by intersecting the specific question type from the union with other props.
type FillInTheBlankProps = Extract<PracticeQuestion, { type: 'fill-in-the-blank' }> & {
    onAnswered: (isCorrect: boolean) => void;
};

const FillInTheBlank: React.FC<FillInTheBlankProps> = ({ question, answer, onAnswered }) => {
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
        setIsSubmitted(false); // Allow re-submission after editing
    }
  };
  
  const getHighlightedKey = () => {
    if (isHintActive && value.length < answer.length) {
        // Check if current input is a correct prefix
        if (answer.toLowerCase().startsWith(value.toLowerCase())) {
            return answer[value.length];
        }
    }
    return undefined; // No highlight
  };


  const getInputClass = () => {
    if (!isSubmitted) return 'input-bordered';
    return isCorrect ? 'input-success' : 'input-error';
  }

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto text-center">
      <div className="flex-1 flex flex-col items-center justify-center py-2">
        <div className="flex items-center justify-center gap-4 mb-6">
              <p className="font-semibold text-2xl text-text-primary">Fill in the blank:</p>
              <button onClick={() => setIsHintActive(prev => !prev)} className="btn btn-ghost btn-circle" aria-label="Toggle hint">
                  <Lightbulb className={isHintActive ? "text-yellow-400" : "text-text-secondary"} />
              </button>
          </div>
        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          <div className="text-2xl text-text-primary bg-base-200 p-4 rounded-lg">
              {question.split('______').map((part, i) => (
                  <React.Fragment key={i}>
                      {part}
                      {i < question.split('______').length - 1 && (
                           isMobile ? (
                              <div className={`input input-ghost inline-flex items-center justify-center w-32 md:w-48 text-center text-2xl mx-2 align-middle min-h-[3rem] ${isSubmitted ? (isCorrect ? 'text-success' : 'text-error') : ''}`}>
                                  {value || <span className="text-base-content/40">...</span>}
                              </div>
                           ) : (
                              <input
                                  type="text"
                                  value={value}
                                  onChange={(e) => {
                                      setValue(e.target.value);
                                      if (isSubmitted) setIsSubmitted(false);
                                  }}
                                  className={`input input-ghost inline-block w-32 md:w-48 text-center text-2xl mx-2 ${isSubmitted ? (isCorrect ? 'text-success' : 'text-error') : ''}`}
                                  placeholder="..."
                                  autoFocus
                              />
                           )
                      )}
                  </React.Fragment>
              ))}
          </div>
          <button type="submit" className="btn btn-primary btn-lg w-full md:w-auto" disabled={isSubmitted || !value.trim()}>
              Check
          </button>
        </form>
      </div>
      <VirtualKeyboard onKeyPress={handleVirtualKeyPress} isMobile={isMobile} highlightKey={getHighlightedKey()} />
    </div>
  );
};

export default FillInTheBlank;