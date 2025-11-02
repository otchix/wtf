import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { chapters } from '../../data/lessons';
import { user } from '../../data/user';
import WordBank from '../practice/WordBank';
import Matching from '../practice/3_Matching';
import ChooseTranslationImage from '../practice/4_ChooseTranslationImage';
import { XCircle, Check, X, Award, Volume2, Heart, RefreshCw, CheckCircle } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';
import { motion, AnimatePresence } from 'framer-motion';
import { playCorrectSound, playIncorrectSound } from '../../services/soundService';
import { checkAnswer, AnswerCheckResult } from '../../services/answerChecker';

type AnswerState = 'unanswered' | 'correct' | 'almost-correct';
type SelectedWord = { word: string; originalIndex: number };

const isRussian = (text: string) => /[а-яА-ЯёЁ]/.test(text);

const getProgressKey = (lessonId: string, practiceIndex: number) => `progress-${lessonId}-${practiceIndex}`;

const markPracticeAsComplete = (lessonId: string, practiceIndex: number) => {
    try {
        sessionStorage.setItem(getProgressKey(lessonId, practiceIndex), 'true');
        window.dispatchEvent(new Event('progress-updated'));
    } catch (error) {
        console.error("Could not write to sessionStorage", error);
    }
};

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};


const LessonPractice: React.FC = () => {
    const { lessonId, practiceSessionIndex } = useParams<{ lessonId: string; practiceSessionIndex: string }>();
    const navigate = useNavigate();
    const practiceSessionIndexNum = parseInt(practiceSessionIndex || '0', 10);

    const session = useMemo(() => {
        const lesson = chapters.flatMap(c => c.lessons).find(l => l.id === lessonId);
        return lesson?.practiceSessions[practiceSessionIndexNum];
    }, [lessonId, practiceSessionIndexNum]);

    const [questionIndex, setQuestionIndex] = useState(0);
    const [lives, setLives] = useState(user.maxHearts);
    const [selectedWords, setSelectedWords] = useState<SelectedWord[]>([]);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [disabledBankIndices, setDisabledBankIndices] = useState<Set<number>>(new Set());
    const [answerState, setAnswerState] = useState<AnswerState>('unanswered');
    const [isComplete, setIsComplete] = useState(false);
    const [isFailed, setIsFailed] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    
    const [isShaking, setIsShaking] = useState(false);
    const [incorrectSelections, setIncorrectSelections] = useState<Set<string>>(new Set());
    
    const speakingRef = useRef(false);

    const currentQuestion = session?.questions[questionIndex];

    const wordBankOptions = useMemo(() => {
        if (currentQuestion && (currentQuestion.type === 'translate-word-bank' || currentQuestion.type === 'listen-transcribe-word-bank')) {
            const correctWords = currentQuestion.answer.split(' ');
            return [...correctWords, ...currentQuestion.distractors];
        }
        return [];
    }, [currentQuestion]);

    const isSingleWordChallenge = useMemo(() => 
        (currentQuestion?.type === 'translate-word-bank' || currentQuestion?.type === 'listen-transcribe-word-bank') &&
        'answer' in currentQuestion &&
        currentQuestion.answer.split(' ').length === 1,
        [currentQuestion]
    );

    const singleWordChallengeOptions = useMemo(() => {
        if (currentQuestion && isSingleWordChallenge) {
            if (currentQuestion.type === 'translate-word-bank' || currentQuestion.type === 'listen-transcribe-word-bank') {
                return shuffleArray([...currentQuestion.distractors, currentQuestion.answer]);
            }
        }
        return null;
    }, [currentQuestion, isSingleWordChallenge]);

    const handleSpeak = useCallback(async (text: string) => {
        if (speakingRef.current) return;
        speakingRef.current = true;
        setIsSpeaking(true);
        try {
            await getAndPlaySpeech(text);
        } catch (error) {
            console.error("Speech synthesis failed", error);
        } finally {
            speakingRef.current = false;
            setIsSpeaking(false);
        }
    }, []);
    
    const progressPercent = useMemo(() => {
        return session?.questions.length ? ((questionIndex) / session.questions.length) * 100 : 0;
    }, [questionIndex, session]);

    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    useEffect(() => {
        if (answerState === 'correct' || answerState === 'almost-correct') {
            playCorrectSound();
        }
    }, [answerState]);
    
    useEffect(() => {
        setSelectedWords([]);
        setDisabledBankIndices(new Set());
        setAnswerState('unanswered');
        setSelectedOption(null);
        setIsShaking(false);
        setIncorrectSelections(new Set());
        
        let speechTimeoutId: ReturnType<typeof setTimeout>;

        if (currentQuestion && 'prompt' in currentQuestion && (
            currentQuestion.type === 'listen-transcribe-word-bank' ||
            currentQuestion.type === 'translate-word-bank'
        )) {
            speechTimeoutId = setTimeout(() => handleSpeak(currentQuestion.prompt), 500);
        }
        
        return () => {
            clearTimeout(speechTimeoutId);
        };
    }, [questionIndex, currentQuestion, handleSpeak]);
    
    const loseLife = useCallback(() => {
        setLives(currentLives => {
            if (currentLives > 1) {
                return currentLives - 1;
            } else {
                setIsFailed(true);
                return 0;
            }
        });
    }, []);

    const handleWordSelect = (word: string, index: number) => {
        if (isRussian(word)) {
            handleSpeak(word);
        }
        setSelectedWords(prev => [...prev, { word, originalIndex: index }]);
        setDisabledBankIndices(prev => new Set(prev).add(index));
    };

    const handleAnswerWordClick = (word: SelectedWord, index: number) => {
        if (isRussian(word.word)) {
            handleSpeak(word.word);
        }
        setSelectedWords(prev => prev.filter((_, i) => i !== index));
        setDisabledBankIndices(prev => {
            const newSet = new Set(prev);
            newSet.delete(word.originalIndex);
            return newSet;
        });
    };

    const handleCheck = () => {
        if (!currentQuestion) return;
        if (currentQuestion.type === 'matching' || currentQuestion.type === 'match-image-translation') return;

        const userAnswer = selectedWords.map(w => w.word).join(' ');
        const result = checkAnswer(userAnswer, 'answer' in currentQuestion ? currentQuestion.answer : '');
        
        if (result === 'correct' || result === 'almost-correct') {
            setAnswerState(result);
        } else {
            loseLife();
            playIncorrectSound();
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 600);
        }
    };
    
    const handleContinue = () => {
        if (questionIndex < (session?.questions.length || 0) - 1) {
            setQuestionIndex(prev => prev + 1);
        } else {
            setIsComplete(true);
            if(lessonId) {
                markPracticeAsComplete(lessonId, practiceSessionIndexNum);
            }
        }
    };
    
    const handleMatchingAnswer = useCallback((isCorrect: boolean) => {
        if (isCorrect) {
            setAnswerState('correct');
        } else {
            // For matching, an incorrect guess is just feedback. The user can try again
            // without penalty. The component itself provides a visual cue (shake).
            playIncorrectSound();
        }
    }, []);

    const handleRetry = () => {
        setQuestionIndex(0);
        setLives(user.maxHearts);
        setIsFailed(false);
        setIsComplete(false);
        setSelectedWords([]);
        setDisabledBankIndices(new Set());
        setAnswerState('unanswered');
    };
    
    const handleSingleWordSelection = (option: string) => {
        if (answerState !== 'unanswered') return; // Only allow one attempt
        if (isRussian(option)) handleSpeak(option);
        
        setSelectedOption(option); // Store the user's choice

        const isCorrect = currentQuestion && 'answer' in currentQuestion && option === currentQuestion.answer;
        
        if (isCorrect) {
            setAnswerState('correct');
        } else {
            loseLife();
            playIncorrectSound();
            setAnswerState('incorrect'); // Set state to incorrect to lock UI and show feedback
        }
    };

    const renderInteraction = () => {
        if (!currentQuestion) return null;

        switch (currentQuestion.type) {
            case 'matching':
                return <Matching {...currentQuestion} onAnswered={handleMatchingAnswer} />;

            case 'match-image-translation':
                return <ChooseTranslationImage {...currentQuestion} onAnswered={handleMatchingAnswer} />;

            case 'translate-word-bank':
            case 'listen-transcribe-word-bank':
                if (isSingleWordChallenge && singleWordChallengeOptions) {
                    const options = singleWordChallengeOptions;
                    const getButtonClass = (option: string) => {
                        if (!currentQuestion || !('answer' in currentQuestion)) return 'btn-outline';
                        const isCorrectAnswer = option === currentQuestion.answer;
                        
                        if (answerState === 'unanswered') {
                            return 'btn-outline';
                        }

                        if (isCorrectAnswer) {
                            return 'btn-success text-white';
                        }
                        if (option === selectedOption) {
                            return 'btn-error text-white';
                        }
                        return 'btn-disabled !opacity-50';
                    };
                    return (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                            {options.map((option, index) => (
                                <motion.div
                                    key={index}
                                    animate={
                                        answerState === 'incorrect' && option === selectedOption
                                        ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.6 } }
                                        : answerState === 'correct' && 'answer' in currentQuestion && option === currentQuestion.answer
                                        ? { scale: [1, 1.05, 1], transition: { duration: 0.6 } }
                                        : {}
                                    }
                                >
                                    <button
                                        onClick={() => handleSingleWordSelection(option)}
                                        disabled={answerState !== 'unanswered'}
                                        className={`btn h-auto py-3 text-lg justify-start transition-all duration-500 w-full ${getButtonClass(option)}`}
                                    >
                                        {option}
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    );
                }
                return (
                    <div className="w-full flex flex-col items-center gap-8">
                        <motion.div
                            className="min-h-[60px] border-b-2 border-base-300 flex flex-wrap items-center justify-center gap-2 pb-2 w-full"
                            animate={isShaking ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.6 } } : {}}
                        >
                            <AnimatePresence>
                                {selectedWords.map((word, index) => (
                                    <motion.button 
                                        layoutId={`word-${word.originalIndex}`} 
                                        key={`${word.originalIndex}-${index}`} 
                                        onClick={() => answerState === 'unanswered' && handleAnswerWordClick(word, index)} 
                                        className={`btn btn-primary transition-colors duration-300`}
                                        animate={{ scale: [1, 1.05, 1], transition: { duration: 0.6 } }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                    >
                                        {word.word}
                                    </motion.button>
                                ))}
                            </AnimatePresence>
                        </motion.div>
                        <WordBank words={wordBankOptions} onSelect={handleWordSelect} disabledIndices={disabledBankIndices} />
                    </div>
                );
             default:
                return <h2 className="text-2xl font-bold text-center">Unsupported question type.</h2>;
        }
    };

    const renderContent = () => {
        if(!currentQuestion) return null;

        if (currentQuestion.type === 'translate-word-bank' || currentQuestion.type === 'listen-transcribe-word-bank') {
            const avatarSeed = `char${questionIndex % 5}`;
            return (
                <div className="flex-grow flex flex-col justify-around items-center space-y-4">
                    <div className="flex items-center gap-4 bg-base-200 p-4 rounded-2xl w-full max-w-lg">
                        <img src={`https://picsum.photos/seed/${avatarSeed}/80/80`} alt="Avatar" className="w-16 h-16 rounded-full" />
                        <div className="flex-1 text-lg font-semibold text-text-primary text-left relative">
                            <p className="mb-1">{currentQuestion.instruction}</p>
                            <div className="flex items-center gap-2 font-bold text-2xl cursor-pointer" onClick={() => handleSpeak(currentQuestion.prompt)}>
                                {currentQuestion.type === 'listen-transcribe-word-bank' ? (
                                    <Volume2 size={32} className="text-brand-primary" />
                                ) : (
                                    <span>{currentQuestion.prompt}</span>
                                )}
                            </div>
                        </div>
                    </div>
                    {renderInteraction()} 
                </div>
            )
        }

        if (currentQuestion.type === 'matching' || currentQuestion.type === 'match-image-translation') {
            return (
                <div className="flex-1 flex flex-col justify-center items-center gap-8">
                    <h2 className="text-2xl font-bold text-center">{currentQuestion.instruction}</h2>
                    {renderInteraction()}
                </div>
            )
        }

        return (
            <div className="flex-1 flex flex-col justify-center items-center">
                <h2>Unsupported Question Type</h2>
            </div>
        );
    };
    
    if (!session || !currentQuestion) {
        return <div className="text-center p-8">Loading or session not found...</div>;
    }

    if (isFailed) {
        return (
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center flex flex-col items-center justify-center h-full">
                <XCircle className="w-24 h-24 text-red-500 mb-4" />
                <h1 className="text-4xl font-bold text-text-primary">Practice Failed</h1>
                <p className="text-lg text-text-secondary mt-2">Не волнуйтесь, попробуйте еще раз! (Don't worry, try again!)</p>
                <button onClick={handleRetry} className="mt-8 btn btn-primary btn-lg">
                    <RefreshCw className="mr-2" /> Try Again
                </button>
            </motion.div>
        );
    }
    
    if (isComplete) {
        return (
             <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center flex flex-col items-center justify-center h-full">
                <Award className="w-24 h-24 text-yellow-400 mb-4" />
                <h1 className="text-4xl font-bold text-text-primary">Practice Complete!</h1>
                <p className="text-lg text-text-secondary mt-2">Отлично! (Excellent work!)</p>
                <button onClick={() => navigate('/lessons')} className="mt-8 btn btn-primary btn-lg">Back to Lessons</button>
            </motion.div>
        );
    }
    
    const canCheck = selectedWords.length > 0 && answerState === 'unanswered';
    const showCheckButton = (currentQuestion.type === 'translate-word-bank' || currentQuestion.type === 'listen-transcribe-word-bank') && !isSingleWordChallenge;
    
    return (
        <div className="flex flex-col h-full p-4">
            <header className="flex-shrink-0">
                <div className="flex justify-between items-center mb-4">
                    <Link to={lessonId ? `/lessons/${lessonId}` : '/lessons'} className="btn btn-ghost btn-circle">
                        <X />
                    </Link>
                    <div className="flex items-center gap-2 text-red-500 font-bold">
                        <Heart fill="currentColor" />
                        <span>{lives}</span>
                    </div>
                </div>
                <div className="w-full bg-base-300 rounded-full h-4">
                     <motion.div 
                        className="bg-brand-secondary h-4 rounded-full" 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%`}}
                        transition={{ duration: 0.5, ease: 'easeInOut' }}
                    />
                </div>
            </header>

            <main className="flex-1 flex flex-col py-2 overflow-y-auto no-scrollbar">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={questionIndex}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="flex-1 flex flex-col"
                    >
                        {renderContent()}
                    </motion.div>
                </AnimatePresence>
            </main>

            <footer className={`flex-shrink-0 border-t border-base-300 transition-colors duration-300 ${answerState === 'correct' ? 'bg-emerald-100 dark:bg-emerald-900' : answerState === 'almost-correct' ? 'bg-yellow-100 dark:bg-yellow-900' : 'bg-base-100'}`}>
                <div className="max-w-4xl mx-auto flex justify-end items-center p-4 min-h-[84px]">
                    <AnimatePresence mode="wait">
                    {answerState === 'correct' ? (
                        <motion.div 
                            key="correct"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="w-full flex justify-between items-center"
                        >
                            <div className="font-bold text-lg flex items-center gap-2 text-emerald-600 dark:text-emerald-300">
                                <CheckCircle />
                                <span>Correct!</span>
                            </div>
                            <button onClick={handleContinue} className="btn btn-success">Continue</button>
                        </motion.div>
                    ) : answerState === 'almost-correct' ? (
                         <motion.div 
                            key="almost-correct"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="w-full flex justify-between items-center"
                        >
                            <div className="font-bold text-lg flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
                                <CheckCircle />
                                <span>{`Almost! Correct: ${'answer' in currentQuestion ? currentQuestion.answer : ''}`}</span>
                            </div>
                            <button onClick={handleContinue} className="btn btn-warning">Continue</button>
                        </motion.div>
                    ) : showCheckButton ? (
                         <motion.div key="check" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                             <button 
                                onClick={handleCheck} 
                                disabled={!canCheck}
                                className="btn btn-primary btn-lg"
                            >
                                Check
                            </button>
                        </motion.div>
                    ) : (
                        <div key="placeholder" />
                    )}
                    </AnimatePresence>
                </div>
            </footer>
        </div>
    );
};

export default LessonPractice;