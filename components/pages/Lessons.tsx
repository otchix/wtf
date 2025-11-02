import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { chapters } from '../../data/lessons';
import { Check, BookOpen, Trophy, Signal, ChevronDown, List, LayoutGrid, CheckCircle, ChevronLeft, ChevronRight, PlayCircle } from 'lucide-react';
import type { Lesson, Chapter } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../ui/Card';
import { useResponsive } from '../../hooks/useResponsive';
import { useLessonProgress } from '../../hooks/useLessonProgress';

const getEnglishTitle = (title: string): string => {
    const match = title.match(/\((.*?)\)/);
    return match ? match[1] : title;
};

const SegmentedProgressBar: React.FC<{ completed: number, total: number }> = ({ completed, total }) => {
    if (total <= 1) return null; // Don't show for single-session lessons
    return (
        <div className="flex w-full gap-1 h-1.5">
            {Array.from({ length: total }).map((_, i) => (
                <div
                    key={i}
                    className={`flex-1 rounded-full ${i < completed ? 'bg-emerald-500' : 'bg-base-300'}`}
                />
            ))}
        </div>
    );
};


const Lessons: React.FC = () => {
    const { isMobile } = useResponsive();
    const [viewMode, setViewMode] = useState<'timeline' | 'carousel'>('timeline');
    const [openChapters, setOpenChapters] = useState<Set<number>>(new Set());
    const scrollRefs = useRef<Record<number, HTMLDivElement | null>>({});
    const [scrollState, setScrollState] = useState<Record<number, { atStart: boolean, atEnd: boolean }>>({});
    const [currentLessonIndices, setCurrentLessonIndices] = useState<Record<number, number>>({});
    const scrollTimeoutRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

    const { getPracticeProgress, getLessonStatus, getNextPracticeIndex } = useLessonProgress();

    // Memoize lesson statuses to avoid re-calculating on every render
    const lessonStatuses = useMemo(() => {
        const statuses = new Map<string, 'completed' | 'active' | 'not-started'>();
        const allLessons = chapters.flatMap(c => c.lessons);
        allLessons.forEach(lesson => {
            statuses.set(lesson.id, getLessonStatus(lesson));
        });
        return statuses;
    }, [getLessonStatus]);
    
    const isLessonLocked = (lessonId: string): boolean => {
        // User requested all lessons to be unlocked
        return false;
    };


    const { levelProgress } = useMemo(() => {
        const allLessons = chapters.flatMap(c => c.lessons);
        const completedSessions = allLessons.reduce((sum, lesson) => sum + getPracticeProgress(lesson).completed, 0);
        const totalSessions = allLessons.reduce((sum, lesson) => sum + lesson.practiceSessions.length, 0);
        const progress = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
        return { levelProgress: progress };
    }, [getPracticeProgress]);
    
    useEffect(() => {
        if (viewMode === 'carousel') {
             const initialIndices: Record<number, number> = {};
             const initialScrollState: Record<number, { atStart: boolean, atEnd: boolean }> = {};
             chapters.forEach(chapter => {
                initialIndices[chapter.id] = 0;
                initialScrollState[chapter.id] = { atStart: true, atEnd: (chapter.lessons?.length ?? 0) <= 1 };
             });
             setCurrentLessonIndices(initialIndices);
             setScrollState(initialScrollState);
        }
    }, [viewMode]);

    useEffect(() => {
        let activeLessonChapterId: number | null = null;
        for (const chapter of chapters) {
            if (chapter.lessons.some(l => getLessonStatus(l) !== 'completed')) {
                activeLessonChapterId = chapter.id;
                break;
            }
        }
        
        if (!activeLessonChapterId && chapters.length > 0) {
            activeLessonChapterId = chapters[0].id;
        }

        if (activeLessonChapterId) {
            setOpenChapters(new Set([activeLessonChapterId]));
        }
    }, [getLessonStatus]);

    const toggleChapter = (chapterId: number) => {
        setOpenChapters(prev => {
            const newSet = new Set(prev);
            if (newSet.has(chapterId)) {
                newSet.delete(chapterId);
            } else {
                newSet.add(chapterId);
            }
            return newSet;
        });
    };

    const handleScroll = (chapterId: number) => {
        const el = scrollRefs.current[chapterId];
        if (!el) return;

        if (scrollTimeoutRef.current[chapterId]) {
            clearTimeout(scrollTimeoutRef.current[chapterId]);
        }

        scrollTimeoutRef.current[chapterId] = setTimeout(() => {
            const cardWidth = 288; // w-72 = 18rem = 288px
            const gap = 16;       // space-x-4 = 1rem = 16px
            const itemWidth = cardWidth + gap;

            if (itemWidth > 0) {
                const newIndex = Math.round(el.scrollLeft / itemWidth);
                setCurrentLessonIndices(prev => ({ ...prev, [chapterId]: newIndex }));
            }
    
            const atStart = el.scrollLeft < 10;
            const atEnd = el.scrollWidth - el.scrollLeft - el.clientWidth < 10;
            
            setScrollState(prev => {
                if (prev[chapterId]?.atStart === atStart && prev[chapterId]?.atEnd === atEnd) {
                    return prev;
                }
                return { ...prev, [chapterId]: { atStart, atEnd } };
            });
        }, 150);
    };

    const scrollCarousel = (chapterId: number, direction: 'left' | 'right') => {
        const el = scrollRefs.current[chapterId];
        if (el) {
            const cardWidth = 288;
            const gap = 16;
            const scrollAmount = cardWidth + gap;
            el.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };

    const itemsToRender: (Lesson | (Chapter & { type: 'chapter' }))[] = [];
    chapters.forEach(chapter => {
        itemsToRender.push({ type: 'chapter', ...chapter });
        if (openChapters.has(chapter.id)) {
            itemsToRender.push(...chapter.lessons);
        }
    });

    const timelineContainerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const timelineItemVariants = {
        hidden: { opacity: 0, y: 50 },
        visible: { opacity: 1, y: 0 },
        exit: { opacity: 0, x: -50 },
    };
    
    const carouselContainerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.1 } },
    };

    const carouselItemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        <div className="space-y-6 pb-16">
            <div className="max-w-2xl mx-auto px-4">

                 <div className="mb-4">
                    <div className="tabs tabs-boxed w-auto bg-base-200 p-1">
                        <a className={`tab tab-sm flex-1 gap-1 h-8 ${viewMode === 'timeline' ? 'tab-active !bg-base-100' : ''}`} onClick={() => setViewMode('timeline')}>
                            <List size={14} /> Timeline
                        </a>
                        <a className={`tab tab-sm flex-1 gap-1 h-8 ${viewMode === 'carousel' ? 'tab-active !bg-base-100' : ''}`} onClick={() => setViewMode('carousel')}>
                            <LayoutGrid size={14} /> Carousel
                        </a>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-sky-500 to-blue-600 rounded-xl shadow-lg p-3 sm:p-4 w-full text-white">
                    {/* Desktop View */}
                    <div className="hidden sm:flex flex-row items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-full">
                                <Signal className="h-7 w-7 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">A1 Beginner</h2>
                                <p className="text-xs text-white/80">
                                    Master the fundamentals.
                                </p>
                            </div>
                        </div>
                        <div className="w-auto min-w-[150px] flex-shrink-0">
                            <div className="flex justify-end mb-1 text-sm font-medium">
                                <span>{levelProgress}%</span>
                            </div>
                            <div className="w-full bg-white/30 rounded-full h-2">
                                <motion.div
                                    className="bg-white h-2 rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${levelProgress}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Mobile View */}
                    <div className="sm:hidden flex flex-row items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-full flex-shrink-0">
                            <Signal className="h-6 w-6 text-white" />
                        </div>
                        <div className="w-full">
                            <div className="flex justify-between items-center">
                                <h2 className="text-lg font-bold">A1 Beginner</h2>
                                <span className="text-xs font-medium">{levelProgress}%</span>
                            </div>
                             <div className="w-full bg-white/30 rounded-full h-2 mt-1">
                                <motion.div
                                    className="bg-white h-2 rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${levelProgress}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {viewMode === 'timeline' && (
                <motion.div 
                    key="timeline"
                    className="relative max-w-2xl mx-auto px-4 mt-8"
                    variants={timelineContainerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <div className={`absolute top-0 bottom-0 w-1.5 bg-base-300 rounded-full z-0 ${isMobile ? 'left-10 -translate-x-1/2' : 'left-1/2 -translate-x-1/2'}`}></div>
                    <AnimatePresence initial={false}>
                        {itemsToRender.map((item) => {
                            if ('status' in item) { // Is a Lesson
                                const lesson = item;
                                const status = lessonStatuses.get(lesson.id) || 'not-started';
                                const isLocked = isLessonLocked(lesson.id);
                                const progress = getPracticeProgress(lesson);
                                const nextPracticeIndex = getNextPracticeIndex(lesson);
                                const chapter = chapters.find(c => c.lessons.some(l => l.id === lesson.id));
                                const lessonIndexInChapter = chapter?.lessons.findIndex(l => l.id === lesson.id) ?? 0;
                                const isRightSide = !isMobile && (lessonIndexInChapter % 2 !== 0);

                                const nodeStatus = isLocked ? 'not-started' : (status === 'completed' ? 'completed' : 'active');

                                const statusClasses = {
                                    nodeBg: { completed: 'bg-emerald-500', active: 'bg-brand-primary', 'not-started': 'bg-slate-400' },
                                    nodeRing: { active: 'ring-brand-primary/50 animate-pulse' }
                                };

                                return (
                                    <motion.div key={lesson.id} layout variants={timelineItemVariants} exit="exit" className="relative py-6 flex">
                                        {/* The Node on the timeline */}
                                        <div className={`absolute top-1/2 -translate-y-1/2 w-20 h-20 rounded-full flex-shrink-0 shadow-lg border-6 border-base-100 z-10 p-1 ${statusClasses.nodeBg[nodeStatus]} ${isMobile ? 'left-10 -translate-x-1/2' : 'left-1/2 -translate-x-1/2'}`}>
                                            <img 
                                                src={`https://picsum.photos/seed/${lesson.id}/100/100`} 
                                                alt={getEnglishTitle(lesson.title)} 
                                                className="w-full h-full rounded-full object-cover"
                                            />
                                            {status === 'completed' && (
                                                <div className="absolute inset-0 rounded-full bg-emerald-500/70 flex items-center justify-center">
                                                    <Check className="w-8 h-8 text-white" />
                                                </div>
                                            )}
                                            {status === 'active' && !isLocked && <div className={`absolute -inset-1.5 rounded-full ring-4 ${statusClasses.nodeRing.active}`}></div>}
                                        </div>
                                        
                                        {/* The content card */}
                                        <div className={isMobile ? 'pl-24 w-full' : `w-1/2 ${isRightSide ? 'ml-auto pl-16' : 'mr-auto pr-16'}`}>
                                            <div className={`relative bg-base-200 rounded-xl p-4 shadow-lg transition-all ${isLocked ? 'opacity-60' : ''}`}>
                                                <div className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-base-200 rotate-45 ${(isMobile || isRightSide) ? '-left-2' : '-right-2'}`}></div>
                                                
                                                <h3 className="font-bold text-text-primary text-lg leading-tight mb-2">{getEnglishTitle(lesson.title)}</h3>
                                                
                                                <div className="mb-3">
                                                    <SegmentedProgressBar completed={progress.completed} total={progress.total} />
                                                </div>

                                                <div className="flex gap-2">
                                                    <Link 
                                                        to={`/lessons/${lesson.id}`} 
                                                        className={`btn btn-sm btn-outline flex-1 ${isLocked ? 'btn-disabled' : ''}`}
                                                        onClick={isLocked ? (e) => e.preventDefault() : undefined}
                                                        aria-disabled={isLocked}
                                                    >
                                                        View
                                                    </Link>
                                                    <Link 
                                                        to={`/lessons/${lesson.id}/practice/${nextPracticeIndex}`}
                                                        className={`btn btn-sm btn-primary flex-1 ${isLocked ? 'btn-disabled' : ''}`}
                                                        onClick={isLocked ? (e) => e.preventDefault() : undefined}
                                                        aria-disabled={isLocked}
                                                    >
                                                        {status === 'completed' ? 'Review' : 'Practice'}
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            } else { // Is a Chapter
                                const chapter = item;
                                const isOpen = openChapters.has(chapter.id);
                                const lessonsInChapter = chapter.lessons ?? [];
                                const completedLessons = lessonsInChapter.filter(l => getLessonStatus(l) === 'completed').length;
                                const totalLessons = lessonsInChapter.length;
                                const chapterProgress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

                                return (
                                    <motion.div key={`chapter-${chapter.id}`} layout variants={timelineItemVariants} className="relative z-10 py-4">
                                        <div 
                                            onClick={() => toggleChapter(chapter.id)} 
                                            className="relative z-10 w-full max-w-sm mx-auto cursor-pointer bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-3 rounded-xl shadow-lg transform hover:scale-105 transition-transform"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-white/20 rounded-full">
                                                    <Trophy className="h-6 w-6 text-white" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-center">
                                                        <h2 className="text-lg font-bold leading-tight">{`Chapter ${chapter.id}: ${getEnglishTitle(chapter.title)}`}</h2>
                                                        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}><ChevronDown className="h-6 w-6" /></motion.div>
                                                    </div>
                                                    <div className="w-full bg-white/30 rounded-full h-2 mt-1">
                                                        <div 
                                                            className="bg-white h-2 rounded-full" 
                                                            style={{ width: `${chapterProgress}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            }
                        })}
                    </AnimatePresence>
                </motion.div>
            )}

            {viewMode === 'carousel' && (
                <motion.div
                    key="carousel"
                    className="mt-6"
                    variants={carouselContainerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {chapters.map(chapter => {
                        const lessonsInChapter = chapter.lessons ?? [];
                        if (lessonsInChapter.length === 0) return null;
                        return (
                            <motion.section key={chapter.id} className="mb-8" variants={carouselItemVariants}>
                                <div className="max-w-2xl mx-auto px-4 flex justify-between items-center mb-3">
                                    <h2 className="text-2xl font-bold text-text-primary truncate pr-2">{`Chapter ${chapter.id}: ${getEnglishTitle(chapter.title)}`}</h2>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        <button 
                                            onClick={() => scrollCarousel(chapter.id, 'left')} 
                                            disabled={scrollState[chapter.id]?.atStart}
                                            className="btn btn-ghost btn-square btn-sm disabled:opacity-20 disabled:cursor-not-allowed"
                                            aria-label="Scroll left"
                                        >
                                            <ChevronLeft size={20} />
                                        </button>
                                        <span className="text-sm font-semibold text-text-secondary w-12 text-center">{`${(currentLessonIndices[chapter.id] ?? 0) + 1}/${lessonsInChapter.length}`}</span>
                                        <button 
                                            onClick={() => scrollCarousel(chapter.id, 'right')} 
                                            disabled={scrollState[chapter.id]?.atEnd}
                                            className="btn btn-ghost btn-square btn-sm disabled:opacity-20 disabled:cursor-not-allowed"
                                            aria-label="Scroll right"
                                        >
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                                <div
                                    ref={el => { scrollRefs.current[chapter.id] = el; }}
                                    onScroll={() => handleScroll(chapter.id)}
                                    className="no-scrollbar flex overflow-x-auto space-x-4 py-2 snap-x snap-mandatory scroll-smooth"
                                >
                                    <div className="w-4 sm:w-auto sm:ml-[calc(50%-9.5rem)] flex-shrink-0"></div>
                                    {chapter.lessons.map(lesson => {
                                        const status = lessonStatuses.get(lesson.id) || 'not-started';
                                        const isLocked = isLessonLocked(lesson.id);
                                        const progress = getPracticeProgress(lesson);
                                        const nextPracticeIndex = getNextPracticeIndex(lesson);
                                        return (
                                            <div key={lesson.id} className="w-72 flex-shrink-0 snap-start">
                                                <Card className={`p-0 overflow-hidden transition-all ${status === 'active' && !isLocked ? 'ring-2 ring-brand-primary' : ''} ${isLocked ? 'opacity-60' : ''}`}>
                                                    <img src={`https://picsum.photos/seed/${lesson.id}/400/200`} alt={getEnglishTitle(lesson.title)} className="w-full h-40 object-cover" />
                                                    <div className="px-4 pt-3 pb-3 space-y-2">
                                                        <div className="flex justify-between items-start">
                                                            <h3 className="font-bold text-text-primary text-base pr-2 leading-tight line-clamp-2">{getEnglishTitle(lesson.title)}</h3>
                                                            {status === 'completed' && (
                                                                <div className="p-1 bg-emerald-100 dark:bg-emerald-900/50 rounded-full flex-shrink-0">
                                                                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex gap-4">
                                                            <Link 
                                                                to={`/lessons/${lesson.id}`} 
                                                                className={`btn btn-outline btn-sm flex-1 ${isLocked ? 'btn-disabled' : ''}`}
                                                                onClick={isLocked ? (e) => e.preventDefault() : undefined}
                                                                aria-disabled={isLocked}
                                                            >
                                                                View
                                                            </Link>
                                                            <Link 
                                                                to={`/lessons/${lesson.id}/practice/${nextPracticeIndex}`} 
                                                                className={`btn btn-primary btn-sm flex-1 ${isLocked ? 'btn-disabled' : ''}`}
                                                                onClick={isLocked ? (e) => e.preventDefault() : undefined}
                                                                aria-disabled={isLocked}
                                                            >
                                                                Practice
                                                            </Link>
                                                        </div>
                                                        <SegmentedProgressBar completed={progress.completed} total={progress.total} />
                                                    </div>
                                                </Card>
                                            </div>
                                        );
                                    })}
                                    <div className="w-4 sm:w-auto sm:mr-[calc(50%-9.5rem)] flex-shrink-0"></div>
                                </div>
                            </motion.section>
                        )
                    })}
                </motion.div>
            )}
        </div>
    );
};

export default Lessons;