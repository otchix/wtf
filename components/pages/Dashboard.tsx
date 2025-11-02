import React from 'react';
import Card from '../ui/Card';
import { NAV_ITEMS } from '../../constants';
import { Link } from 'react-router-dom';
import { user } from '../../data/user';
import { chapters } from '../../data/lessons';
import { vocabSets } from '../../data/vocabulary';
import { Flame, Star } from 'lucide-react';

const Dashboard: React.FC = () => {
    const allLessons = chapters.flatMap(c => c.lessons);
    const nextLesson = allLessons.find(lesson => lesson.status !== 'Completed');
    const lessonsCompleted = allLessons.filter(lesson => lesson.status === 'Completed').length;
    const totalLessons = allLessons.length;
    const overallProgress = totalLessons > 0 ? Math.round((lessonsCompleted / totalLessons) * 100) : 0;
    const totalWords = vocabSets.reduce((sum, set) => sum + set.cards.length, 0);

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-4xl font-bold text-text-primary">Welcome back, {user.name}!</h1>
                <p className="text-lg text-text-secondary mt-2">Давайте продолжим учить русский! (Let's continue learning Russian!)</p>
            </header>

            {nextLesson && (
                <Card className="bg-gradient-to-r from-brand-primary to-cyan-400 p-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <h2 className="text-2xl font-bold text-white">Your Next Lesson</h2>
                            <p className="text-cyan-100 mt-1">{`Lesson ${nextLesson.id}: ${nextLesson.title}`}</p>
                        </div>
                        <Link to={`/lessons/${nextLesson.id}`} className="bg-white text-brand-primary font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-gray-100 transition-transform transform hover:scale-105">
                            Continue Learning
                        </Link>
                    </div>
                </Card>
            )}

            <section>
                <h2 className="text-2xl font-semibold text-text-primary mb-4">Your Stats</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-red-100 rounded-full">
                                <Flame className="h-8 w-8 text-red-500" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-red-500">{user.dailyStreak} Day</p>
                                <p className="text-text-secondary">Streak</p>
                            </div>
                        </div>
                    </Card>
                    <Card className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-sky-100 rounded-full">
                                <Star className="h-8 w-8 text-sky-500" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-sky-500">{totalWords}</p>
                                <p className="text-text-secondary">Words Learned</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </section>
            
            <section>
                <h2 className="text-2xl font-semibold text-text-primary mb-4">Lesson Progress</h2>
                <Card className="p-6">
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-base font-medium text-text-primary">Overall Progress</span>
                                <span className="text-sm font-medium text-text-primary">{overallProgress}%</span>
                            </div>
                            <div className="w-full bg-base-300 rounded-full h-2.5">
                                <div className="bg-brand-secondary h-2.5 rounded-full" style={{ width: `${overallProgress}%` }}></div>
                            </div>
                        </div>
                        <div>
                            <p className="text-text-secondary">You have completed <span className="font-bold text-brand-secondary">{lessonsCompleted}</span> out of <span className="font-bold text-brand-secondary">{totalLessons}</span> lessons.</p>
                        </div>
                    </div>
                </Card>
            </section>
        </div>
    );
};

export default Dashboard;