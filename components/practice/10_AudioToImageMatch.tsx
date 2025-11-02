import React, { useState, useEffect, useCallback } from 'react';
import type { PracticeQuestion } from '../../types';
import { Volume2 } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';
import { motion } from 'framer-motion';

type AudioToImageMatchProps = Extract<PracticeQuestion, { type: 'audio-to-image-match' }> & {
    onAnswered: (isCorrect: boolean) => void;
};

const AudioToImageMatch: React.FC<AudioToImageMatchProps> = ({ instruction, prompt, answer, options, onAnswered }) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const handleSpeak = useCallback(async () => {
        if (isSpeaking) return;
        setIsSpeaking(true);
        try {
            await getAndPlaySpeech(prompt);
        } finally {
            setIsSpeaking(false);
        }
    }, [prompt, isSpeaking]);

    useEffect(() => {
        handleSpeak();
    }, [handleSpeak]);

    const handleSelect = (optionEn: string) => {
        if (isSubmitted) return;
        setSelected(optionEn);
        setIsSubmitted(true);
        onAnswered(optionEn === answer);
    };

    const getCardClass = (optionEn: string) => {
        if (!isSubmitted) return 'border-base-300 hover:border-brand-primary';
        if (optionEn === answer) return 'border-success ring-4 ring-success/50';
        if (optionEn === selected && optionEn !== answer) return 'border-error ring-4 ring-error/50';
        return 'border-base-300 opacity-50';
    };

    const shakeAnimation = {
        x: [0, -5, 5, -5, 5, 0],
        transition: { duration: 0.5 },
    };

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-6">
            <p className="font-semibold text-2xl text-text-primary">{instruction}</p>
            <button onClick={handleSpeak} className="btn btn-primary btn-lg">
                {isSpeaking ? <span className="loading loading-spinner"></span> : <Volume2 className="mr-2" />}
                Listen
            </button>
            <div className="grid grid-cols-2 gap-4 w-full">
                {options.map((option, index) => (
                    <motion.div
                        key={index}
                        animate={isSubmitted && selected === option.en && selected !== answer ? shakeAnimation : {}}
                    >
                        <button
                            onClick={() => handleSelect(option.en)}
                            disabled={isSubmitted}
                            className={`bg-base-100 border-4 shadow-sm rounded-xl w-full overflow-hidden text-center transition-all duration-300 ${getCardClass(option.en)}`}
                        >
                            <img 
                                src={`https://picsum.photos/seed/${option.imageSeed}/300/300`} 
                                alt={option.en} 
                                className="w-full h-full object-cover aspect-square"
                            />
                            {isSubmitted && (
                                <p className="font-semibold p-2">{option.en}</p>
                            )}
                        </button>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default AudioToImageMatch;
