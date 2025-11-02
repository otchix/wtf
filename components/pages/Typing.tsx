import React, { useState, useEffect, useRef } from 'react';
import Card from '../ui/Card';
import VirtualKeyboard from '../ui/VirtualKeyboard';
import { vocabSets } from '../../data/vocabulary';
import { RefreshCw } from 'lucide-react';
import { useResponsive } from '../../hooks/useResponsive';
import { getAndPlaySpeech } from '../../services/ttsService';

// Get a flat list of words to practice
const allWords = vocabSets.flatMap(set => set.cards.map(card => card.russian));

const getRandomWord = () => {
    return allWords[Math.floor(Math.random() * allWords.length)];
};


const Typing: React.FC = () => {
    const { isMobile } = useResponsive();
    const [currentWord, setCurrentWord] = useState(getRandomWord());
    const [userInput, setUserInput] = useState('');
    const [isComplete, setIsComplete] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const reset = () => {
        setCurrentWord(getRandomWord());
        setUserInput('');
        setIsComplete(false);
        if (!isMobile) {
            inputRef.current?.focus();
        }
    };

    // Effect for managing focus on desktop
    useEffect(() => {
        if (!isMobile && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isMobile]);

    // Speak the current word when it changes
    useEffect(() => {
        if (currentWord) {
            // Short delay to not be too abrupt
            const timer = setTimeout(() => {
                getAndPlaySpeech(currentWord);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [currentWord]);

    useEffect(() => {
        if (userInput.toLowerCase() === currentWord.toLowerCase()) {
            setIsComplete(true);
            setTimeout(reset, 1200); // Automatically move to next word after a short delay
        } else {
            setIsComplete(false);
        }
    }, [userInput, currentWord]);

    const handleVirtualKeyPress = (key: string) => {
        if (isComplete) return;

        // The highlighted key is the next correct character.
        const highlightKey = getHighlightedKey();

        // If a key is highlighted (i.e., we are in the middle of typing a word)
        // and the pressed key is not the highlighted one, ignore it. Backspace is always allowed.
        if (highlightKey && key.toLowerCase() !== highlightKey.toLowerCase() && key !== 'Backspace') {
            return;
        }

        if (key === 'Backspace') {
            setUserInput(prev => prev.slice(0, -1));
            return;
        }
        
        // Ignore spacebar presses in single word typing
        if (key === ' ') {
            return;
        }

        if (userInput.length >= currentWord.length) {
            return;
        }
        
        const nextChar = currentWord[userInput.length];
        if (key.toLowerCase() === nextChar.toLowerCase()) {
            setUserInput(prev => prev + key);
        }
    };

    // This logic is only for the physical keyboard on desktop
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isMobile || isComplete) return;
        const newValue = e.target.value;

        if (currentWord.toLowerCase().startsWith(newValue.toLowerCase())) {
            setUserInput(newValue);
        }
    };
    
    // This logic is only for the physical keyboard on desktop
    const handlePhysicalKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (isMobile) return;
        if (e.key === 'Backspace' || e.key.length > 1) return;

        if (isComplete || userInput.length >= currentWord.length) {
            e.preventDefault();
            return;
        }

        const nextChar = currentWord[userInput.length];
        if (e.key.toLowerCase() !== nextChar.toLowerCase()) {
            e.preventDefault();
        }
    };
    
    const getHighlightedKey = () => {
        if (isComplete || userInput.length >= currentWord.length) return undefined;
        return currentWord[userInput.length];
    }

    return (
        <div className="flex flex-col h-full items-center">
            <div className="flex-1 flex flex-col items-center justify-center w-full space-y-6 px-2 py-2">
                <header className="text-center">
                    <h1 className="text-4xl font-bold text-text-primary">Typing Practice</h1>
                    <p className="text-lg text-text-secondary mt-2">Improve your Cyrillic typing speed and accuracy.</p>
                </header>
                
                <Card className="w-full max-w-2xl p-6">
                    <div className="text-center">
                        <div className="mb-4 text-4xl font-mono tracking-widest p-4 bg-base-300 rounded-md min-h-[64px]">
                            {currentWord.split('').map((char, index) => {
                                let color = 'text-text-secondary';
                                if (index < userInput.length) {
                                    color = 'text-green-400';
                                }
                                return <span key={index} className={color}>{char}</span>;
                            })}
                        </div>
                         <div className="flex items-center gap-2">
                            {isMobile ? (
                                <div className="input input-bordered w-full flex-1 text-center text-xl flex items-center justify-center min-h-[3rem]">
                                    {userInput.length > 0 ? userInput : <span className="text-base-content/40">Start typing...</span>}
                                </div>
                            ) : (
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={userInput}
                                    onChange={handleInputChange}
                                    onKeyDown={handlePhysicalKeyPress}
                                    className="input input-bordered w-full flex-1 text-center text-xl"
                                    placeholder="Start typing..."
                                    autoFocus
                                    autoComplete="off"
                                    autoCorrect="off"
                                    spellCheck="false"
                                />
                            )}
                            {isMobile && (
                                 <button onClick={reset} className="btn btn-outline btn-square">
                                    <RefreshCw size={16} />
                                </button>
                            )}
                         </div>
                         {isComplete && <p className="text-green-500 font-bold mt-2">Отлично! (Excellent!)</p>}
                    </div>
                </Card>

                 {!isMobile && (
                     <button onClick={reset} className="btn btn-outline mt-4">
                        <RefreshCw size={16} className="mr-2" />
                        New Word
                    </button>
                )}
            </div>
            
            <VirtualKeyboard onKeyPress={handleVirtualKeyPress} highlightKey={getHighlightedKey()} isMobile={isMobile} />
        </div>
    );
};

export default Typing;