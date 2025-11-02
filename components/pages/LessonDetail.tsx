import React, { useState, useEffect, useMemo } from 'react';
// FIX: Replaced v5 `useHistory` with v6 `useNavigate`.
import { useParams, Link, useNavigate } from 'react-router-dom';
import { chapters } from '../../data/lessons';
import MultipleChoice from '../practice/5_MultipleChoice';
import FillInTheBlank from '../practice/6_FillInTheBlank';
import Translation from '../practice/7_Translation';
import { ArrowLeft, Volume2, Lightbulb, List, PenSquare, CheckCircle, XCircle, Award } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';
import { PracticeQuestion, Lesson } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';


type LessonStep = 
    | { type: 'theory'; content: string }
    | { type: 'example'; content: { ru: string; en: string } }
    // FIX: The `Lesson` type does not have a `content` property. `examples` is a direct property.
    | { type: 'alphabet_grid'; content: Lesson['examples'] }
    | { type: 'practice'; content: PracticeQuestion };

type AnswerState = 'unanswered' | 'correct' | 'incorrect';

const LessonDetail: React.FC = () => {
    const { lessonId } = useParams<{ lessonId: string }>();
    // FIX: Replaced v5 `useHistory` with v6 `useNavigate`.
    const navigate = useNavigate();
    const lesson = useMemo(() => chapters.flatMap(c => c.lessons).find(l => l.id === lessonId), [lessonId]);

    const [steps, setSteps] = useState<LessonStep[]>([]);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [answerState, setAnswerState] = useState<AnswerState>('unanswered');
    const [isComplete, setIsComplete] = useState(false);
    const [speakingWord, setSpeakingWord] = React.useState<string | null>(null);

    useEffect(() => {
        if (lesson) {
            const newSteps: LessonStep[] = [];
            // FIX: `theory` is a direct property of `lesson`.
            newSteps.push({ type: 'theory', content: lesson.theory });

            if (lesson.id === '1-1') {
                // FIX: `examples` is a direct property of `lesson`.
                newSteps.push({ type: 'alphabet_grid', content: lesson.examples });
            } else {
                // FIX: `examples` is a direct property of `lesson`.
                lesson.examples.forEach(ex => {
                    newSteps.push({ type: 'example', content: ex });
                });
            }

            // FIX: `practiceSessions` contains the practice questions. We need to iterate through each session.
            lesson.practiceSessions.forEach(session => {
                session.questions.forEach(q => {
                    newSteps.push({ type: 'practice', content: q });
                });
            });
            setSteps(newSteps);
            setCurrentStepIndex(0);
            setIsComplete(false);
            setAnswerState('unanswered');
        }
    }, [lesson]);

    const handleAnswer = (isCorrect: boolean) => {
        setAnswerState(isCorrect ? 'correct' : 'incorrect');
    };

    const handleContinue = () => {
        if (currentStepIndex < steps.length - 1) {
            setCurrentStepIndex(prev => prev + 1);
            setAnswerState('unanswered');
        } else {
            setIsComplete(true);
        }
    };
    
    const handleSpeak = async (text: string) => {
        if (speakingWord) return;
        setSpeakingWord(text);
        await getAndPlaySpeech(text);
        setSpeakingWord(null);
    }
    
    const parseExample = (exampleWord: string | undefined) => {
        if (!exampleWord) return { word: '', translation: '' };
        const match = exampleWord.match(/(.+?)\s\((.+)\)/);
        if (match) {
            return { word: match[1], translation: match[2] };
        }
        return { word: exampleWord, translation: '' };
    };

    if (!lesson) {
        return (
            <div className="text-center">
                <h1 className="text-2xl font-bold">Lesson not found</h1>
                <Link to="/lessons" className="mt-4 btn btn-primary">Back to Lessons</Link>
            </div>
        );
    }
    
    if (isComplete) {
        return (
             <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center flex flex-col items-center justify-center h-[calc(100vh-200px)]"
            >
                <Award className="w-24 h-24 text-yellow-400 mb-4" />
                <h1 className="text-4xl font-bold text-text-primary">Lesson Complete!</h1>
                <p className="text-lg text-text-secondary mt-2">Отлично! (Excellent work!)</p>
                {/* FIX: Use `navigate` for navigation. */}
                <button onClick={() => navigate('/lessons')} className="mt-8 btn btn-primary btn-lg">
                    Back to Learning Path
                </button>
            </motion.div>
        )
    }

    const currentStep = steps[currentStepIndex];
    const progressPercent = steps.length > 0 ? ((currentStepIndex + 1) / steps.length) * 100 : 0;
    
    const isPracticeStep = currentStep?.type === 'practice';
    const canContinue = !isPracticeStep || answerState === 'correct';

    const footerClasses = {
        unanswered: 'bg-base-100',
        correct: 'bg-emerald-100 dark:bg-emerald-900',
        incorrect: 'bg-red-100 dark:bg-red-900',
    };
    const footerTextClasses = {
        unanswered: '',
        correct: 'text-emerald-600 dark:text-emerald-300',
        incorrect: 'text-red-600 dark:text-red-300',
    }

    const renderStepContent = () => {
        if (!currentStep) return null;

        switch(currentStep.type) {
            case 'theory':
                return (
                    <div className="text-center max-w-2xl mx-auto">
                         <div className="inline-block p-4 bg-sky-100 text-sky-600 rounded-full mb-6">
                            <Lightbulb size={40} />
                        </div>
                        <h2 className="text-3xl font-bold mb-4">Theory</h2>
                        <p className="text-xl text-text-secondary leading-relaxed">{currentStep.content}</p>
                    </div>
                );
            case 'example':
                return (
                    <div className="text-center max-w-2xl mx-auto">
                        <div className="bg-base-200 p-8 rounded-2xl shadow-inner">
                             <p className="text-5xl font-bold text-text-primary">{currentStep.content.ru.split('(')[0]}</p>
                             <p className="text-2xl text-text-secondary mt-2">{currentStep.content.en}</p>
                        </div>
                         <button
                            onClick={() => handleSpeak(currentStep.content.ru.split('(')[0].trim())}
                            className="btn btn-primary btn-lg mt-8"
                            disabled={!!speakingWord}
                            aria-label={`Listen to ${currentStep.content.ru}`}
                        >
                            {speakingWord ? <span className="loading loading-spinner"></span> : <Volume2 className="mr-2" />}
                            Listen
                        </button>
                    </div>
                );
            case 'alphabet_grid':
                 return (
                    <div className="w-full">
                        <h2 className="text-3xl font-bold mb-6 text-center">The Alphabet</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {currentStep.content.map((ex, index) => {
                                const { word, translation } = parseExample(ex.exampleWord);
                                return (
                                    <div key={index} className="bg-base-200 rounded-xl p-4 flex flex-col items-center justify-between text-center transition-all duration-300 hover:bg-base-300 hover:shadow-lg hover:-translate-y-1">
                                        <h3 className="text-4xl font-bold mb-2">{ex.ru}</h3>
                                        <div className="my-2 flex-1">
                                            <p className="font-semibold text-lg text-text-primary">{word}</p>
                                            <p className="text-sm text-text-secondary">{translation}</p>
                                        </div>
                                        <button
                                            onClick={() => handleSpeak(ex.letter || ex.ru)}
                                            className="btn btn-primary btn-circle mt-3"
                                            disabled={speakingWord === (ex.letter || ex.ru)}
                                            aria-label={`Listen to ${ex.letter || ex.ru}`}
                                        >
                                            {speakingWord === (ex.letter || ex.ru) ? <span className="loading loading-spinner"></span> : <Volume2 />}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                 );
            case 'practice':
                const question = currentStep.content;
                switch (question.type) {
                    case 'multiple-choice': return <MultipleChoice {...question} onAnswered={handleAnswer} />;
                    case 'fill-in-the-blank': return <FillInTheBlank {...question} onAnswered={handleAnswer} />;
                    case 'translation': return <Translation {...question} onAnswered={handleAnswer} />;
                    default: return null;
                }
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-120px)] md:h-[calc(100vh-100px)]">
            <header className="mb-4">
                 <Link to="/lessons" className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors font-semibold mb-4">
                    <ArrowLeft size={18} />
                    Exit Lesson
                </Link>
                <div className="w-full bg-base-300 rounded-full h-4">
                    <motion.div 
                        className="bg-brand-secondary h-4 rounded-full" 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%`}}
                        transition={{ duration: 0.5, ease: 'easeInOut' }}
                    />
                </div>
            </header>

            <main className="flex-1 flex items-center justify-center p-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStepIndex}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="w-full max-w-4xl"
                    >
                        {renderStepContent()}
                    </motion.div>
                </AnimatePresence>
            </main>

            <AnimatePresence>
            {isPracticeStep && answerState !== 'unanswered' && (
                <motion.footer 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className={`p-4 border-t ${footerClasses[answerState]}`}
                >
                    <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between">
                       <div className={`flex items-center gap-2 font-bold text-lg ${footerTextClasses[answerState]}`}>
                           {answerState === 'correct' ? <CheckCircle /> : <XCircle />}
                           <span>
                           {/* FIX: Add type guard to safely access `answer` property. */}
                           {answerState === 'correct' ? 'Correct!' : `Correct answer: ${'answer' in currentStep.content ? currentStep.content.answer : ''}`}
                           </span>
                       </div>
                        <button onClick={handleContinue} className="btn btn-secondary mt-2 md:mt-0 w-full md:w-auto">
                            Continue
                        </button>
                    </div>
                </motion.footer>
            )}
            </AnimatePresence>
            
            {(!isPracticeStep || answerState === 'unanswered') && (
                <footer className="p-4 border-t border-base-300 bg-base-100">
                     <div className="max-w-4xl mx-auto flex justify-end">
                        <button onClick={handleContinue} disabled={!canContinue} className="btn btn-primary btn-lg w-full md:w-auto">
                            Continue
                        </button>
                    </div>
                </footer>
            )}
        </div>
    );
};

export default LessonDetail;