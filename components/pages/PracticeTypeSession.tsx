import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { chapters } from '../../data/lessons';
import { PracticeQuestion } from '../../types';
import { ArrowLeft, RefreshCw, X, Check, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Import all practice components
import WordBank from '../practice/WordBank';
import Matching from '../practice/3_Matching';
import ChooseTranslationImage from '../practice/4_ChooseTranslationImage';
import MultipleChoice from '../practice/5_MultipleChoice';
import FillInTheBlank from '../practice/6_FillInTheBlank';
import Translation from '../practice/7_Translation';
import SentenceScramble from '../practice/8_SentenceScramble';
import DialogueCompletion from '../practice/9_DialogueCompletion';
import MultiTurnDialogue from '../practice/10_MultiTurnDialogue';

import { getAndPlaySpeech } from '../../services/ttsService';
import { playCorrectSound, playIncorrectSound } from '../../services/soundService';
import { generatePracticeQuestion } from '../../services/geminiService';
import { Volume2 } from 'lucide-react';
import { AnswerCheckResult } from '../../services/answerChecker';

type AnswerState = 'unanswered' | 'correct' | 'incorrect' | 'almost-correct';
type SelectedWord = { word: string; originalIndex: number };

const isRussian = (text: string) => /[а-яА-ЯёЁ]/.test(text);
const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const getAnswerKey = (q: PracticeQuestion): string => {
    switch (q.type) {
        case 'matching':
        case 'match-image-translation':
            // Using prompts as they are the unique Russian words to learn
            return q.pairs.map(p => p.prompt).sort().join(',');
        case 'multi-turn-dialogue':
             return q.turns.map(t => t.correctAnswer).join(',');
        default:
            return q.answer;
    }
};

const processNewQuestion = (q: PracticeQuestion): PracticeQuestion => {
    if (q.type === 'match-image-translation' && q.pairs) {
        // The AI generates pairs without an imageSeed, so we add it here.
        // This is crucial for the images to render correctly.
        const pairsWithImageSeed = q.pairs.map(p => ({
            ...p,
            // Use the English answer to create a unique, stable seed for picsum.photos
            imageSeed: p.answer.replace(/\s/g, '-').toLowerCase()
        }));
        return { ...q, pairs: pairsWithImageSeed };
    }
    return q;
};


const PracticeTypeSession: React.FC = () => {
    const { type: urlType } = useParams<{ type: string }>();

    const type = useMemo(() => {
        if (!urlType) return '';
        // e.g., "1-translate-word-bank" -> "translate-word-bank"
        return urlType.split('-').slice(1).join('-');
    }, [urlType]);

    const initialQuestions = useMemo(() => {
        if (!type) return [];
        const questions: PracticeQuestion[] = [];
        chapters.forEach(chapter => {
            chapter.lessons.forEach(lesson => {
                lesson.practiceSessions.forEach(session => {
                    session.questions.forEach(q => {
                        if (q.type === type) {
                            questions.push(q);
                        }
                    });
                });
            });
        });
        return shuffleArray(questions);
    }, [type]);

    const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [isGenerating, setIsGenerating] = useState(false);
    const [answerState, setAnswerState] = useState<AnswerState>('unanswered');
    
    // state for word bank questions
    const [selectedWords, setSelectedWords] = useState<SelectedWord[]>([]);
    const [disabledBankIndices, setDisabledBankIndices] = useState<Set<number>>(new Set());
    
    // state for multiple choice style questions
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isShaking, setIsShaking] = useState(false);

    useEffect(() => {
        setQuestions(initialQuestions);
        setQuestionIndex(0);
        // If no pre-made questions exist, generate one immediately.
        if (initialQuestions.length === 0 && type) {
            const generateFirst = async () => {
                setIsGenerating(true);
                const newQ = await generatePracticeQuestion(type as PracticeQuestion['type'], []);
                setIsGenerating(false);
                if (newQ) {
                    setQuestions([processNewQuestion(newQ)]);
                }
            };
            generateFirst();
        }
    }, [initialQuestions, type]);

    const currentQuestion = useMemo(() => {
        if (questions.length === 0 || questionIndex >= questions.length) return null;
        return questions[questionIndex];
    }, [questions, questionIndex]);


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

    useEffect(() => {
        if (answerState === 'correct' || answerState === 'almost-correct') {
            playCorrectSound();
        }
    }, [answerState]);

    useEffect(() => {
        if (currentQuestion && 'prompt' in currentQuestion && 
            (currentQuestion.type === 'listen-transcribe-word-bank' || currentQuestion.type === 'translate-word-bank')) {
            const speechTimeoutId = setTimeout(() => getAndPlaySpeech(currentQuestion.prompt), 500);
            return () => clearTimeout(speechTimeoutId);
        }
    }, [currentQuestion]);

    const nextQuestion = async () => {
        const nextIdx = questionIndex + 1;
        
        // Reset states for the next question
        setAnswerState('unanswered');
        setSelectedWords([]);
        setDisabledBankIndices(new Set());
        setSelectedOption(null);
        setIsShaking(false);

        if (nextIdx >= questions.length) {
            setIsGenerating(true);
            const previousAnswers = questions.map(getAnswerKey);
            const newQuestion = await generatePracticeQuestion(type as PracticeQuestion['type'], previousAnswers);
            setIsGenerating(false);
            if (newQuestion) {
                setQuestions(prev => [...prev, processNewQuestion(newQuestion)]);
                setQuestionIndex(nextIdx);
            } else {
                // Handle generation failure, e.g., show an alert
                alert("Sorry, we couldn't generate a new question right now. Please try again later.");
            }
        } else {
            setQuestionIndex(nextIdx);
        }
    };

    const handleAnswer = useCallback((result: AnswerCheckResult) => {
        setAnswerState(result);
        if (result === 'incorrect') {
            playIncorrectSound();
        }
    }, []);
    
    const wordBankOptions = useMemo(() => {
        if (currentQuestion && (currentQuestion.type === 'translate-word-bank' || currentQuestion.type === 'listen-transcribe-word-bank')) {
            const correctWords = currentQuestion.answer.split(' ');
            return [...correctWords, ...currentQuestion.distractors];
        }
        return [];
    }, [currentQuestion]);
    
    const handleWordSelect = (word: string, index: number) => {
        if (isRussian(word)) {
            getAndPlaySpeech(word);
        }
        setSelectedWords(prev => [...prev, { word, originalIndex: index }]);
        setDisabledBankIndices(prev => new Set(prev).add(index));
    };

    const handleAnswerWordClick = (word: SelectedWord, index: number) => {
        if(isRussian(word.word)) {
            getAndPlaySpeech(word.word);
        }
        setSelectedWords(prev => prev.filter((_, i) => i !== index));
        setDisabledBankIndices(prev => {
            const newSet = new Set(prev);
            newSet.delete(word.originalIndex);
            return newSet;
        });
    };
    
    const handleCheckWordBank = () => {
        if (!currentQuestion) return;
        if (currentQuestion.type !== 'translate-word-bank' && currentQuestion.type !== 'listen-transcribe-word-bank') return;

        const normalize = (str: string) => str.trim().toLowerCase().replace(/\.$/, '');
        const userAnswer = selectedWords.map(w => w.word).join(' ');
        const isCorrect = normalize(userAnswer) === normalize(currentQuestion.answer);
        
        if (isCorrect) {
            setAnswerState('correct');
        } else {
            playIncorrectSound();
            setIsShaking(true);
            setAnswerState('incorrect');
            setTimeout(() => setIsShaking(false), 600);
        }
    };
    
    const handleChoiceSelection = (option: string) => {
        if (answerState !== 'unanswered') return;
        
        if (isRussian(option)) getAndPlaySpeech(option);

        setSelectedOption(option);
        
        const isCorrect = currentQuestion && 'answer' in currentQuestion && option === currentQuestion.answer;
        
        if (isCorrect) {
            setAnswerState('correct');
        } else {
            playIncorrectSound();
            setAnswerState('incorrect');
        }
    };

    const renderQuestion = () => {
        if (!currentQuestion) return <p className="text-center text-lg">No questions of this type found.</p>;
        
        const handleBinaryAnswer = (isCorrect: boolean) => handleAnswer(isCorrect ? 'correct' : 'incorrect');

        const handleMatchingTypeAnswer = (isCorrect: boolean) => {
            if (isCorrect) {
                setAnswerState('correct');
            } else {
                playIncorrectSound();
            }
        };

        switch (currentQuestion.type) {
            case 'multiple-choice': {
                return <MultipleChoice {...currentQuestion} onAnswered={handleBinaryAnswer} />;
            }
            case 'fill-in-the-blank':
                return <FillInTheBlank {...currentQuestion} onAnswered={handleAnswer} />;
            case 'translation':
                return <Translation {...currentQuestion} onAnswered={handleAnswer} />;
            case 'matching':
                return <Matching {...currentQuestion} onAnswered={handleMatchingTypeAnswer} />;
            case 'match-image-translation':
                return <ChooseTranslationImage {...currentQuestion} onAnswered={handleMatchingTypeAnswer} />;
            case 'sentence-scramble':
                return <SentenceScramble {...currentQuestion} onAnswered={handleBinaryAnswer} />;
            case 'dialogue-completion':
                return <DialogueCompletion {...currentQuestion} onAnswered={handleBinaryAnswer} />;
            case 'multi-turn-dialogue':
                return <MultiTurnDialogue {...currentQuestion} onAnswered={handleBinaryAnswer} />;
            case 'translate-word-bank': 
            case 'listen-transcribe-word-bank': {
                if (isSingleWordChallenge) {
                    const options = singleWordChallengeOptions;
                    if (!options) return null;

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
                        <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-8">
                            <h2 className="text-2xl font-bold text-center">{currentQuestion.instruction}</h2>
                             <div className="bg-base-200 p-4 rounded-lg text-lg font-semibold text-text-primary cursor-pointer" onClick={() => getAndPlaySpeech(currentQuestion.prompt)}>
                                {currentQuestion.type === 'listen-transcribe-word-bank' ? <Volume2 size={32} /> : currentQuestion.prompt}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                                {options.map((option, index) => (
                                    <motion.div
                                        key={index}
                                        animate={
                                            answerState === 'incorrect' && option === selectedOption
                                            ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.6 } }
                                            : answerState === 'correct' && currentQuestion && 'answer' in currentQuestion && option === currentQuestion.answer
                                            ? { scale: [1, 1.05, 1], transition: { duration: 0.6 } }
                                            : {}
                                        }
                                    >
                                        <button
                                            onClick={() => handleChoiceSelection(option)}
                                            disabled={answerState !== 'unanswered'}
                                            className={`btn h-auto py-3 text-lg justify-start transition-all duration-500 w-full ${getButtonClass(option)}`}
                                        >
                                            {option}
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    );
                }
                return (
                     <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-8">
                        <h2 className="text-2xl font-bold text-center">{currentQuestion.instruction}</h2>
                         <div className="bg-base-200 p-4 rounded-lg text-lg font-semibold text-text-primary cursor-pointer" onClick={() => getAndPlaySpeech(currentQuestion.prompt)}>
                           {currentQuestion.type === 'listen-transcribe-word-bank' ? <Volume2 size={32} /> : currentQuestion.prompt}
                        </div>
                        <motion.div
                            className="min-h-[60px] border-b-2 border-base-300 flex flex-wrap items-center justify-center gap-2 pb-2 w-full"
                            animate={isShaking ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.6 } } : {}}
                        >
                            {selectedWords.map((word, index) => {
                                const buttonClass = answerState === 'correct' ? 'btn-success text-white' : 'btn-primary';
                                return (
                                    <motion.button 
                                        layoutId={`word-${word.originalIndex}`} 
                                        key={index} 
                                        onClick={() => answerState === 'unanswered' && handleAnswerWordClick(word, index)} 
                                        className={`btn ${buttonClass} transition-colors duration-300`}
                                        animate={answerState === 'correct' ? { scale: [1, 1.05, 1], transition: { duration: 0.6 } } : {}}
                                    >
                                        {word.word}
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                        <WordBank words={wordBankOptions} onSelect={handleWordSelect} disabledIndices={disabledBankIndices} />
                    </div>
                );
            }
            default:
                return <p>Unsupported question type: {type}</p>;
        }
    };
    
    const showCheckButton = (
        (currentQuestion?.type === 'listen-transcribe-word-bank' || currentQuestion?.type === 'translate-word-bank') && !isSingleWordChallenge
    ) && answerState === 'unanswered';


    return (
        <div className="flex flex-col h-full p-4">
            <header className="flex-shrink-0">
                 <Link to="/practice/test-types" className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors font-semibold mb-4">
                    <ArrowLeft size={18} />
                    Back to Test Types
                </Link>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center py-2 overflow-y-auto no-scrollbar">
                {isGenerating ? (
                    <div className="flex flex-col items-center justify-center gap-4">
                        <span className="loading loading-spinner loading-lg text-brand-primary"></span>
                        <p className="text-text-secondary animate-pulse">Generating a new question...</p>
                    </div>
                ) : (
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={questionIndex}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                            className="w-full max-w-4xl"
                        >
                            {renderQuestion()}
                        </motion.div>
                    </AnimatePresence>
                )}
            </main>
            
            <footer className={`flex-shrink-0 border-t border-base-300 transition-colors duration-300 ${
                answerState === 'correct' ? 'bg-emerald-100 dark:bg-emerald-900' 
                : answerState === 'almost-correct' ? 'bg-yellow-100 dark:bg-yellow-900'
                : answerState === 'incorrect' ? 'bg-red-100 dark:bg-red-900'
                : 'bg-base-100'
            }`}>
                 <div className="max-w-4xl mx-auto flex justify-end items-center p-4 min-h-[84px]">
                    <AnimatePresence mode="wait">
                        {answerState === 'correct' ? (
                             <motion.div 
                                key="continue-footer"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="w-full flex justify-between items-center"
                            >
                                <div className="font-bold text-lg flex items-center gap-2 text-emerald-600 dark:text-emerald-300">
                                    <CheckCircle />
                                    <span>Correct!</span>
                                </div>
                                <button onClick={nextQuestion} className="btn btn-lg btn-success">
                                    <RefreshCw size={16} className="mr-2" />
                                    Next Question
                                </button>
                            </motion.div>
                        ) : answerState === 'almost-correct' ? (
                            <motion.div 
                                key="almost-correct-footer"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="w-full flex justify-between items-center"
                            >
                                <div className="font-bold text-lg flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
                                    <CheckCircle />
                                    <span>{`Almost! Correct answer: ${currentQuestion && 'answer' in currentQuestion ? currentQuestion.answer : ''}`}</span>
                                </div>
                                <button onClick={nextQuestion} className="btn btn-lg btn-warning">
                                    Continue
                                </button>
                            </motion.div>
                        ) : answerState === 'incorrect' ? (
                            <motion.div
                                key="incorrect-footer"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="w-full flex justify-between items-center"
                            >
                                <div className="font-bold text-lg flex items-center gap-2 text-red-600 dark:text-red-300">
                                    <XCircle />
                                    <span>{`Correct answer: ${currentQuestion && 'answer' in currentQuestion ? currentQuestion.answer : ''}`}</span>
                                </div>
                                <button onClick={nextQuestion} className="btn btn-lg btn-error">
                                    Continue
                                </button>
                            </motion.div>
                        ) : showCheckButton ? (
                            <motion.div key="check" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                <button onClick={handleCheckWordBank} className="btn btn-primary btn-lg" disabled={selectedWords.length === 0}>Check</button>
                            </motion.div>
                        ) : (
                            <div key="placeholder"></div>
                        )}
                    </AnimatePresence>
                </div>
            </footer>
        </div>
    );
};

export default PracticeTypeSession;