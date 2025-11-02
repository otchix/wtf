import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { PracticeQuestion } from '../../types';
import VirtualKeyboard from '../ui/VirtualKeyboard';
import { useResponsive } from '../../hooks/useResponsive';
import { Lightbulb, Volume2 } from 'lucide-react';
import { checkAnswer, AnswerCheckResult } from '../../services/answerChecker';
import { getAndPlaySpeech } from '../../services/ttsService';

type FillInTheBlankProps = Extract<PracticeQuestion, { type: 'fill-in-the-blank' }> & {
    onAnswered: (result: AnswerCheckResult) => void;
};

const FillInTheBlank: React.FC<FillInTheBlankProps> = ({ question, answer, onAnswered }) => {
  const [value, setValue] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isHintActive, setIsHintActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakingRef = useRef(false);
  const { isMobile } = useResponsive();
  
  const { russianSentence, englishTranslation } = useMemo(() => {
    const match = question.match(/(.+)\s\((.+)\)/);
    if (match) {
        return { russianSentence: match[1].trim(), englishTranslation: match[2].trim() };
    }
    return { russianSentence: question, englishTranslation: '' };
  }, [question]);

  const fullRussianSentence = useMemo(() => {
    return russianSentence.replace('______', answer);
  }, [russianSentence, answer]);

  const handleSpeak = useCallback(async () => {
    if (speakingRef.current) return;
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      await getAndPlaySpeech(fullRussianSentence);
    } catch (e) {
      console.error("Speech synthesis failed", e);
    } finally {
      speakingRef.current = false;
      setIsSpeaking(false);
    }
  }, [fullRussianSentence]);

  useEffect(() => {
    const timer = setTimeout(() => {
        handleSpeak();
    }, 500); // Delay to not be abrupt
    return () => {
      clearTimeout(timer);
      window.speechSynthesis.cancel();
    };
  }, [handleSpeak]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isSubmitted) return;
    
    const result = checkAnswer(value, answer);
    setIsSubmitted(true);
    onAnswered(result);
  };
  
  const handleVirtualKeyPress = (key: string) => {
    if (isSubmitted) return;

    const highlightKey = getHighlightedKey();

    if (isHintActive && key !== 'Backspace') {
        if (!highlightKey || key.toLowerCase() !== highlightKey.toLowerCase()) {
            return;
        }
    }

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

  const getInputLineClass = () => {
    if (!isSubmitted) return 'border-base-content/30 focus-within:border-primary';
    const result = checkAnswer(value, answer);
    if (result === 'correct') return 'border-success';
    if (result === 'almost-correct') return 'border-warning';
    return 'border-error';
  };

  const getInputTextClass = () => {
    if (!isSubmitted) return 'text-text-primary';
    const result = checkAnswer(value, answer);
    if (result === 'correct') return 'text-success';
    if (result === 'almost-correct') return 'text-warning';
    return 'text-error';
  };

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto text-center">
      <div className="flex-1 flex flex-col items-center justify-center py-2">
        <div className="flex items-center justify-center gap-4 mb-4">
              <p className="font-semibold text-2xl text-text-primary">Fill in the blank:</p>
              <button onClick={() => setIsHintActive(prev => !prev)} className="btn btn-ghost btn-circle" aria-label="Toggle hint">
                  <Lightbulb className={isHintActive ? "text-yellow-400" : "text-text-secondary"} />
              </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4 w-full">
            <div className="bg-base-200 p-4 rounded-lg">
                <div className="flex items-center justify-center gap-2">
                    <p className="text-2xl text-text-primary">
                        {russianSentence.split('______').map((part, i) => (
                            <React.Fragment key={i}>
                                {part}
                                {i < russianSentence.split('______').length - 1 && (
                                    isMobile ? (
                                        <span
                                          className={`bg-transparent border-b-2 inline-block text-center text-2xl mx-2 px-1 pb-1 align-bottom transition-colors duration-300 ${getInputLineClass()} ${getInputTextClass()}`}
                                          style={{ width: `${answer.length + 4}ch`, minWidth: '8ch' }}
                                        >
                                            {value || <span className="text-base-content/40">...</span>}
                                        </span>
                                    ) : (
                                        <input
                                            type="text"
                                            value={value}
                                            onChange={(e) => {
                                                setValue(e.target.value);
                                                if (isSubmitted) setIsSubmitted(false);
                                            }}
                                            className={`bg-transparent border-0 border-b-2 focus:outline-none focus:ring-0 inline-block text-center text-2xl mx-2 px-1 pb-1 align-bottom transition-colors duration-300 ${getInputLineClass()} ${getInputTextClass()}`}
                                            style={{ width: `${answer.length + 4}ch`, minWidth: '8ch' }}
                                            placeholder="..."
                                            autoFocus
                                        />
                                    )
                                )}
                            </React.Fragment>
                        ))}
                    </p>
                     <button type="button" onClick={handleSpeak} disabled={isSpeaking} className="btn btn-ghost btn-circle">
                        {isSpeaking ? <span className="loading loading-spinner"></span> : <Volume2 />}
                    </button>
                </div>
                {englishTranslation && (
                    <p className="text-lg text-text-secondary mt-2">{englishTranslation}</p>
                )}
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
