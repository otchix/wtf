import React, { useState } from 'react';
import type { PracticeQuestion } from '../../types';
import { Check, X } from 'lucide-react';

// FIX: An interface cannot extend a union type. Create a new type for component props
// by intersecting the specific question type from the union with other props.
type MultipleChoiceProps = Extract<PracticeQuestion, { type: 'multiple-choice' }> & {
    onAnswered: (isCorrect: boolean) => void;
};

const MultipleChoice: React.FC<MultipleChoiceProps> = ({ question, options = [], answer, onAnswered }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSelect = (option: string) => {
    if (isSubmitted) return;
    setSelected(option);
    setIsSubmitted(true);
    onAnswered(option === answer);
  };

  const getButtonClass = (option: string) => {
    if (!isSubmitted) return 'btn-outline bg-base-100'; // Add bg for better visibility
    if (option === answer) return 'btn-success text-white';
    if (option === selected && option !== answer) return 'btn-error text-white';
    // Mute the other options after selection
    return 'btn-disabled bg-base-200';
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <p className="font-semibold text-2xl mb-6 text-center text-text-primary">{question}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleSelect(option)}
            disabled={isSubmitted && selected !== option}
            className={`btn h-auto py-3 text-lg justify-start ${getButtonClass(option)}`}
          >
            {isSubmitted && option === answer && <Check className="mr-2 h-6 w-6" />}
            {isSubmitted && option === selected && option !== answer && <X className="mr-2 h-6 w-6" />}
            <span className="flex-1 text-left">{option}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MultipleChoice;