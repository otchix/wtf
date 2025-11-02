import { useCallback, useState, useEffect } from 'react';
import type { Lesson } from '../types';

const getProgressKey = (lessonId: string, practiceIndex: number) => `progress-${lessonId}-${practiceIndex}`;

export const useLessonProgress = () => {
    // This state is used to force a re-render when progress changes
    const [_, setUpdate] = useState(0); 

    useEffect(() => {
        const handleProgressUpdate = () => {
            setUpdate(u => u + 1); // Trigger re-render
        };

        window.addEventListener('progress-updated', handleProgressUpdate);
        return () => {
            window.removeEventListener('progress-updated', handleProgressUpdate);
        };
    }, []);

    const getPracticeProgress = useCallback((lesson: Lesson) => {
        const total = lesson.practiceSessions.length;
        if (total === 0) return { completed: 0, total: 0 };

        let completed = 0;
        for (let i = 0; i < total; i++) {
            try {
                if (sessionStorage.getItem(getProgressKey(lesson.id, i)) === 'true') {
                    completed++;
                }
            } catch (error) {
                // sessionStorage might not be available
            }
        }
        return { completed, total };
    }, [_]); // Dependency on the update state

    // FIX: Updated function to return 'not-started' for lessons with no progress, fixing type errors in Lessons.tsx.
    const getLessonStatus = useCallback((lesson: Lesson): 'completed' | 'active' | 'not-started' => {
        const { completed, total } = getPracticeProgress(lesson);
        if (total > 0 && completed === total) {
            return 'completed';
        }
        if (completed > 0) {
            return 'active';
        }
        return 'not-started';
    }, [getPracticeProgress]);
    
    const getNextPracticeIndex = useCallback((lesson: Lesson) => {
        const { completed } = getPracticeProgress(lesson);
        return Math.min(completed, lesson.practiceSessions.length > 0 ? lesson.practiceSessions.length - 1 : 0);
    }, [getPracticeProgress]);

    return { getPracticeProgress, getLessonStatus, getNextPracticeIndex };
};
