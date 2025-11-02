import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import { user } from '../../data/user';
import { chapters } from '../../data/lessons';
import { vocabSets } from '../../data/vocabulary';
import { achievements } from '../../data/achievements';
import { Flame, Star, Heart, User as UserIcon, Music, Check, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { correctSoundConfigs, incorrectSoundConfigs, playSoundByIndex } from '../../services/soundService';

type ProfileStatProps = {
    // FIX: Specified a more precise type for the icon prop to allow cloning with className.
    icon: React.ReactElement<{ className?: string }>;
    title: string;
    value: string | number;
    color: string;
};

const ProfileStat: React.FC<ProfileStatProps> = ({ icon, title, value, color }) => (
    <div className="flex flex-col items-center justify-center p-2">
        {React.cloneElement(icon, { className: `h-7 w-7 ${color} mb-1` })}
        <p className="text-xl font-bold text-text-primary">{value}</p>
        <p className="text-xs text-text-secondary font-medium tracking-wide uppercase">{title}</p>
    </div>
);

const Profile: React.FC = () => {
    const allLessons = chapters.flatMap(c => c.lessons);
    const lessonsCompleted = allLessons.filter(lesson => lesson.status === 'Completed').length;
    const totalLessons = allLessons.length;
    const overallProgress = totalLessons > 0 ? Math.round((lessonsCompleted / totalLessons) * 100) : 0;
    const totalWords = vocabSets.reduce((sum, set) => sum + set.cards.length, 0);

    const [correctSound, setCorrectSound] = useState(9);
    const [incorrectSound, setIncorrectSound] = useState(5);

    useEffect(() => {
        try {
            const correct = localStorage.getItem('correctSoundIndex');
            const incorrect = localStorage.getItem('incorrectSoundIndex');
            if (correct) setCorrectSound(parseInt(correct, 10));
            if (incorrect) setIncorrectSound(parseInt(incorrect, 10));
        } catch (error) {
            console.error("Could not read from localStorage", error);
        }
    }, []);

    const handleCorrectSoundSelect = (index: number) => {
        playSoundByIndex('correct', index);
        setCorrectSound(index);
        try {
            localStorage.setItem('correctSoundIndex', index.toString());
        } catch (error) {
            console.error("Could not write to localStorage", error);
        }
    };

    const handleIncorrectSoundSelect = (index: number) => {
        playSoundByIndex('incorrect', index);
        setIncorrectSound(index);
        try {
            localStorage.setItem('incorrectSoundIndex', index.toString());
        } catch (error) {
            console.error("Could not write to localStorage", error);
        }
    };

    return (
        <div className="space-y-6">
            {/* Unified Profile Card */}
            <Card className="p-0 overflow-hidden shadow-xl">
                <div className="p-5 flex items-center gap-4 bg-base-200/50">
                    <div className="w-16 h-16 bg-base-300 rounded-full flex items-center justify-center flex-shrink-0 ring-4 ring-brand-primary/30">
                        <UserIcon className="w-8 h-8 text-text-secondary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary">{user.name}</h1>
                        <p className="text-md text-text-secondary">
                            A1 Beginner Level
                        </p>
                    </div>
                </div>
                <div className="grid grid-cols-3 divide-x divide-base-300 bg-base-100">
                    <ProfileStat icon={<Flame />} title="Streak" value={user.dailyStreak} color="text-orange-500" />
                    <ProfileStat icon={<Star />} title="Words" value={totalWords} color="text-sky-500" />
                    <ProfileStat icon={<Heart />} title="Hearts" value={`${user.hearts}/${user.maxHearts}`} color="text-red-500" />
                </div>
            </Card>
            
            {/* Progress and Achievements */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Lesson Progress */}
                <section>
                    <h2 className="text-2xl font-bold text-text-primary mb-3">Lesson Progress</h2>
                    <Card className="p-6">
                        <div className="space-y-3">
                             <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-base font-semibold text-text-primary">Overall Progress</span>
                                    <span className="text-base font-bold text-brand-secondary">{overallProgress}%</span>
                                </div>
                                <div className="w-full bg-base-300 rounded-full h-3">
                                    <motion.div 
                                        className="bg-brand-secondary h-3 rounded-full" 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${overallProgress}%` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                    />
                                </div>
                            </div>
                            <p className="text-text-secondary text-sm text-center pt-1">
                                You've completed <span className="font-semibold text-text-primary">{lessonsCompleted}</span> of {totalLessons} lessons.
                            </p>
                        </div>
                    </Card>
                </section>

                {/* Achievements */}
                <section>
                    <h2 className="text-2xl font-bold text-text-primary mb-3">Achievements</h2>
                    <Card className="p-6">
                        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-4 gap-y-4 gap-x-2">
                            {achievements.map(ach => (
                                <div key={ach.id} className={`flex flex-col items-center text-center transition-opacity ${!ach.earned ? 'opacity-40' : ''}`}>
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 ${ach.earned ? 'bg-yellow-100 dark:bg-yellow-900/50 border-yellow-400' : 'bg-base-300 border-transparent'}`}>
                                        <ach.icon className={`w-7 h-7 ${ach.earned ? 'text-yellow-500' : 'text-text-secondary'}`} />
                                    </div>
                                    <p className="text-xs font-semibold mt-1.5 leading-tight">{ach.name}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                </section>
            </div>
            
            {/* Sound Settings */}
             <section>
                <h2 className="text-2xl font-bold text-text-primary mb-3">Sound Settings</h2>
                <Card className="p-6">
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                                <Check className="text-emerald-500" /> Correct Answer Sound
                            </h3>
                            <select 
                                className="select select-bordered w-full"
                                value={correctSound}
                                onChange={(e) => handleCorrectSoundSelect(parseInt(e.target.value, 10))}
                                aria-label="Select correct answer sound"
                            >
                                {correctSoundConfigs.map((sound, index) => (
                                    <option key={index} value={index}>
                                        {sound.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                         <div>
                            <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                                <X className="text-red-500" /> Incorrect Answer Sound
                            </h3>
                            <select 
                                className="select select-bordered w-full"
                                value={incorrectSound}
                                onChange={(e) => handleIncorrectSoundSelect(parseInt(e.target.value, 10))}
                                aria-label="Select incorrect answer sound"
                            >
                                {incorrectSoundConfigs.map((sound, index) => (
                                    <option key={index} value={index}>
                                        {sound.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </Card>
            </section>
        </div>
    );
};

export default Profile;