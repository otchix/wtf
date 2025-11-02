
import React, { useState } from 'react';
import type { PracticeQuestion } from '../../types';
import { Check, X } from 'lucide-react';
import { motion } from 'framer-motion';

type DialogueCompletionProps = Extract<PracticeQuestion, { type: 'dialogue-completion' }> & {
    onAnswered: (isCorrect: boolean) => void;
};

const DialogueCompletion: React.FC<DialogueCompletionProps> = ({ instruction, dialogue, options, answer, onAnswered }) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSelect = (option: string) => {
        if (isSubmitted) return;
        setSelected(option);
        setIsSubmitted(true);
        onAnswered(option === answer);
    };

    const getButtonClass = (option: string) => {
        if (!isSubmitted) return 'btn-outline bg-base-100';
        if (option === answer) return 'btn-success text-white';
        if (option === selected && option !== answer) return 'btn-error text-white';
        return 'btn-disabled bg-base-200';
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <p className="font-semibold text-2xl mb-4 text-center text-text-primary">{instruction}</p>
            
            <div className="space-y-2 bg-base-200 p-4 rounded-xl mb-6">
                {dialogue.map((turn, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className={`chat ${index % 2 === 0 ? 'chat-start' : 'chat-end'}`}
                    >
                        <div className="chat-header text-sm text-text-secondary mb-1">{turn.speaker}</div>
                        <div className={`chat-bubble whitespace-pre-line ${index % 2 === 0 ? 'bg-base-300 text-text-primary' : 'bg-brand-primary/80 text-white'}`}>
                           {turn.line}
                        </div>
                    </motion.div>
                ))}
                {isSubmitted && (
                    <motion.div
                        key="user-answer"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.2 }}
                        className={`chat ${dialogue.length % 2 === 0 ? 'chat-start' : 'chat-end'}`}
                    >
                        <div className="chat-header text-sm text-text-secondary mb-1">You</div>
                        <div className="chat-bubble whitespace-pre-line bg-brand-primary text-white">
                           {answer}
                        </div>
                    </motion.div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-3">
                {options.map((option, index) => (
                    <button
                        key={index}
                        onClick={() => handleSelect(option)}
                        disabled={isSubmitted}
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

export default DialogueCompletion;
