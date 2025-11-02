import React, { useState, useEffect } from 'react';
import type { PracticeQuestion } from '../../types';
import VirtualKeyboard from '../ui/VirtualKeyboard';
import { useResponsive } from '../../hooks/useResponsive';
import { Lightbulb, Volume2 } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';
import { checkAnswer, AnswerCheckResult } from '../../services/answerChecker';

type TranslationProps = Extract<PracticeQuestion, { type: 'translation' }> & {
    onAnswered: (result: AnswerCheckResult) => void;
};

const Translation: React.FC<TranslationProps> = ({ question, prompt, answer, onAnswered }) => {
  const [value, setValue] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isHintActive, setIsHintActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Effect to auto-play audio when the question changes
  useEffect(() => {
    let isCancelled = false;
    const playAudio = async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      if (isCancelled) return;
      setIsSpeaking(true);
      try {
        await getAndPlaySpeech(answer);
      } catch (e) {
        console.error("Speech failed", e);
      } finally {
        if (!isCancelled) {
          setIsSpeaking(false);
        }
      }
    };
    playAudio();
    return () => {
      isCancelled = true;
      window.speechSynthesis.cancel();
    };
  }, [answer]);

  const handleSpeakButtonClick = async () => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    try {
      await getAndPlaySpeech(answer);
    } catch (e) {
      console.error("Speech failed", e);
    } finally {
      setIsSpeaking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isSubmitted) return;

    const result = checkAnswer(value, answer);
    setIsSubmitted(true);
    onAnswered(result);
  };
  
  const handleVirtualKeyPress = (key: string) => {
    const highlightKey = getHighlightedKey();

    // When hint is active, only allow typing the highlighted key or backspace.
    // If a typo was made, no key will be highlighted, and only backspace will be allowed.
    if (isHintActive && key !== 'Backspace') {
        if (!highlightKey || key.toLowerCase() !== highlightKey.toLowerCase()) {
            return;
        }
    }

    setValue(currentValue => {
        if (key === 'Backspace') {
            return currentValue.slice(0, -1);
        }
        if (key === ' ' || key === ',' || key === '.') {
            return currentValue + key;
        }
        if (key.length === 1) {
            return currentValue + key;
        }
        return currentValue;
    });
    
    if (isSubmitted) setIsSubmitted(false);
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
    if (!isSubmitted) return 'textarea-bordered';
    const result = checkAnswer(value, answer);
    if (result === 'correct') return 'textarea-success';
    if (result === 'almost-correct') return 'textarea-warning';
    return 'textarea-error';
  }
  
  const handleTextAreaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    if (isSubmitted) setIsSubmitted(false);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto">
      <div className="flex-grow flex flex-col items-center justify-center text-center px-2">
          <div className="flex items-center justify-center gap-4">
              <p className="font-semibold text-2xl text-text-primary">{question}</p>
              <button onClick={() => setIsHintActive(prev => !prev)} className="btn btn-ghost btn-circle" aria-label="Toggle hint">
                  <Lightbulb className={isHintActive ? "text-yellow-400" : "text-text-secondary"} />
              </button>
          </div>
           <div className="flex items-center justify-center gap-2 mb-2">
              <p className="text-lg text-text-secondary">{prompt}</p>
              <button onClick={handleSpeakButtonClick} className="btn btn-ghost btn-circle" disabled={isSpeaking} aria-label="Listen to the Russian answer">
                  {isSpeaking ? <span className="loading loading-spinner"></span> : <Volume2 />}
              </button>
            </div>
          <form onSubmit={handleSubmit} className="space-y-1 w-full">
            <textarea
              value={value}
              onChange={handleTextAreaChange}
              className={`textarea w-full text-lg ${getInputClass()}`}
              placeholder="Your translation..."
              rows={3}
              autoFocus
            />
            <button type="submit" className="btn btn-primary btn-lg w-full md:w-auto" disabled={isSubmitted || !value.trim()}>
                Check
            </button>
          </form>
      </div>
      <VirtualKeyboard onKeyPress={handleVirtualKeyPress} highlightKey={getHighlightedKey()} />
    </div>
  );
};

export default Translation;