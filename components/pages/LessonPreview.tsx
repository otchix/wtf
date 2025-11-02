import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { chapters } from '../../data/lessons';
import { ArrowLeft, Volume2, Lightbulb, List, PenSquare, PlayCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';

const LessonPreview: React.FC = () => {
    const { lessonId } = useParams<{ lessonId: string }>();
    
    const { lesson, chapter, lessonIndex } = React.useMemo(() => {
        for (const chap of chapters) {
            const index = chap.lessons.findIndex(l => l.id === lessonId);
            if (index > -1) {
                return { lesson: chap.lessons[index], chapter: chap, lessonIndex: index };
            }
        }
        return { lesson: null, chapter: null, lessonIndex: -1 };
    }, [lessonId]);

    const prevLesson = chapter && lessonIndex > 0 ? chapter.lessons[lessonIndex - 1] : null;
    const nextLesson = chapter && lessonIndex > -1 && lessonIndex < chapter.lessons.length - 1 ? chapter.lessons[lessonIndex + 1] : null;
    
    const [speakingWord, setSpeakingWord] = React.useState<string | null>(null);

    if (!lesson) {
        return (
            <div className="text-center">
                <h1 className="text-2xl font-bold">Lesson not found</h1>
                <Link to="/lessons" className="mt-4 btn btn-primary">Back to Lessons</Link>
            </div>
        );
    }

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

    // In a real app, this would come from user progress data
    const isPracticeComplete = (index: number) => {
        return lesson.status === 'Completed' || (lesson.id === '1-1' && index === 0);
    };

    return (
        <div className="space-y-12 pb-16">
            <Link to="/lessons" className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors font-semibold">
                <ArrowLeft size={18} />
                Back to Learning Path
            </Link>

            <header className="text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-text-primary">{lesson.title}</h1>
                <p className="text-lg text-text-secondary mt-2 max-w-2xl mx-auto">{lesson.description}</p>
            </header>

            {/* Theory Section */}
            <section>
                <div className="flex items-center gap-3 mb-4">
                    <Lightbulb className="w-8 h-8 text-sky-500" />
                    <h2 className="text-3xl font-bold">Theory</h2>
                </div>
                <div className="prose prose-lg max-w-none dark:prose-invert bg-base-200 p-6 rounded-xl">
                    <p>{lesson.theory}</p>
                </div>
            </section>
            
            {/* Examples Section */}
            <section>
                <div className="flex items-center gap-3 mb-4">
                    <List className="w-8 h-8 text-indigo-500" />
                    <h2 className="text-3xl font-bold">Examples & Vocabulary</h2>
                </div>
                 {lesson.id === '1-1' ? (
                     <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                         {lesson.examples.map((ex, index) => {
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
                 ) : (
                    <div className="space-y-3">
                        {lesson.examples.map((ex, index) => (
                             <div key={index} className="bg-base-200 p-4 rounded-xl flex items-center justify-between">
                                <div>
                                    <p className="text-xl font-bold">{ex.ru.split('(')[0]}</p>
                                    <p className="text-text-secondary">{ex.en}</p>
                                </div>
                                <button
                                    onClick={() => handleSpeak(ex.ru.split('(')[0].trim())}
                                    className="btn btn-primary btn-circle"
                                    disabled={speakingWord === ex.ru.split('(')[0].trim()}
                                >
                                     {speakingWord === ex.ru.split('(')[0].trim() ? <span className="loading loading-spinner"></span> : <Volume2 />}
                                </button>
                            </div>
                        ))}
                    </div>
                 )}
            </section>

            {/* Practice Section */}
            <section>
                <div className="flex items-center gap-3 mb-4">
                    <PenSquare className="w-8 h-8 text-emerald-500" />
                    <h2 className="text-3xl font-bold">Practice</h2>
                </div>
                 <div className="space-y-4">
                    {lesson.practiceSessions.map((session, index) => (
                        <Link 
                            key={session.id}
                            to={`/lessons/${lessonId}/practice/${index}`}
                            className="block"
                        >
                            <div className="bg-base-200 p-5 rounded-xl flex items-center justify-between transition-all hover:ring-2 hover:ring-brand-primary">
                                <div className="flex items-center gap-4">
                                     {isPracticeComplete(index) ? (
                                        <CheckCircle className="w-10 h-10 text-emerald-500" />
                                     ) : (
                                        <PlayCircle className="w-10 h-10 text-brand-primary" />
                                     )}
                                    <div>
                                        <h3 className="text-xl font-bold">{session.title}</h3>
                                        <p className="text-text-secondary">{`${session.questions.length} questions`}</p>
                                    </div>
                                </div>
                                <button className={`btn ${isPracticeComplete(index) ? 'btn-ghost' : 'btn-primary'}`}>
                                    {isPracticeComplete(index) ? 'Review' : 'Start'}
                                </button>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Lesson Navigation */}
            <footer className="flex justify-between items-center mt-12 pt-8 border-t border-base-300">
                <div>
                    {prevLesson && (
                        <Link to={`/lessons/${prevLesson.id}`} className="btn btn-outline btn-lg">
                            <ArrowLeft size={20} className="mr-2" />
                            Previous
                        </Link>
                    )}
                </div>
                <div>
                    {nextLesson && (
                        <Link to={`/lessons/${nextLesson.id}`} className="btn btn-primary btn-lg">
                            Next
                            <ArrowRight size={20} className="ml-2" />
                        </Link>
                    )}
                </div>
            </footer>
        </div>
    );
};

export default LessonPreview;
